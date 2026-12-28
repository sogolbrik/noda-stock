<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['stok_keluar_id', 'produk_id', 'jumlah', 'keterangan'])]
#[Guarded(['id'])]
class DetailStokKeluar extends Model
{
    //
}
