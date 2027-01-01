<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'produk_id',
    'user_id',
    'stok_masuk_id',
    'stok_keluar_id',
    'jenis_transaksi',
    'aksi',
    'jumlah',
    'stok_sebelum',
    'stok_sesudah',
    'keterangan',
])]
#[Guarded(['id'])]
class RiwayatStock extends Model
{
    public const AKSI_DIBUAT = 'dibuat';
    public const AKSI_DIBATALKAN = 'dibatalkan';

    public function produk()
    {
        return $this->belongsTo(Produk::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function stokMasuk()
    {
        return $this->belongsTo(StokMasuk::class);
    }

    public function stokKeluar()
    {
        return $this->belongsTo(StokKeluar::class);
    }
}