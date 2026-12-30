<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['kategori_id', 'kode_produk', 'nama', 'deskripsi', 'satuan', 'stok', 'stok_minimum', 'harga_beli', 'harga_jual'])]
#[Guarded(['id'])]
class Produk extends Model
{
    public function kategori()
    {
        return $this->belongsTo(Kategori::class);
    }

    public function detailStokMasuk()
    {
        return $this->hasMany(DetailStokMasuk::class);
    }
}
