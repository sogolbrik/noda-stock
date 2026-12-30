<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['kode_transaksi', 'supplier_id', 'user_id', 'tanggal', 'keterangan'])]
#[Guarded(['id'])]
class StokMasuk extends Model
{
    protected $casts = [
        'tanggal' => 'date:Y-m-d'
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function details()
    {
        return $this->hasMany(DetailStokMasuk::class);
    }
}
