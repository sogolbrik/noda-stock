<?php

namespace App\Http\Controllers\Transaksi;

use App\Http\Controllers\Controller;
use App\Models\RiwayatStock;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RiwayatStockController extends Controller
{
    /**
     * Menampilkan daftar riwayat perubahan stok.
     */
    public function index(Request $request)
    {
        $request->validate([
            'search' => 'nullable|string|max:255',
            'jenis_transaksi' => 'nullable|in:masuk,keluar',
            'aksi' => 'nullable|in:dibuat,dibatalkan',
            'tanggal_awal' => 'nullable|date',
            'tanggal_akhir' => 'nullable|date|after_or_equal:tanggal_awal',
        ]);

        $riwayatStocks = RiwayatStock::with([
            'produk:id,kode_produk,nama,satuan',
            'user:id,name',
            'stokMasuk:id,kode_transaksi',
            'stokKeluar:id,kode_transaksi',
        ])
            ->when($request->search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->whereHas('produk', function ($produk) use ($search) {
                        $produk->where('nama', 'like', "%{$search}%")
                            ->orWhere('kode_produk', 'like', "%{$search}%");
                    })
                        ->orWhereHas('user', function ($user) use ($search) {
                            $user->where('name', 'like', "%{$search}%");
                        })
                        ->orWhereHas('stokMasuk', function ($transaksi) use ($search) {
                            $transaksi->where('kode_transaksi', 'like', "%{$search}%");
                        })
                        ->orWhereHas('stokKeluar', function ($transaksi) use ($search) {
                            $transaksi->where('kode_transaksi', 'like', "%{$search}%");
                        })
                        ->orWhere('keterangan', 'like', "%{$search}%");
                });
            })
            ->when($request->jenis_transaksi, fn($query, $jenis) => $query->where('jenis_transaksi', $jenis))
            ->when($request->aksi, fn($query, $aksi) => $query->where('aksi', $aksi))
            ->when($request->tanggal_awal, fn($query, $tanggal) => $query->whereDate('created_at', '>=', $tanggal))
            ->when($request->tanggal_akhir, fn($query, $tanggal) => $query->whereDate('created_at', '<=', $tanggal))
            ->latest('created_at')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('riwayat-stok/index', [
            'riwayatStocks' => $riwayatStocks,
            'filters' => $request->only([
                'search',
                'jenis_transaksi',
                'aksi',
                'tanggal_awal',
                'tanggal_akhir',
            ]),
            'total_riwayat' => RiwayatStock::count(),
            'total_masuk' => RiwayatStock::where('jenis_transaksi', 'masuk')->count(),
            'total_keluar' => RiwayatStock::where('jenis_transaksi', 'keluar')->count(),
            'total_dibatalkan' => RiwayatStock::where('aksi', RiwayatStock::AKSI_DIBATALKAN)->count(),
        ]);
    }
}
