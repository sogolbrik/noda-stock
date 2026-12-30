<?php

namespace Database\Seeders;

use App\Models\Supplier;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SupplierSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $supplier = [
            [
                'nama' => 'Budi Santoso',
                'perusahaan' => 'PT Sinar Teknologi Nusantara',
                'email' => 'sales@sinarteknologi.co.id',
                'telepon' => '031-5551234',
                'alamat' => 'Jl. Raya Mastrip No. 45, Surabaya',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Andi Pratama',
                'perusahaan' => 'CV Jaringan Mandiri',
                'email' => 'order@jaringanmandiri.id',
                'telepon' => '031-5552345',
                'alamat' => 'Jl. Ahmad Yani No. 112, Sidoarjo',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Siti Aminah',
                'perusahaan' => 'Toko Grosir ATK Jaya Abadi',
                'email' => 'info@atkjayaabadi.com',
                'telepon' => '0321-331234',
                'alamat' => 'Jl. Mojopahit No. 88, Mojokerto',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Hendra Wijaya',
                'perusahaan' => 'PT Karya Furniture Industri',
                'email' => 'marketing@karyafurniture.co.id',
                'telepon' => '031-5553456',
                'alamat' => 'Kawasan Industri Rungkut Blok C-12, Surabaya',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Dewi Lestari',
                'perusahaan' => 'CV Bersih Sehat Makmur',
                'email' => 'cs@bersihsehat.id',
                'telepon' => '031-5554567',
                'alamat' => 'Jl. Diponegoro No. 23, Gresik',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Rudi Hartono',
                'perusahaan' => 'PT Aman Sentosa K3',
                'email' => 'procurement@amansentosa-k3.co.id',
                'telepon' => '031-5555678',
                'alamat' => 'Jl. Margomulyo Indah No. 19, Surabaya',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Agus Setiawan',
                'perusahaan' => 'CV Kemasan Prima Pack',
                'email' => 'admin@kemasanprimapack.com',
                'telepon' => '0321-681234',
                'alamat' => 'Jl. Raya Ngoro Industri No. 7, Mojokerto',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Eko Prasetyo',
                'perusahaan' => 'PT Baja Utama Logam',
                'email' => 'sales@bajautamalogam.co.id',
                'telepon' => '031-5556789',
                'alamat' => 'Kawasan Industri SIER Jl. Berbek No. 31, Sidoarjo',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Darmawan Putra',
                'perusahaan' => 'CV Teknik Perkasa Las & Perkakas',
                'email' => 'order@teknikperkasa.id',
                'telepon' => '0321-591234',
                'alamat' => 'Jl. Gajah Mada No. 54, Mojokerto',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama' => 'Rina Kartika',
                'perusahaan' => 'PT Elektro & Bearing Sejahtera',
                'email' => 'sales@elektrobearing.co.id',
                'telepon' => '031-5557890',
                'alamat' => 'Jl. Kalibokor Selatan No. 10, Surabaya',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        Supplier::insert($supplier);
    }
}
