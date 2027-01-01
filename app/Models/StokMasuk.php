<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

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
    public const STATUS_AKTIF = 'aktif';

    public const STATUS_DIBATALKAN = 'dibatalkan';

    protected function casts(): array
    {
        return [
            'tanggal' => 'date:Y-m-d',
            'cancelled_at' => 'datetime',
        ];
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function pembatal(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dibatalkan_oleh');
    }

    public function details(): HasMany
    {
        return $this->hasMany(DetailStokMasuk::class);
    }

    public function riwayat(): MorphMany
    {
        return $this->morphMany(TransaksiAudit::class, 'referensi', 'referensi_type', 'referensi_id');
    }

    public function isCancelled(): bool
    {
        return $this->status === self::STATUS_DIBATALKAN;
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_AKTIF;
    }
}
