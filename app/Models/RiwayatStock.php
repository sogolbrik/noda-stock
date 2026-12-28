<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['produk_id', 'user_id', 'stok_masuk_id', 'stok_keluar_id', 'jenis_transaksi', 'jumlah', 'stok_sebelum', 'stok_sesudah', 'keterangan'])]
#[Guarded(['id'])]
class RiwayatStock extends Model
{
    //
}
