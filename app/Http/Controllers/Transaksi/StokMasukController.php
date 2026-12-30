<?php

namespace App\Http\Controllers\Transaksi;

use App\Http\Controllers\Controller;
use App\Models\Produk;
use App\Models\StokMasuk;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;

class StokMasukController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $stokMasuk = StokMasuk::with([
            'supplier:id,nama',
            'user:id,name',
        ])
            ->withCount('details')
            ->withSum('details', 'subtotal')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('kode_transaksi', 'like', "%{$search}%")
                        ->orWhereHas('supplier', function ($supplier) use ($search) {
                            $supplier->where('nama', 'like', "%{$search}%");
                        });
                });
            })
            ->when($request->tanggal_awal, function ($query, $tanggal) {
                $query->whereDate('tanggal', '>=', $tanggal);
            })
            ->when($request->tanggal_akhir, function ($query, $tanggal) {
                $query->whereDate('tanggal', '<=', $tanggal);
            })->latest()->paginate(10)->withQueryString();

        return Inertia::render('stok-masuk/index', [
            'stokMasuk' => $stokMasuk,
            'filters' => $request->only(
                'search',
                'tanggal_awal',
                'tanggal_akhir'
            ),
            'total_transaksi' => StokMasuk::count(),
            'transaksi_bulan_ini' => StokMasuk::whereBetween(
                'tanggal',
                [
                    now()->startOfMonth()->toDateString(),
                    now()->endOfMonth()->toDateString(),
                ]
            )->count(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('stok-masuk/create', [
            'suppliers' => Supplier::orderBy('nama')->get([
                'id',
                'nama',
                'perusahaan',
            ]),
            'produk' => Produk::where('is_active', true)->orderBy('nama')
                ->get([
                    'id',
                    'kode_produk',
                    'nama',
                    'satuan',
                    'stok',
                    'harga_beli',
                ]),
            'tanggal' => now()->toDateString(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'tanggal' => 'required|date',
            'keterangan' => 'nullable|string',

            'details' => 'required|array|min:1',
            'details.*.produk_id' => [
                'required',
                'integer',
                'distinct',
                'exists:produks,id,is_active,1',
            ],
            'details.*.jumlah' => 'required|integer|min:1',
            'details.*.harga_beli' => 'required|numeric|min:0',
        ]);

        $stokMasuk = DB::transaction(function () use ($validated, $request) {
            $stokMasuk = StokMasuk::create([
                'kode_transaksi' => 'SM-' . now()->format('Ymd') . '-' . strtoupper((string) Str::uuid()),
                'supplier_id' => $validated['supplier_id'],
                'user_id' => $request->user()->id,
                'tanggal' => $validated['tanggal'],
                'keterangan' => $validated['keterangan'] ?? null,
            ]);

            // Urutkan ID untuk mengurangi risiko deadlock
            // ketika beberapa transaksi berjalan bersamaan.
            $details = collect($validated['details'])->sortBy('produk_id');

            foreach ($details as $detail) {
                $produk = Produk::where('is_active', true)->lockForUpdate()->findOrFail($detail['produk_id']);

                $subtotal = round(
                    (int) $detail['jumlah'] * (float) $detail['harga_beli'],
                    2
                );

                $stokMasuk->details()->create([
                    'produk_id' => $produk->id,
                    'jumlah' => $detail['jumlah'],
                    'harga_beli' => $detail['harga_beli'],
                    'subtotal' => $subtotal,
                ]);

                $produk->increment('stok', $detail['jumlah']);
            }

            return $stokMasuk;
        }, 3);

        return redirect()->route('stok-masuk.show', $stokMasuk->id)->with('success', 'Stok masuk berhasil dicatat.');
    }

    /**
     * Display the specified resource.
     */
    public function show(StokMasuk $stokMasuk)
    {
        $stokMasuk->load([
            'supplier',
            'user',
            'details.produk',
        ]);

        return Inertia::render('stok-masuk/show', [
            'stokMasuk' => $stokMasuk,
            'total' => $stokMasuk->details->sum('subtotal'),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
