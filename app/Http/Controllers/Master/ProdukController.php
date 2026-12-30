<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Controller;
use App\Models\Kategori;
use App\Models\Produk;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProdukController extends Controller
{
    public function index(Request $request)
    {
        $produk = Produk::with('kategori')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('nama', 'like', "%{$search}%")
                        ->orWhere('kode_produk', 'like', "%{$search}%");
                });
            })
            ->when($request->kategori_id, function ($query, $kategoriId) {
                $query->where('kategori_id', $kategoriId);
            })
            ->when($request->filled('is_active'), function ($query) use ($request) {
                $query->where('is_active', $request->is_active);
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('produk/index', [
            'produk' => $produk,
            'kategori' => Kategori::orderBy('nama')->get(),
            'filters' => $request->only('search', 'kategori_id', 'is_active'),
            'stok_menipis' => Produk::where('is_active', true)->whereColumn('stok', '<=', 'stok_minimum')->count(),
        ]);
    }

    public function create()
    {
        //
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kategori_id' => 'required|exists:kategoris,id',
            'nama' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'satuan' => 'required|string|max:50',
            'stok' => 'required|integer|min:0',
            'stok_minimum' => 'required|integer|min:0',
            'harga_beli' => 'required|numeric|min:0',
            'harga_jual' => 'required|numeric|min:0',
            'is_active' => 'required|boolean',
        ]);

        $waktu = now()->format('Ymd');
        $lastProduk = Produk::orderBy('id', 'desc')->first();

        $lastNumber = $lastProduk
            ? (int) substr($lastProduk->kode_produk, -4)
            : 0;

        $validated['kode_produk'] = 'PRD-' . $waktu . '-' . str_pad($lastNumber + 1, 4, '0', STR_PAD_LEFT);

        Produk::create($validated);

        return redirect()->route('produk.index')->with('success', 'Produk berhasil ditambahkan.');
    }

    public function show(string $id)
    {
        //
    }

    public function edit(string $id)
    {
        //
    }

    public function update(Request $request, Produk $produk)
    {
        $validated = $request->validate([
            'kategori_id' => 'required|exists:kategoris,id',
            'nama' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'satuan' => 'required|string|max:50',
            'stok' => 'required|integer|min:0',
            'stok_minimum' => 'required|integer|min:0',
            'harga_beli' => 'required|numeric|min:0',
            'harga_jual' => 'required|numeric|min:0',
            'is_active' => 'required|boolean',
        ]);

        $produk->update($validated);

        return redirect()->route('produk.index')->with('success', 'Produk berhasil diperbarui.');
    }

    public function destroy(Produk $produk)
    {
        try {
            $produk->delete();

            return redirect()->back()->with('success','Produk berhasil dihapus.');
        } catch (QueryException $e) {
            if (($e->errorInfo[1] ?? null) === 1451) {
                return redirect()->back()->with([
                    'error' => 'Produk tidak dapat dihapus karena masih digunakan dalam transaksi stok.',
                ]);
            }

            throw $e;
        }
    }
}
