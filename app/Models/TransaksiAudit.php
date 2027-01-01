<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'user_id',
    'referensi_type',
    'referensi_id',
    'aksi',
    'alasan',
    'data_lama',
    'data_baru',
])]
#[Guarded(['id'])]
class TransaksiAudit extends Model
{
    protected function casts(): array
    {
        return [
            'data_lama' => 'array',
            'data_baru' => 'array',
        ];
    }

    public function pengguna()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function referensi()
    {
        return $this->morphTo('referensi', 'referensi_type', 'referensi_id');
    }
}
