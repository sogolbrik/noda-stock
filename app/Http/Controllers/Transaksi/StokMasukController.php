<?php

namespace App\Http\Controllers\Transaksi;

use App\Http\Controllers\Controller;
use App\Models\Produk;
use App\Models\StokMasuk;
use App\Models\Supplier;
use App\Models\TransaksiAudit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class StokMasukController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'search' => 'nullable|string|max:255',
            'tanggal_awal' => 'nullable|date',
            'tanggal_akhir' => 'nullable|date|after_or_equal:tanggal_awal',
        ]);

        $stokMasuk = StokMasuk::with(['supplier:id,nama', 'user:id,name', 'pembatal:id,name'])
            ->withCount('details')
            ->withSum('details', 'subtotal')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('kode_transaksi', 'like', "%{$search}%")
                        ->orWhereHas('supplier', fn($supplier) => $supplier->where('nama', 'like', "%{$search}%"));
                });
            })
            ->when($request->tanggal_awal, fn($query, $tanggal) => $query->whereDate('tanggal', '>=', $tanggal))
            ->when($request->tanggal_akhir, fn($query, $tanggal) => $query->whereDate('tanggal', '<=', $tanggal))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('stok-masuk/index', [
            'stokMasuk' => $stokMasuk,
            'filters' => $request->only(['search', 'tanggal_awal', 'tanggal_akhir']),
            'total_transaksi' => StokMasuk::count(),
            'transaksi_bulan_ini' => StokMasuk::where('status', StokMasuk::STATUS_AKTIF)
                ->whereBetween('tanggal', [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()])
                ->count(),
            'total_dibatalkan' => StokMasuk::where('status', StokMasuk::STATUS_DIBATALKAN)->count(),
        ]);
    }

    public function create()
    {
        return Inertia::render('stok-masuk/create', [
            'suppliers' => Supplier::orderBy('nama')->get(['id', 'nama', 'perusahaan']),
            'produk' => Produk::where('is_active', true)->orderBy('nama')->get(['id', 'kode_produk', 'nama', 'satuan', 'stok', 'harga_beli']),
            'tanggal' => now()->toDateString(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'tanggal' => 'required|date',
            'keterangan' => 'nullable|string',
            'details' => 'required|array|min:1',
            'details.*.produk_id' => ['required', 'integer', 'distinct', 'exists:produks,id,is_active,1'],
            'details.*.jumlah' => 'required|integer|min:1',
            'details.*.harga_beli' => 'required|numeric|min:0',
        ]);

        $stokMasuk = DB::transaction(function () use ($validated, $request) {
            $kodeTransaksi = 'SM-' . now()->format('Ymd') . '-' . strtoupper(Str::random(8));

            $stokMasuk = StokMasuk::create([
                'kode_transaksi' => $kodeTransaksi,
                'supplier_id' => $validated['supplier_id'],
                'user_id' => $request->user()->id,
                'tanggal' => $validated['tanggal'],
                'keterangan' => $validated['keterangan'] ?? null,
                'status' => StokMasuk::STATUS_AKTIF,
            ]);

            $details = collect($validated['details'])->sortBy(fn($detail) => (int) $detail['produk_id']);

            foreach ($details as $detail) {
                $produk = Produk::where('is_active', true)->lockForUpdate()->findOrFail($detail['produk_id']);
                $subtotal = round((int) $detail['jumlah'] * (float) $detail['harga_beli'], 2);

                $stokMasuk->details()->create([
                    'produk_id' => $produk->id,
                    'jumlah' => $detail['jumlah'],
                    'harga_beli' => $detail['harga_beli'],
                    'subtotal' => $subtotal,
                ]);

                $produk->increment('stok', $detail['jumlah']);
            }

            $stokMasuk->load(['supplier', 'details.produk']);

            $stokMasuk->riwayat()->create([
                'user_id' => $request->user()->id,
                'aksi' => 'dibuat',
                'alasan' => null,
                'data_lama' => null,
                'data_baru' => $this->transactionSnapshot($stokMasuk),
            ]);

            return $stokMasuk;
        }, 3);

        return redirect()->route('stok-masuk.show', $stokMasuk->id)->with('success', 'Stok masuk berhasil dicatat.');
    }

    public function show(StokMasuk $stokMasuk)
    {
        $stokMasuk->load([
            'supplier',
            'user',
            'pembatal:id,name',
            'details.produk',
            'riwayat' => fn($query) => $query->with('pengguna:id,name')->latest(),
        ]);

        return Inertia::render('stok-masuk/show', [
            'stokMasuk' => $stokMasuk,
            'total' => $stokMasuk->details->sum('subtotal'),
        ]);
    }

    public function cancel(Request $request, StokMasuk $stokMasuk)
    {
        $validated = $request->validate([
            'alasan' => 'required|string|min:5|max:1000',
        ], [
            'alasan.required' => 'Alasan pembatalan wajib diisi.',
            'alasan.min' => 'Alasan pembatalan minimal 5 karakter.',
            'alasan.max' => 'Alasan pembatalan maksimal 1000 karakter.',
        ]);

        DB::transaction(function () use ($stokMasuk, $validated, $request) {
            $transaksi = StokMasuk::whereKey($stokMasuk->id)->lockForUpdate()->firstOrFail();

            if ($transaksi->status !== StokMasuk::STATUS_AKTIF) {
                throw ValidationException::withMessages(['alasan' => 'Transaksi ini sudah dibatalkan sebelumnya.']);
            }

            $transaksi->load(['supplier', 'details.produk']);
            $oldData = $this->transactionSnapshot($transaksi);
            $details = $transaksi->details;
            $produkIds = $details->pluck('produk_id')->unique()->sort()->values();

            // Produk nonaktif tetap harus diproses ketika transaksi dibatalkan.
            $produks = Produk::whereIn('id', $produkIds)->orderBy('id')->lockForUpdate()->get()->keyBy('id');

            // Validasi semua stok terlebih dahulu sebelum ada pengurangan.
            foreach ($details as $detail) {
                $produk = $produks->get($detail->produk_id);

                if (!$produk) {
                    throw ValidationException::withMessages(['alasan' => "Produk pada transaksi tidak ditemukan (ID: {$detail->produk_id})."]);
                }

                if ($produk->stok < $detail->jumlah) {
                    throw ValidationException::withMessages([
                        'alasan' => "Pembatalan tidak dapat dilakukan. Stok {$produk->nama} saat ini {$produk->stok}, sedangkan jumlah yang harus dikurangi {$detail->jumlah}.",
                    ]);
                }
            }

            foreach ($details as $detail) {
                $produks->get($detail->produk_id)->decrement('stok', $detail->jumlah);
            }

            $transaksi->update([
                'status' => StokMasuk::STATUS_DIBATALKAN,
                'cancelled_at' => now(),
                'dibatalkan_oleh' => $request->user()->id,
            ]);

            $transaksi->refresh()->load(['supplier', 'details.produk']);

            $transaksi->riwayat()->create([
                'user_id' => $request->user()->id,
                'aksi' => 'dibatalkan',
                'alasan' => $validated['alasan'],
                'data_lama' => $oldData,
                'data_baru' => $this->transactionSnapshot($transaksi),
            ]);
        }, 3);

        return redirect()->route('stok-masuk.show', $stokMasuk->id)->with('success', 'Transaksi stok masuk berhasil dibatalkan.');
    }

    private function transactionSnapshot(StokMasuk $stokMasuk): array
    {
        return [
            'id' => $stokMasuk->id,
            'kode_transaksi' => $stokMasuk->kode_transaksi,
            'supplier' => ['id' => $stokMasuk->supplier?->id, 'nama' => $stokMasuk->supplier?->nama],
            'user_id' => $stokMasuk->user_id,
            'tanggal' => $stokMasuk->tanggal?->format('Y-m-d'),
            'keterangan' => $stokMasuk->keterangan,
            'status' => $stokMasuk->status,
            'cancelled_at' => $stokMasuk->cancelled_at?->toISOString(),
            'dibatalkan_oleh' => $stokMasuk->dibatalkan_oleh,
            'details' => $stokMasuk->details->map(fn($detail) => [
                'id' => $detail->id,
                'produk_id' => $detail->produk_id,
                'produk' => ['kode_produk' => $detail->produk?->kode_produk, 'nama' => $detail->produk?->nama],
                'jumlah' => $detail->jumlah,
                'harga_beli' => $detail->harga_beli,
                'subtotal' => $detail->subtotal,
            ])->values()->all(),
        ];
    }
}
