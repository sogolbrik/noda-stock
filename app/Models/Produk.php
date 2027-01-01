<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['kategori_id', 'kode_produk', 'nama', 'deskripsi', 'satuan', 'stok', 'stok_minimum', 'harga_beli', 'harga_jual', 'is_active'])]
#[Guarded(['id'])]
class Produk extends Model
{
    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function kategori()
    {
        return $this->belongsTo(Kategori::class);
    }

    public function detailStokMasuk()
    {
        return $this->hasMany(DetailStokMasuk::class);
    }

    public function detailStokKeluars()
    {
        return $this->hasMany(DetailStokKeluar::class);
    }
}
