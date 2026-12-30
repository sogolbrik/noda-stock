<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['nama', 'perusahaan', 'email', 'telepon', 'alamat'])]
#[Guarded(['id'])]
class Supplier extends Model
{
    public function stokMasuk()
    {
        return $this->hasMany(StokMasuk::class);
    }
}
