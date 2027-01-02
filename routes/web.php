<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Laporan\LaporanPersediaanController;
use App\Http\Controllers\Master\KategoriController;
use App\Http\Controllers\Master\PenggunaController;
use App\Http\Controllers\Master\ProdukController;
use App\Http\Controllers\Master\SupplierController;
use App\Http\Controllers\Transaksi\PembatalanController;
use App\Http\Controllers\Transaksi\RiwayatStockController;
use App\Http\Controllers\Transaksi\StokKeluarController;
use App\Http\Controllers\Transaksi\StokMasukController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    /* Master */
    Route::resource('kategori', KategoriController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('produk', ProdukController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::patch('produk/{produk}/toggle-status', [ProdukController::class, 'toggleStatus'])->name('produk.toggle-status');
    Route::resource('supplier', SupplierController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('pengguna', PenggunaController::class)->only(['index', 'store', 'update', 'destroy']);
    /* Transaksi */
    Route::resource('stok-masuk', StokMasukController::class)->only(['index', 'create', 'store', 'show']);
    Route::post('stok-masuk/{stokMasuk}/cancel', [PembatalanController::class, 'stokMasuk'])->name('stok-masuk.cancel');
    Route::resource('stok-keluar', StokKeluarController::class)->only(['index', 'create', 'store', 'show']);
    Route::post('stok-keluar/{stokKeluar}/cancel', [PembatalanController::class, 'stokKeluar'])->name('stok-keluar.cancel');
    Route::get('riwayat-stok', [RiwayatStockController::class, 'index'])->name('riwayat-stok.index');
    /* Laporan */
    Route::get('laporan-persediaan', [LaporanPersediaanController::class, 'index'])->name('laporan-persediaan.index');
    Route::get('laporan-persediaan/export', [LaporanPersediaanController::class, 'export'])->name('laporan-persediaan.export');
    /* Settings */
});

require __DIR__ . '/settings.php';
