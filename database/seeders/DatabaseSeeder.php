<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Super Admin',
            'email' => 'superadmin@nodastock.com',
            'password' => bcrypt('superadmin123'),
            'role' => 'superadmin',
        ]);
        User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@nodastock.com',
            'password' => bcrypt('admin123'),
            'role' => 'admin',
        ]);
        User::factory()->create([
            'name' => 'Staff',
            'email' => 'staff@nodastock.com',
            'password' => bcrypt('staff123'),
            'role' => 'staff',
        ]);
    }
}
