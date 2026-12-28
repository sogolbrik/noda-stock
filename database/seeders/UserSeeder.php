<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Super Admin',
            'email' => 'superadmin@noda.web.id',
            'password' => bcrypt('superadmin123'),
            'role' => 'superadmin',
        ]);
        User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@noda.web.id',
            'password' => bcrypt('admin123'),
            'role' => 'admin',
        ]);
        User::factory()->create([
            'name' => 'Staff',
            'email' => 'staff@noda.web.id',
            'password' => bcrypt('staff123'),
            'role' => 'staff',
        ]);
    }
}
