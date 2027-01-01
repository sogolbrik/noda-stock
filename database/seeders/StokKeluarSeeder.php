<?php

namespace Database\Seeders;

use App\Models\DetailStokKeluar;
use App\Models\Produk;
use App\Models\RiwayatStock;
use App\Models\StokKeluar;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StokKeluarSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $transaksiList = [
            ['produk_id' => 1,  'jumlah' => 1,  'tujuan' => 'Divisi Keuangan',     'keterangan' => 'Penyerahan laptop untuk staf baru'],
            ['produk_id' => 2,  'jumlah' => 2,  'tujuan' => 'Divisi IT',           'keterangan' => 'Pemasangan monitor tambahan'],
            ['produk_id' => 3,  'jumlah' => 5,  'tujuan' => 'Divisi Marketing',    'keterangan' => 'Penggantian mouse yang rusak'],
            ['produk_id' => 4,  'jumlah' => 2,  'tujuan' => 'Divisi IT',           'keterangan' => 'Kebutuhan keyboard programmer'],
            ['produk_id' => 5,  'jumlah' => 2,  'tujuan' => 'Kantor Cabang',       'keterangan' => 'Instalasi jaringan cabang'],
            ['produk_id' => 6,  'jumlah' => 1,  'tujuan' => 'Kantor Cabang',       'keterangan' => 'Penarikan kabel LAN ruang rapat'],
            ['produk_id' => 7,  'jumlah' => 8,  'tujuan' => 'Bagian Administrasi', 'keterangan' => 'Pemakaian kertas HVS bulanan'],
            ['produk_id' => 8,  'jumlah' => 4,  'tujuan' => 'Bagian Administrasi', 'keterangan' => 'Distribusi pulpen ke staf'],
            ['produk_id' => 9,  'jumlah' => 1,  'tujuan' => 'Bagian Administrasi', 'keterangan' => 'Penggantian printer lama'],
            ['produk_id' => 10, 'jumlah' => 3,  'tujuan' => 'Divisi HRD',          'keterangan' => 'Kursi kerja karyawan baru'],
            ['produk_id' => 11, 'jumlah' => 2,  'tujuan' => 'Divisi HRD',          'keterangan' => 'Meja kerja karyawan baru'],
            ['produk_id' => 12, 'jumlah' => 4,  'tujuan' => 'Bagian Kebersihan',   'keterangan' => 'Pemakaian cairan pembersih lantai'],
            ['produk_id' => 13, 'jumlah' => 4,  'tujuan' => 'Gudang Utama',        'keterangan' => 'Pemasangan CCTV di pintu gudang'],
            ['produk_id' => 14, 'jumlah' => 6,  'tujuan' => 'Proyek Lapangan',     'keterangan' => 'Pembagian helm safety pekerja'],
            ['produk_id' => 15, 'jumlah' => 4,  'tujuan' => 'Gudang Utama',        'keterangan' => 'Alas penyimpanan barang baru'],
            ['produk_id' => 16, 'jumlah' => 3,  'tujuan' => 'Bagian Pengiriman',   'keterangan' => 'Pengemasan barang pecah belah'],
            ['produk_id' => 17, 'jumlah' => 20, 'tujuan' => 'Bagian Pengiriman',   'keterangan' => 'Packing pesanan pelanggan'],
            ['produk_id' => 18, 'jumlah' => 6,  'tujuan' => 'Bagian Produksi',     'keterangan' => 'Pemakaian plat besi produksi'],
            ['produk_id' => 19, 'jumlah' => 8,  'tujuan' => 'Bagian Produksi',     'keterangan' => 'Pengelasan rangka produk'],
            ['produk_id' => 20, 'jumlah' => 5,  'tujuan' => 'Bagian Maintenance',  'keterangan' => 'Penggantian stop kontak rusak'],
            ['produk_id' => 21, 'jumlah' => 2,  'tujuan' => 'Bagian Maintenance',  'keterangan' => 'Perlengkapan teknisi'],
            ['produk_id' => 22, 'jumlah' => 1,  'tujuan' => 'Bagian Produksi',     'keterangan' => 'Finishing hasil pengelasan'],
            ['produk_id' => 23, 'jumlah' => 10, 'tujuan' => 'Bagian Maintenance',  'keterangan' => 'Penggantian bearing mesin'],
            ['produk_id' => 24, 'jumlah' => 6,  'tujuan' => 'Pantry Kantor',       'keterangan' => 'Pemakaian air mineral galon'],
            ['produk_id' => 25, 'jumlah' => 2,  'tujuan' => 'Area Produksi',       'keterangan' => 'Penempatan kotak P3K'],
        ];

        DB::transaction(function () use ($transaksiList) {
            $stokKeluars = [];
            $detailStokKeluars = [];
            $riwayatStocks = [];
            $startDate = Carbon::parse('2026-12-02');

            foreach ($transaksiList as $index => $item) {
                $id = $index + 1;
                $tanggal = $startDate->copy()->addDays($index)->toDateString();
                $kodeTransaksi = 'SK-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6));
                $timestamp = Carbon::parse($tanggal . ' 13:00:00');

                $stokKeluars[] = [
                    'id' => $id,
                    'kode_transaksi' => $kodeTransaksi,
                    'user_id' => 1,
                    'tanggal' => $tanggal,
                    'tujuan' => $item['tujuan'],
                    'keterangan' => $item['keterangan'],
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];

                $detailStokKeluars[] = [
                    'stok_keluar_id' => $id,
                    'produk_id' => $item['produk_id'],
                    'jumlah' => $item['jumlah'],
                    'keterangan' => null,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];

                $produk = Produk::findOrFail($item['produk_id']);
                $stokSebelum = $produk->stok;
                $produk->decrement('stok', $item['jumlah']);

                $riwayatStocks[] = [
                    'produk_id' => $item['produk_id'],
                    'user_id' => 1,
                    'stok_keluar_id' => $id,
                    'jenis_transaksi' => 'keluar',
                    'aksi' => RiwayatStock::AKSI_DIBUAT,
                    'jumlah' => $item['jumlah'],
                    'stok_sebelum' => $stokSebelum,
                    'stok_sesudah' => $stokSebelum - $item['jumlah'],
                    'keterangan' => $item['keterangan'],
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];
            }

            StokKeluar::insert($stokKeluars);
            DetailStokKeluar::insert($detailStokKeluars);
            RiwayatStock::insert($riwayatStocks);
        });
    }
}
