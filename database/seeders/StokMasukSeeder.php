<?php

namespace Database\Seeders;

use App\Models\DetailStokMasuk;
use App\Models\Produk;
use App\Models\RiwayatStock;
use App\Models\StokMasuk;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StokMasukSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $transaksiList = [
            ['supplier_id' => 1,  'produk_id' => 1,  'jumlah' => 2,  'harga_beli' => 10500000.00, 'keterangan' => 'Pengadaan unit laptop kantor'],
            ['supplier_id' => 1,  'produk_id' => 2,  'jumlah' => 5,  'harga_beli' => 1850000.00,  'keterangan' => 'Restok monitor IPS divisi IT'],
            ['supplier_id' => 1,  'produk_id' => 3,  'jumlah' => 15, 'harga_beli' => 125000.00,   'keterangan' => 'Pembelian mouse wireless cadangan'],
            ['supplier_id' => 1,  'produk_id' => 4,  'jumlah' => 6,  'harga_beli' => 950000.00,   'keterangan' => 'Restok keyboard mechanical'],
            ['supplier_id' => 2,  'produk_id' => 5,  'jumlah' => 4,  'harga_beli' => 780000.00,   'keterangan' => 'Pengadaan router cabang'],
            ['supplier_id' => 2,  'produk_id' => 6,  'jumlah' => 3,  'harga_beli' => 1450000.00,  'keterangan' => 'Restok kabel LAN Cat6'],
            ['supplier_id' => 3,  'produk_id' => 7,  'jumlah' => 20, 'harga_beli' => 48000.00,    'keterangan' => 'Kebutuhan kertas HVS bulanan'],
            ['supplier_id' => 3,  'produk_id' => 8,  'jumlah' => 10, 'harga_beli' => 140000.00,   'keterangan' => 'Restok pulpen kantor'],
            ['supplier_id' => 1,  'produk_id' => 9,  'jumlah' => 3,  'harga_beli' => 2150000.00,  'keterangan' => 'Pengadaan printer admin'],
            ['supplier_id' => 4,  'produk_id' => 10, 'jumlah' => 5,  'harga_beli' => 850000.00,   'keterangan' => 'Penambahan kursi kerja baru'],
            ['supplier_id' => 4,  'produk_id' => 11, 'jumlah' => 4,  'harga_beli' => 650000.00,   'keterangan' => 'Penambahan meja kerja staf'],
            ['supplier_id' => 5,  'produk_id' => 12, 'jumlah' => 10, 'harga_beli' => 55000.00,    'keterangan' => 'Restok cairan pembersih lantai'],
            ['supplier_id' => 2,  'produk_id' => 13, 'jumlah' => 6,  'harga_beli' => 420000.00,   'keterangan' => 'Pemasangan CCTV area gudang'],
            ['supplier_id' => 6,  'produk_id' => 14, 'jumlah' => 15, 'harga_beli' => 35000.00,    'keterangan' => 'Restok helm safety proyek'],
            ['supplier_id' => 7,  'produk_id' => 15, 'jumlah' => 10, 'harga_beli' => 280000.00,   'keterangan' => 'Penambahan pallet plastik gudang'],
            ['supplier_id' => 7,  'produk_id' => 16, 'jumlah' => 8,  'harga_beli' => 110000.00,   'keterangan' => 'Restok bubble wrap pengiriman'],
            ['supplier_id' => 7,  'produk_id' => 17, 'jumlah' => 50, 'harga_beli' => 8500.00,     'keterangan' => 'Restok kardus packing polos'],
            ['supplier_id' => 8,  'produk_id' => 18, 'jumlah' => 15, 'harga_beli' => 490000.00,   'keterangan' => 'Bahan baku plat besi produksi'],
            ['supplier_id' => 9,  'produk_id' => 19, 'jumlah' => 20, 'harga_beli' => 32000.00,    'keterangan' => 'Restok kawat las listrik'],
            ['supplier_id' => 10, 'produk_id' => 20, 'jumlah' => 12, 'harga_beli' => 65000.00,    'keterangan' => 'Pengadaan stop kontak arde'],
            ['supplier_id' => 9,  'produk_id' => 21, 'jumlah' => 5,  'harga_beli' => 240000.00,   'keterangan' => 'Restok set kunci pas ring'],
            ['supplier_id' => 9,  'produk_id' => 22, 'jumlah' => 3,  'harga_beli' => 390000.00,   'keterangan' => 'Pengadaan mesin gerinda tangan'],
            ['supplier_id' => 10, 'produk_id' => 23, 'jumlah' => 25, 'harga_beli' => 42000.00,    'keterangan' => 'Restok bearing SKF maintenance'],
            ['supplier_id' => 5,  'produk_id' => 24, 'jumlah' => 12, 'harga_beli' => 19000.00,    'keterangan' => 'Pengisian ulang air mineral galon'],
            ['supplier_id' => 6,  'produk_id' => 25, 'jumlah' => 4,  'harga_beli' => 135000.00,   'keterangan' => 'Restok kotak P3K area kerja'],
        ];

        DB::transaction(function () use ($transaksiList) {
            $stokMasuks = [];
            $detailStokMasuks = [];
            $riwayatStocks = [];
            $startDate = Carbon::parse('2026-12-01');

            foreach ($transaksiList as $index => $item) {
                $id = $index + 1;
                $tanggal = $startDate->copy()->addDays($index)->toDateString();
                $kodeTransaksi = 'SM-' . now()->format('Ymd') . '-' . strtoupper(Str::random(8));
                $subtotal = $item['jumlah'] * $item['harga_beli'];
                $timestamp = Carbon::parse($tanggal . ' 09:00:00');

                $stokMasuks[] = [
                    'id' => $id,
                    'kode_transaksi' => $kodeTransaksi,
                    'supplier_id' => $item['supplier_id'],
                    'user_id' => 1,
                    'tanggal' => $tanggal,
                    'keterangan' => $item['keterangan'],
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];

                $detailStokMasuks[] = [
                    'stok_masuk_id' => $id,
                    'produk_id' => $item['produk_id'],
                    'jumlah' => $item['jumlah'],
                    'harga_beli' => $item['harga_beli'],
                    'subtotal' => $subtotal,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];

                $produk = Produk::findOrFail($item['produk_id']);
                $stokSebelum = $produk->stok;
                $produk->increment('stok', $item['jumlah']);

                $riwayatStocks[] = [
                    'produk_id' => $item['produk_id'],
                    'user_id' => 1,
                    'stok_masuk_id' => $id,
                    'jenis_transaksi' => 'masuk',
                    'aksi' => RiwayatStock::AKSI_DIBUAT,
                    'jumlah' => $item['jumlah'],
                    'stok_sebelum' => $stokSebelum,
                    'stok_sesudah' => $stokSebelum + $item['jumlah'],
                    'keterangan' => $item['keterangan'],
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];
            }

            StokMasuk::insert($stokMasuks);
            DetailStokMasuk::insert($detailStokMasuks);
            RiwayatStock::insert($riwayatStocks);
        });
    }
}
