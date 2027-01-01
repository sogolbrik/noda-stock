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
    'supplier_id',
    'user_id',
    'tanggal',
    'keterangan',
    'status',
    'cancelled_at',
    'dibatalkan_oleh',
])]
#[Guarded(['id'])]
class StokMasuk extends Model
{
    use BisaDibatalkan;

    protected function casts(): array
    {
        return [
            'tanggal' => 'date:Y-m-d',
            'cancelled_at' => 'datetime',
        ];
    }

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

    protected function snapshotKhusus(): array
    {
        return ['supplier' => ['id' => $this->supplier?->id, 'nama' => $this->supplier?->nama]];
    }

    protected function snapshotDetail($detail): array
    {
        return ['harga_beli' => $detail->harga_beli, 'subtotal' => $detail->subtotal];
    }
}
