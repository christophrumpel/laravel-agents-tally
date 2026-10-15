<?php

namespace Database\Seeders;

use App\Enums\ExpenseStatus;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed a small studio team with a month of realistic expenses.
     * Every account uses the password "password".
     */
    public function run(): void
    {
        $admin = User::factory()->create([
            'name' => 'Alex Morgan',
            'email' => 'alex@example.com',
            'role' => Role::Admin,
            'title' => 'Founder',
        ]);

        $team = [
            ['Maya Patel', 'maya@example.com', 'Senior Engineer', [
                ['Laracon EU', 'travel', 499.00, 26, 'approved', 'Conference ticket'],
                ['KLM', 'travel', 286.40, 24, 'approved', 'Vienna → Amsterdam'],
                ['Hotel Pulitzer Amsterdam', 'lodging', 612.00, 21, 'approved', '3 nights'],
                ['JetBrains', 'software', 289.00, 9, 'pending', 'PhpStorm yearly licence'],
                ['Café de Klos', 'meals', 64.50, 20, 'rejected', 'Team dinner – personal card next time'],
                ['Apple', 'equipment', 119.00, 2, 'pending', 'USB-C hub'],
            ]],
            ['Jonas Weber', 'jonas@example.com', 'Product Designer', [
                ['Figma', 'software', 540.00, 18, 'approved', 'Professional plan'],
                ['ÖBB', 'travel', 79.80, 6, 'pending', 'Client workshop in Salzburg'],
                ['Motel One Salzburg', 'lodging', 139.00, 5, 'pending', null],
                ['Gasthaus Krimpelstätter', 'meals', 48.20, 5, 'pending', 'Lunch with client'],
            ]],
            ['Lena Fischer', 'lena@example.com', 'Marketing Lead', [
                ['LinkedIn', 'software', 79.99, 28, 'approved', 'Sales Navigator'],
                ['Canva', 'software', 119.99, 15, 'approved', null],
                ['WeWork', 'other', 350.00, 11, 'rejected', 'Covered by office budget'],
                ['Lufthansa', 'travel', 412.60, 3, 'pending', 'Vienna → Berlin, launch event'],
                ['25hours Hotel Berlin', 'lodging', 298.00, 1, 'pending', '2 nights'],
            ]],
            ['Sam Rivera', 'sam@example.com', 'Engineer', [
                ['Laravel Cloud', 'software', 20.00, 29, 'approved', 'Staging environment'],
                ['Logitech', 'equipment', 129.99, 13, 'approved', 'MX Keys keyboard'],
                ['Uber', 'travel', 32.40, 7, 'approved', 'Airport transfer'],
                ['Amazon', 'equipment', 89.00, 1, 'pending', 'Monitor arm'],
            ]],
            ['Nora Lindqvist', 'nora@example.com', 'Account Executive', [
                ['SAS', 'travel', 389.00, 23, 'approved', 'Stockholm client visit'],
                ['Hotel Diplomat', 'lodging', 420.00, 22, 'approved', null],
                ['Restaurant Frantzén', 'meals', 386.00, 22, 'rejected', 'Over the client dinner limit'],
                ['Bolt', 'travel', 18.70, 4, 'pending', null],
                ['Starbucks', 'meals', 12.40, 0, 'pending', 'Coffee with prospect'],
            ]],
        ];

        foreach ($team as [$name, $email, $title, $expenses]) {
            $user = User::factory()->create([
                'name' => $name,
                'email' => $email,
                'role' => Role::Employee,
                'title' => $title,
            ]);

            foreach ($expenses as [$merchant, $category, $amount, $daysAgo, $status, $note]) {
                $expense = $user->expenses()->create([
                    'merchant' => $merchant,
                    'category' => $category,
                    'amount' => (int) round($amount * 100),
                    'currency' => 'EUR',
                    'spent_on' => now()->subDays($daysAgo),
                    'note' => $note,
                    'status' => ExpenseStatus::Pending,
                ]);

                match ($status) {
                    'approved' => $expense->approve($admin),
                    'rejected' => $expense->reject($admin),
                    default => null,
                };
            }
        }
    }
}
