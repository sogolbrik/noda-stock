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
        Schema::create('produks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kategori_id');
            $table->string('kode_produk')->unique();
            $table->string('nama');
            $table->text('deskripsi')->nullable();
            $table->string('satuan'); // pcs, kg, box, dll
            $table->integer('stok');
            $table->integer('stok_minimum');
            $table->decimal('harga_beli');
            $table->decimal('harga_jual');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('produks');
    }
};
