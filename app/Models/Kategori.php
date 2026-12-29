<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['nama', 'deskripsi'])]
#[Guarded(['id'])]
class Kategori extends Model
{
    public function produk(){
        return $this->hasMany(Produk::class);
    }
}
