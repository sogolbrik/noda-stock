<?php

namespace App\Http\Controllers\Transaksi;

use App\Http\Controllers\Controller;
use App\Models\Produk;
use App\Models\RiwayatStock;
use App\Models\StokMasuk;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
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

                $stokSebelum = $produk->stok;
                $produk->increment('stok', $detail['jumlah']);

                RiwayatStock::create([
                    'produk_id' => $produk->id,
                    'user_id' => $request->user()->id,
                    'stok_masuk_id' => $stokMasuk->id,
                    'jenis_transaksi' => 'masuk',
                    'aksi' => RiwayatStock::AKSI_DIBUAT,
                    'jumlah' => $detail['jumlah'],
                    'stok_sebelum' => $stokSebelum,
                    'stok_sesudah' => $stokSebelum + $detail['jumlah'],
                    'keterangan' => $validated['keterangan'] ?? null,
                ]);
            }

            $stokMasuk->catatRiwayat($request->user()->id, 'dibuat');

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
            'riwayat' => fn($query) => $query->with('pengguna:id,name')->latest()->latest('id'),
        ]);

        return Inertia::render('stok-masuk/show', [
            'stokMasuk' => $stokMasuk,
            'total' => $stokMasuk->details->sum('subtotal'),
        ]);
    }
}
