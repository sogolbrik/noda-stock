<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['kode_transaksi', 'user_id', 'tanggal', 'tujuan', 'keterangan'])]
#[Guarded(['id'])]
class StokKeluar extends Model
{
    protected $table = 'stok_keluars';

    protected function casts(): array
    {
        return [
            'tanggal' => 'date',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function details()
    {
        return $this->hasMany(DetailStokKeluar::class);
    }
}
