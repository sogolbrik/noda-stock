<?php

namespace App\Http\Controllers\Laporan;

use App\Http\Controllers\Controller;
use App\Models\Kategori;
use App\Models\Produk;
use App\Models\RiwayatStock;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LaporanPersediaanController extends Controller
{
    /**
     * Menampilkan laporan persediaan per periode.
     */
    public function index(Request $request)
    {
        $filters = $this->filters($request);
        $query = $this->query($filters);
        $semua = (clone $query)->get()->map(fn($produk) => $this->baris($produk));

        return Inertia::render('laporan-persediaan/index', [
            'produk' => $query->paginate(10)->withQueryString()->through(fn($produk) => $this->baris($produk)),
            'kategori' => Kategori::orderBy('nama')->get(['id', 'nama']),
            'filters' => $filters,
            'ringkasan' => [
                'total_produk' => $semua->count(),
                'total_stok' => $semua->sum('stok_akhir'),
                'total_masuk' => $semua->sum('masuk'),
                'total_keluar' => $semua->sum('keluar'),
                'nilai_persediaan' => $semua->sum('nilai'),
                'stok_menipis' => $semua->where('status', 'menipis')->count(),
                'stok_habis' => $semua->where('status', 'habis')->count(),
            ],
        ]);
    }

    /**
     * Mengunduh laporan dalam format CSV.
     */
    public function export(Request $request)
    {
        $filters = $this->filters($request);
        $data = $this->query($filters)->get()->map(fn($produk) => $this->baris($produk));

        return response()->streamDownload(function () use ($data) {
            $file = fopen('php://output', 'w');
            fwrite($file, "\xEF\xBB\xBF"); // Agar karakter terbaca benar di Excel.
            fputcsv($file, ['Kode', 'Produk', 'Kategori', 'Satuan', 'Stok Awal', 'Masuk', 'Keluar', 'Stok Akhir', 'Stok Minimum', 'Harga Beli', 'Nilai Persediaan', 'Status'], ';', '"', '');

            foreach ($data as $item) {
                fputcsv($file, [
                    $item['kode_produk'],
                    $item['nama'],
                    $item['kategori'],
                    $item['satuan'],
                    $item['stok_awal'],
                    $item['masuk'],
                    $item['keluar'],
                    $item['stok_akhir'],
                    $item['stok_minimum'],
                    $item['harga_beli'],
                    $item['nilai'],
                    ucfirst($item['status']),
                ], ';', '"', '');
            }

            fclose($file);
        }, "laporan-persediaan-{$filters['tanggal_awal']}-{$filters['tanggal_akhir']}.csv", ['Content-Type' => 'text/csv']);
    }

    private function filters(Request $request): array
    {
        $validated = $request->validate([
            'search' => 'nullable|string|max:255',
            'kategori_id' => 'nullable|integer|exists:kategoris,id',
            'status' => 'nullable|in:aman,menipis,habis',
            'tanggal_awal' => 'nullable|date',
            'tanggal_akhir' => 'nullable|date|after_or_equal:tanggal_awal',
        ]);

        // Default periode dimulai dari riwayat stok pertama agar seluruh transaksi ikut terhitung.
        $tanggalPertama = RiwayatStock::min('created_at') ?? now()->startOfMonth();

        return [
            'search' => $validated['search'] ?? '',
            'kategori_id' => $validated['kategori_id'] ?? '',
            'status' => $validated['status'] ?? '',
            'tanggal_awal' => Carbon::parse($validated['tanggal_awal'] ?? $tanggalPertama)->toDateString(),
            'tanggal_akhir' => Carbon::parse($validated['tanggal_akhir'] ?? now())->toDateString(),
        ];
    }

    private function query(array $filters)
    {
        $awal = Carbon::parse($filters['tanggal_awal'])->startOfDay();
        $akhir = Carbon::parse($filters['tanggal_akhir'])->endOfDay();
        $periode = [$awal, $akhir, $awal, $akhir];

        // Pembatalan mengurangi total transaksi asalnya, bukan dihitung sebagai transaksi baru.
        $mutasi = RiwayatStock::query()
            ->select('produk_id')
            ->selectRaw("SUM(CASE WHEN created_at BETWEEN ? AND ? AND jenis_transaksi = 'masuk' AND aksi = 'dibuat' THEN jumlah WHEN created_at BETWEEN ? AND ? AND jenis_transaksi = 'keluar' AND aksi = 'dibatalkan' THEN -jumlah ELSE 0 END) as masuk", $periode)
            ->selectRaw("SUM(CASE WHEN created_at BETWEEN ? AND ? AND jenis_transaksi = 'keluar' AND aksi = 'dibuat' THEN jumlah WHEN created_at BETWEEN ? AND ? AND jenis_transaksi = 'masuk' AND aksi = 'dibatalkan' THEN -jumlah ELSE 0 END) as keluar", $periode)
            ->selectRaw("SUM(CASE WHEN created_at > ? THEN CASE WHEN jenis_transaksi = 'masuk' THEN jumlah ELSE -jumlah END ELSE 0 END) as sesudah_periode", [$akhir])
            ->groupBy('produk_id');

        // Stok akhir periode = stok sekarang dikurangi mutasi setelah periode.
        $stokAkhir = '(produks.stok - COALESCE(mutasi.sesudah_periode, 0))';

        return Produk::query()
            ->with('kategori:id,nama')
            ->leftJoinSub($mutasi, 'mutasi', 'mutasi.produk_id', '=', 'produks.id')
            ->select('produks.*', 'mutasi.masuk', 'mutasi.keluar', 'mutasi.sesudah_periode')
            ->when($filters['search'], function ($query, $search) {
                $query->where(fn($q) => $q->where('produks.nama', 'like', "%{$search}%")->orWhere('produks.kode_produk', 'like', "%{$search}%"));
            })
            ->when($filters['kategori_id'], fn($query, $kategoriId) => $query->where('produks.kategori_id', $kategoriId))
            ->when($filters['status'] === 'habis', fn($query) => $query->whereRaw("{$stokAkhir} <= 0"))
            ->when($filters['status'] === 'menipis', fn($query) => $query->whereRaw("{$stokAkhir} > 0 AND {$stokAkhir} <= produks.stok_minimum"))
            ->when($filters['status'] === 'aman', fn($query) => $query->whereRaw("{$stokAkhir} > 0 AND {$stokAkhir} > produks.stok_minimum"))
            ->orderBy('produks.nama')
            ->orderBy('produks.id');
    }

    private function baris(Produk $produk): array
    {
        $masuk = (int) $produk->masuk;
        $keluar = (int) $produk->keluar;
        $stokAkhir = (int) $produk->stok - (int) $produk->sesudah_periode;

        return [
            'id' => $produk->id,
            'kode_produk' => $produk->kode_produk,
            'nama' => $produk->nama,
            'kategori' => $produk->kategori?->nama ?? '-',
            'satuan' => $produk->satuan,
            'stok_awal' => $stokAkhir - $masuk + $keluar,
            'masuk' => $masuk,
            'keluar' => $keluar,
            'stok_akhir' => $stokAkhir,
            'stok_minimum' => (int) $produk->stok_minimum,
            'harga_beli' => (float) $produk->harga_beli,
            'nilai' => $stokAkhir * (float) $produk->harga_beli,
            'status' => $stokAkhir <= 0 ? 'habis' : ($stokAkhir <= $produk->stok_minimum ? 'menipis' : 'aman'),
        ];
    }
}
