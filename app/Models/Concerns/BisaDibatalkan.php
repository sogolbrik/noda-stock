<?php

namespace App\Models\Concerns;

use App\Models\TransaksiAudit;
use App\Models\User;

trait BisaDibatalkan
{
    public const STATUS_AKTIF = 'aktif';

    public const STATUS_DIBATALKAN = 'dibatalkan';

    // Data tambahan snapshot, diisi oleh masing-masing model.
    abstract protected function snapshotKhusus(): array;

    abstract protected function snapshotDetail($detail): array;

    public function pembatal()
    {
        return $this->belongsTo(User::class, 'dibatalkan_oleh');
    }

    public function riwayat()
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

    public function snapshot(): array
    {
        $this->load('details.produk');

        return [
            'id' => $this->id,
            'kode_transaksi' => $this->kode_transaksi,
            'user_id' => $this->user_id,
            'tanggal' => $this->tanggal?->format('Y-m-d'),
            'keterangan' => $this->keterangan,
            'status' => $this->status,
            'cancelled_at' => $this->cancelled_at?->toISOString(),
            'dibatalkan_oleh' => $this->dibatalkan_oleh,
            ...$this->snapshotKhusus(),
            'details' => $this->details->map(fn($detail) => [
                'id' => $detail->id,
                'produk_id' => $detail->produk_id,
                'produk' => ['kode_produk' => $detail->produk?->kode_produk, 'nama' => $detail->produk?->nama],
                'jumlah' => $detail->jumlah,
                ...$this->snapshotDetail($detail),
            ])->values()->all(),
        ];
    }

    public function catatRiwayat(int $userId, string $aksi, ?string $alasan = null, ?array $dataLama = null): void
    {
        $this->riwayat()->create([
            'user_id' => $userId,
            'aksi' => $aksi,
            'alasan' => $alasan,
            'data_lama' => $dataLama,
            'data_baru' => $this->snapshot(),
        ]);
    }
}
