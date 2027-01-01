<?php

namespace App\Http\Controllers\Transaksi;

use App\Http\Controllers\Controller;
use App\Models\Produk;
use App\Models\RiwayatStock;
use App\Models\StokKeluar;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class StokKeluarController extends Controller
{
    /**
     * Menampilkan daftar transaksi stok keluar.
     */
    public function index(Request $request)
    {
        $request->validate([
            'search' => 'nullable|string|max:255',
            'tanggal_awal' => 'nullable|date',
            'tanggal_akhir' => 'nullable|date|after_or_equal:tanggal_awal',
        ]);

        $stokKeluars = StokKeluar::with('user:id,name')
            ->withCount('details')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('kode_transaksi', 'like', "%{$search}%")
                        ->orWhere('tujuan', 'like', "%{$search}%")
                        ->orWhereHas('user', fn($user) => $user->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($request->tanggal_awal, fn($query, $tanggal) => $query->whereDate('tanggal', '>=', $tanggal))
            ->when($request->tanggal_akhir, fn($query, $tanggal) => $query->whereDate('tanggal', '<=', $tanggal))
            ->latest('tanggal')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('stok-keluar/index', [
            'stokKeluars' => $stokKeluars,
            'filters' => $request->only(['search', 'tanggal_awal', 'tanggal_akhir']),
            'total_transaksi' => StokKeluar::count(),
            'transaksi_bulan_ini' => StokKeluar::where('status', StokKeluar::STATUS_AKTIF)
                ->whereBetween('tanggal', [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()])
                ->count(),
            'total_dibatalkan' => StokKeluar::where('status', StokKeluar::STATUS_DIBATALKAN)->count(),
        ]);
    }

    /**
     * Menampilkan halaman tambah stok keluar.
     */
    public function create()
    {
        return Inertia::render('stok-keluar/create', [
            'produk' => Produk::orderBy('nama')->get(['id', 'kode_produk', 'nama', 'satuan', 'stok']),
            'tanggal' => now()->toDateString(),
        ]);
    }

    /**
     * Menyimpan transaksi stok keluar.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'tanggal' => 'required|date',
            'tujuan' => 'nullable|string|max:255',
            'keterangan' => 'nullable|string',
            'details' => 'required|array|min:1',
            'details.*.produk_id' => 'required|integer|distinct|exists:produks,id',
            'details.*.jumlah' => 'required|integer|min:1',
            'details.*.keterangan' => 'nullable|string',
        ]);

        DB::transaction(function () use ($validated, $request) {
            // Mengunci baris produk agar stok tidak berubah akibat transaksi lain.
            $produks = Produk::whereIn('id', collect($validated['details'])->pluck('produk_id'))->orderBy('id')->lockForUpdate()->get()->keyBy('id');

            // Memastikan seluruh produk tersedia dan stok mencukupi.
            foreach ($validated['details'] as $index => $detail) {
                $produk = $produks->get($detail['produk_id']);

                if (!$produk) {
                    throw ValidationException::withMessages(["details.{$index}.produk_id" => 'Produk tidak ditemukan.']);
                }

                if ($produk->stok < $detail['jumlah']) {
                    throw ValidationException::withMessages(["details.{$index}.jumlah" => "Stok {$produk->nama} tidak mencukupi. Stok tersedia: {$produk->stok}."]);
                }
            }

            // Membuat transaksi utama.
            $stokKeluar = StokKeluar::create([
                'kode_transaksi' => 'SK-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6)),
                'user_id' => $request->user()->id,
                'tanggal' => $validated['tanggal'],
                'tujuan' => $validated['tujuan'] ?? null,
                'keterangan' => $validated['keterangan'] ?? null,
                'status' => StokKeluar::STATUS_AKTIF,
            ]);

            // Menyimpan detail transaksi dan mengurangi stok produk.
            foreach ($validated['details'] as $detail) {
                $produk = $produks->get($detail['produk_id']);

                $stokKeluar->details()->create([
                    'produk_id' => $produk->id,
                    'jumlah' => $detail['jumlah'],
                    'keterangan' => $detail['keterangan'] ?? null,
                ]);

                $stokSebelum = $produk->stok;
                $produk->decrement('stok', $detail['jumlah']);

                RiwayatStock::create([
                    'produk_id' => $produk->id,
                    'user_id' => $request->user()->id,
                    'stok_keluar_id' => $stokKeluar->id,
                    'jenis_transaksi' => 'keluar',
                    'aksi' => RiwayatStock::AKSI_DIBUAT,
                    'jumlah' => $detail['jumlah'],
                    'stok_sebelum' => $stokSebelum,
                    'stok_sesudah' => $stokSebelum - $detail['jumlah'],
                    'keterangan' => $detail['keterangan'] ?? null,
                ]);
            }

            $stokKeluar->catatRiwayat($request->user()->id, 'dibuat');
        }, 3);

        return redirect('/stok-keluar')->with('success', 'Transaksi stok keluar berhasil disimpan.');
    }

    /**
     * Menampilkan detail transaksi stok keluar.
     */
    public function show(StokKeluar $stok_keluar)
    {
        $stok_keluar->load([
            'user:id,name',
            'pembatal:id,name',
            'details.produk:id,kode_produk,nama,satuan',
            'riwayat' => fn($query) => $query->with('pengguna:id,name')->latest()->latest('id'),
        ]);

        return Inertia::render('stok-keluar/show', [
            'stokKeluar' => $stok_keluar,
        ]);
    }
}
