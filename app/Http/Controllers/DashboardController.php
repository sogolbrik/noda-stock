<?php

namespace App\Http\Controllers;

use App\Models\Produk;
use App\Models\RiwayatStock;
use App\Models\Supplier;
use App\Models\User;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Menampilkan ringkasan persediaan.
     */
    public function index()
    {
        $produk = Produk::with('kategori:id,nama')->get(['id', 'kategori_id', 'nama', 'satuan', 'stok', 'stok_minimum', 'harga_beli', 'is_active']);
        $perluRestok = $produk->where('is_active', true)->filter(fn($item) => $item->stok <= $item->stok_minimum);
        $jumlahRole = User::selectRaw('role, COUNT(*) as total')->groupBy('role')->pluck('total', 'role');

        return Inertia::render('dashboard', [
            'ringkasan' => [
                'nilai_persediaan' => $produk->sum(fn($item) => $item->stok * (float) $item->harga_beli),
                'total_produk' => $produk->count(),
                'total_kategori' => $produk->pluck('kategori_id')->unique()->count(),
                'total_supplier' => Supplier::count(),
                'total_unit' => (int) $produk->sum('stok'),
                'total_restok' => $perluRestok->count(),
            ],
            'mingguan' => $this->mingguan(),
            'perlu_restok' => $perluRestok->sortBy(fn($item) => $item->stok / max($item->stok_minimum, 1))
                ->take(5)
                ->map(fn($item) => $item->only(['id', 'nama', 'satuan', 'stok', 'stok_minimum']))
                ->values(),
            'aktivitas' => RiwayatStock::with(['produk:id,nama', 'user:id,name'])->latest('created_at')->latest('id')->take(5)->get(),
            'kategori' => $produk->groupBy(fn($item) => $item->kategori?->nama ?? 'Tanpa kategori')
                ->map(fn($items, $nama) => ['nama' => $nama, 'nilai' => $items->sum(fn($item) => $item->stok * (float) $item->harga_beli)])
                ->sortByDesc('nilai')
                ->take(5)
                ->values(),
            'pengguna' => collect(['superadmin' => 'Superadmin', 'admin' => 'Admin', 'staff' => 'Staf'])
                ->map(fn($label, $role) => ['role' => $label, 'total' => (int) ($jumlahRole[$role] ?? 0)])
                ->values(),
        ]);
    }

    // Stok masuk dan keluar selama 7 hari, berakhir pada tanggal aktivitas terakhir.
    private function mingguan()
    {
        $akhir = Carbon::parse(RiwayatStock::max('created_at') ?? now())->endOfDay();
        $awal = $akhir->copy()->subDays(6)->startOfDay();
        $riwayat = RiwayatStock::whereBetween('created_at', [$awal, $akhir])
            ->get(['jenis_transaksi', 'aksi', 'jumlah', 'created_at'])
            ->groupBy(fn($item) => $item->created_at->toDateString());

        return collect(range(0, 6))->map(function ($i) use ($awal, $riwayat) {
            $tanggal = $awal->copy()->addDays($i)->toDateString();
            $items = $riwayat->get($tanggal, collect());
            $total = fn(string $jenis, string $aksi) => (int) $items->where('jenis_transaksi', $jenis)->where('aksi', $aksi)->sum('jumlah');

            // Pembatalan mengurangi total transaksi asalnya.
            return [
                'tanggal' => $tanggal,
                'masuk' => $total('masuk', 'dibuat') - $total('keluar', 'dibatalkan'),
                'keluar' => $total('keluar', 'dibuat') - $total('masuk', 'dibatalkan'),
            ];
        });
    }
}
