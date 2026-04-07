<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
            [
                'nom_complet' => 'Khalilou Tandia',
                'username' => 'khalilou',
                'password' => 'azerty',
            ],
            [
                'nom_complet' => 'Ansata',
                'username' => 'ansata',
                'password' => 'password123',
            ],
            [
                'nom_complet' => 'Fatou',
                'username' => 'fatou',
                'password' => 'password123',
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['username' => $user['username']],
                [
                    'nom_complet' => $user['nom_complet'],
                    'password' => Hash::make($user['password']),
                ]
            );
        }
    }
}
