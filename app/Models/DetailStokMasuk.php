<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['stok_masuk_id', 'produk_id', 'jumlah', 'harga_beli', 'subtotal'])]
#[Guarded(['id'])]
class DetailStokMasuk extends Model
{
    public function stokMasuk()
    {
        return $this->belongsTo(StokMasuk::class);
    }

    public function produk()
    {
        return $this->belongsTo(Produk::class);
    }
}
