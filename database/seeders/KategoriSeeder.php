<?php

namespace Database\Seeders;

use App\Models\Kategori;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class KategoriSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $kategori = [
            [
                'nama' => 'Elektronik',
                'deskripsi' => 'Produk elektronik seperti komputer, laptop, dan perangkat digital.',
            ],
            [
                'nama' => 'Aksesoris Komputer',
                'deskripsi' => 'Perlengkapan komputer seperti mouse, keyboard, dan webcam.',
            ],
            [
                'nama' => 'Peralatan Jaringan',
                'deskripsi' => 'Perangkat jaringan seperti router, switch, dan kabel LAN.',
            ],
            [
                'nama' => 'Alat Tulis Kantor',
                'deskripsi' => 'Perlengkapan tulis dan kebutuhan administrasi kantor.',
            ],
            [
                'nama' => 'Peralatan Kantor',
                'deskripsi' => 'Peralatan pendukung aktivitas operasional dan pekerjaan kantor.',
            ],
            [
                'nama' => 'Furniture',
                'deskripsi' => 'Perabot kantor seperti meja, kursi, lemari, dan rak.',
            ],
            [
                'nama' => 'Peralatan Kebersihan',
                'deskripsi' => 'Perlengkapan untuk menjaga kebersihan lingkungan kerja.',
            ],
            [
                'nama' => 'Peralatan Keamanan',
                'deskripsi' => 'Perangkat keamanan seperti CCTV, kunci, dan alat pelindung.',
            ],
            [
                'nama' => 'Peralatan Gudang',
                'deskripsi' => 'Perlengkapan operasional gudang seperti pallet dan hand truck.',
            ],
            [
                'nama' => 'Kemasan',
                'deskripsi' => 'Material pengemasan seperti kardus, bubble wrap, dan plastik.',
            ],
            [
                'nama' => 'Bahan Baku',
                'deskripsi' => 'Material utama yang digunakan dalam proses produksi.',
            ],
            [
                'nama' => 'Bahan Pendukung',
                'deskripsi' => 'Material tambahan untuk mendukung proses produksi dan operasional.',
            ],
            [
                'nama' => 'Peralatan Listrik',
                'deskripsi' => 'Perlengkapan kelistrikan seperti kabel, stop kontak, dan sakelar.',
            ],
            [
                'nama' => 'Peralatan Mekanik',
                'deskripsi' => 'Peralatan mekanik seperti kunci pas, obeng, dan tang.',
            ],
            [
                'nama' => 'Peralatan Produksi',
                'deskripsi' => 'Mesin dan perlengkapan yang digunakan dalam proses produksi.',
            ],
            [
                'nama' => 'Spare Part',
                'deskripsi' => 'Komponen pengganti untuk perawatan dan perbaikan peralatan.',
            ],
            [
                'nama' => 'Peralatan Transportasi',
                'deskripsi' => 'Perlengkapan pendukung aktivitas pengiriman dan transportasi.',
            ],
            [
                'nama' => 'Konsumsi',
                'deskripsi' => 'Persediaan makanan dan minuman untuk kebutuhan operasional.',
            ],
            [
                'nama' => 'Perlengkapan Kesehatan',
                'deskripsi' => 'Perlengkapan P3K dan kebutuhan kesehatan lingkungan kerja.',
            ],
            [
                'nama' => 'Lain-lain',
                'deskripsi' => 'Kategori untuk produk yang belum termasuk dalam kategori lainnya.',
            ],
        ];

        Kategori::insert($kategori);
    }
}
