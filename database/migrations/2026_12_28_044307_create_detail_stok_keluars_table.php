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
        Schema::create('detail_stok_keluars', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stok_keluar_id')->constrained('stok_keluars')->restrictOnDelete();
            $table->foreignId('produk_id')->constrained('produks')->restrictOnDelete();
            $table->integer('jumlah');
            $table->text('keterangan')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('detail_stok_keluars');
    }
};
