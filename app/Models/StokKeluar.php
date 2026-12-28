<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['kode_transaksi', 'user_id', 'tanggal', 'tujuan', 'keterangan'])]
#[Guarded(['id'])]
class StokKeluar extends Model
{
    //
}
