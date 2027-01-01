<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['stok_keluar_id', 'produk_id', 'jumlah', 'keterangan'])]
#[Guarded(['id'])]
class DetailStokKeluar extends Model
{
    protected $table = 'detail_stok_keluars';

    public function stokKeluar()
    {
        return $this->belongsTo(StokKeluar::class);
    }

    public function produk()
    {
        return $this->belongsTo(Produk::class);
    }
}
