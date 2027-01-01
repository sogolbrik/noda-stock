<?php

namespace App\Models;

use App\Models\Concerns\BisaDibatalkan;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

/**
 * @property Carbon|null $tanggal
 */
#[Fillable([
    'kode_transaksi',
    'user_id',
    'tanggal',
    'tujuan',
    'keterangan',
    'status',
    'cancelled_at',
    'dibatalkan_oleh',
])]
#[Guarded(['id'])]
class StokKeluar extends Model
{
    use BisaDibatalkan;

    protected $table = 'stok_keluars';

    protected function casts(): array
    {
        return [
            'tanggal' => 'date:Y-m-d',
            'cancelled_at' => 'datetime',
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

    protected function snapshotKhusus(): array
    {
        return ['tujuan' => $this->tujuan];
    }

    protected function snapshotDetail($detail): array
    {
        return ['keterangan' => $detail->keterangan];
    }
}
