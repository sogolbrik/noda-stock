<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('riwayat_stocks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('produk_id')->constrained('produks')->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('stok_masuk_id')->nullable()->constrained('stok_masuks')->restrictOnDelete();
            $table->foreignId('stok_keluar_id')->nullable()->constrained('stok_keluars')->restrictOnDelete();
            $table->enum('jenis_transaksi', ['masuk', 'keluar']);
            $table->enum('aksi', ['dibuat', 'dibatalkan'])->default('dibuat');
            $table->integer('jumlah');
            $table->integer('stok_sebelum');
            $table->integer('stok_sesudah');
            $table->text('keterangan')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('riwayat_stocks');
    }
};
