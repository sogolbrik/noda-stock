<?php

namespace App\Http\Controllers\Transaksi;

use App\Http\Controllers\Controller;
use App\Models\Produk;
use App\Models\RiwayatStock;
use App\Models\StokKeluar;
use App\Models\StokMasuk;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PembatalanController extends Controller
{
    /**
     * Membatalkan stok masuk (stok produk dikurangi).
     */
    public function stokMasuk(Request $request, StokMasuk $stokMasuk)
    {
        $this->batalkan($request, $stokMasuk);

        return redirect()->route('stok-masuk.show', $stokMasuk->id)->with('success', 'Transaksi stok masuk berhasil dibatalkan.');
    }

    /**
     * Membatalkan stok keluar (stok produk dikembalikan).
     */
    public function stokKeluar(Request $request, StokKeluar $stokKeluar)
    {
        $this->batalkan($request, $stokKeluar);

        return redirect()->route('stok-keluar.show', $stokKeluar->id)->with('success', 'Transaksi stok keluar berhasil dibatalkan.');
    }

    private function batalkan(Request $request, StokMasuk|StokKeluar $model): void
    {
        $validated = $request->validate([
            'alasan' => 'required|string|min:5|max:1000',
        ], [
            'alasan.required' => 'Alasan pembatalan wajib diisi.',
            'alasan.min' => 'Alasan pembatalan minimal 5 karakter.',
            'alasan.max' => 'Alasan pembatalan maksimal 1000 karakter.',
        ]);

        DB::transaction(function () use ($model, $validated, $request) {
            $transaksi = $model::query()->whereKey($model->getKey())->lockForUpdate()->firstOrFail();

            if (!$transaksi->isActive()) {
                throw ValidationException::withMessages(['alasan' => 'Transaksi ini sudah dibatalkan sebelumnya.']);
            }

            $dataLama = $transaksi->snapshot();
            $details = $transaksi->details;
            $kurangiStok = $transaksi instanceof StokMasuk;

            // Produk nonaktif tetap harus diproses ketika transaksi dibatalkan.
            $produks = Produk::whereIn('id', $details->pluck('produk_id'))->orderBy('id')->lockForUpdate()->get()->keyBy('id');

            // Validasi semua produk terlebih dahulu sebelum stok diubah.
            foreach ($details as $detail) {
                $produk = $produks->get($detail->produk_id);

                if (!$produk) {
                    throw ValidationException::withMessages(['alasan' => "Produk pada transaksi tidak ditemukan (ID: {$detail->produk_id})."]);
                }

                if ($kurangiStok && $produk->stok < $detail->jumlah) {
                    throw ValidationException::withMessages([
                        'alasan' => "Pembatalan tidak dapat dilakukan. Stok {$produk->nama} saat ini {$produk->stok}, sedangkan jumlah yang harus dikurangi {$detail->jumlah}.",
                    ]);
                }
            }

            foreach ($details as $detail) {
                $produk = $produks->get($detail->produk_id);

                $stokSebelum = $produk->stok;

                $kurangiStok
                    ? $produk->decrement('stok', $detail->jumlah)
                    : $produk->increment('stok', $detail->jumlah);

                $stokSesudah = $kurangiStok
                    ? $stokSebelum - $detail->jumlah
                    : $stokSebelum + $detail->jumlah;

                RiwayatStock::create([
                    'produk_id' => $produk->id,
                    'user_id' => $request->user()->id,
                    'stok_masuk_id' => $kurangiStok ? $transaksi->id : null,
                    'stok_keluar_id' => $kurangiStok ? null : $transaksi->id,
                    'jenis_transaksi' => $kurangiStok ? 'keluar' : 'masuk',
                    'aksi' => RiwayatStock::AKSI_DIBATALKAN,
                    'jumlah' => $detail->jumlah,
                    'stok_sebelum' => $stokSebelum,
                    'stok_sesudah' => $stokSesudah,
                    'keterangan' => $validated['alasan'],
                ]);
            }

            $transaksi->update([
                'status' => $transaksi::STATUS_DIBATALKAN,
                'cancelled_at' => now(),
                'dibatalkan_oleh' => $request->user()->id,
            ]);

            $transaksi->catatRiwayat($request->user()->id, 'dibatalkan', $validated['alasan'], $dataLama);
        }, 3);
    }
}
