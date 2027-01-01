<?php

namespace App\Http\Controllers\Transaksi;

use App\Http\Controllers\Controller;
use App\Models\DetailStokKeluar;
use App\Models\Produk;
use App\Models\StokKeluar;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;
use Inertia\Inertia;

class StokKeluarController extends Controller
{
    /**
     * Menampilkan daftar transaksi stok keluar.
     */
    public function index(Request $request)
    {
        $search = $request->input('search');
        $tanggalMulai = $request->input('tanggal_mulai');
        $tanggalSelesai = $request->input('tanggal_selesai');

        $query = StokKeluar::query()
            ->with('user:id,name')
            ->withCount('details');

        // Pencarian transaksi.
        $query->when($search, function ($query, $search) {
            $query->where(function ($query) use ($search) {
                $query->where('kode_transaksi', 'like', "%{$search}%")
                    ->orWhere('tujuan', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($query) use ($search) {
                        $query->where('name', 'like', "%{$search}%");
                    });
            });
        });

        // Filter tanggal mulai.
        $query->when($tanggalMulai, function ($query, $tanggalMulai) {
            $query->whereDate('tanggal', '>=', $tanggalMulai);
        });

        // Filter tanggal selesai.
        $query->when($tanggalSelesai, function ($query, $tanggalSelesai) {
            $query->whereDate('tanggal', '<=', $tanggalSelesai);
        });

        $stokKeluars = $query
            ->latest('tanggal')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('stok-keluar/index', [
            'stokKeluars' => $stokKeluars,
            'total_transaksi' => StokKeluar::count(),
            'transaksi_bulan_ini' => StokKeluar::whereMonth(
                'tanggal',
                now()->month
            )
                ->whereYear('tanggal', now()->year)
                ->count(),
            'filters' => [
                'search' => $search,
                'tanggal_mulai' => $tanggalMulai,
                'tanggal_selesai' => $tanggalSelesai,
            ],
        ]);
    }

    /**
     * Menampilkan halaman tambah stok keluar.
     */
    public function create()
    {
        $produk = Produk::query()
            ->select('id', 'kode_produk', 'nama', 'satuan', 'stok')
            ->orderBy('nama')
            ->get();

        return Inertia::render('stok-keluar/create', [
            'produk' => $produk,
            'tanggal' => now()->toDateString(),
        ]);
    }

    /**
     * Menyimpan transaksi stok keluar.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'tanggal' => [
                'required',
                'date',
            ],
            'tujuan' => [
                'nullable',
                'string',
                'max:255',
            ],
            'keterangan' => [
                'nullable',
                'string',
            ],

            'details' => [
                'required',
                'array',
                'min:1',
            ],
            'details.*.produk_id' => [
                'required',
                'integer',
                'distinct',
                'exists:produks,id',
            ],
            'details.*.jumlah' => [
                'required',
                'integer',
                'min:1',
            ],
            'details.*.keterangan' => [
                'nullable',
                'string',
            ],
        ]);

        DB::transaction(function () use ($validated) {
            // Mengambil ID produk secara unik dan berurutan.
            $produkIds = collect($validated['details'])
                ->pluck('produk_id')
                ->unique()
                ->sort()
                ->values();

            // Mengunci baris produk agar stok tidak berubah
            // akibat transaksi lain selama proses berlangsung.
            $produks = Produk::query()
                ->whereIn('id', $produkIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            // Memastikan seluruh produk tersedia dan stok mencukupi.
            foreach ($validated['details'] as $index => $detail) {
                $produk = $produks->get($detail['produk_id']);

                if (!$produk) {
                    throw ValidationException::withMessages([
                        "details.{$index}.produk_id" =>
                        'Produk tidak ditemukan.',
                    ]);
                }

                if ($produk->stok < $detail['jumlah']) {
                    throw ValidationException::withMessages([
                        "details.{$index}.jumlah" =>
                        "Stok {$produk->nama} tidak mencukupi. "
                            . "Stok tersedia: {$produk->stok}.",
                    ]);
                }
            }

            // Membuat transaksi utama.
            $stokKeluar = StokKeluar::create([
                'kode_transaksi' => 'SK-'
                    . now()->format('Ymd')
                    . '-'
                    . Str::upper(Str::random(6)),

                'user_id' => Auth::id(),
                'tanggal' => $validated['tanggal'],
                'tujuan' => $validated['tujuan'] ?? null,
                'keterangan' => $validated['keterangan'] ?? null,
            ]);

            // Menyimpan detail transaksi dan mengurangi stok produk.
            foreach ($validated['details'] as $detail) {
                DetailStokKeluar::create([
                    'stok_keluar_id' => $stokKeluar->id,
                    'produk_id' => $detail['produk_id'],
                    'jumlah' => $detail['jumlah'],
                    'keterangan' => $detail['keterangan'] ?? null,
                ]);

                $produks->get($detail['produk_id'])
                    ->decrement('stok', $detail['jumlah']);
            }
        });

        return redirect('/stok-keluar')
            ->with('success', 'Transaksi stok keluar berhasil disimpan.');
    }

    /**
     * Menampilkan detail transaksi stok keluar.
     */
    public function show(StokKeluar $stok_keluar)
    {
        $stok_keluar->load([
            'user:id,name',
            'details.produk:id,kode_produk,nama,satuan',
        ]);

        return Inertia::render('stok-keluar/show', [
            'stokKeluar' => $stok_keluar,
        ]);
    }
}
