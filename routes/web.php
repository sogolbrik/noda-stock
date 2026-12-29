<?php

use App\Http\Controllers\Master\KategoriController;
use App\Http\Controllers\Master\ProdukController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::resource('kategori', KategoriController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('produk', ProdukController::class)->only(['index', 'store', 'update', 'destroy']);
});

require __DIR__.'/settings.php';
