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
     * Seed a small team with a month of realistic expenses.
     * Every account uses the password "password". No factories, so it also
     * runs in production, where Faker is not installed.
     */
    public function run(): void
    {
        // Taylor and Christoph are the admins. They review each other's expenses,
        // since nobody reviews their own. Christoph demos Tally in Slack as himself.
        $admins = ['taylor@example.com', 'christoph@example.com'];

        $team = [
            ['Taylor Otwell', 'taylor@example.com', 'Founder', [
                ['Delta', 'travel', 1290.00, 26, 'approved', 'Little Rock → Amsterdam, Laracon EU'],
                ['Apple', 'equipment', 1599.00, 2, 'pending', 'Studio Display for the office'],
                ['Waffle House', 'meals', 23.40, 1, 'pending', 'Late-night roadmap planning'],
            ]],
            ['Christoph Rumpel', 'christoph@example.com', null, [
                ['KLM', 'travel', 286.40, 27, 'approved', 'Vienna → Amsterdam, Laracon EU'],
                ['Laracon EU', 'other', 499.00, 26, 'approved', 'Conference ticket'],
                ['Hotel Pulitzer Amsterdam', 'lodging', 612.00, 25, 'approved', '3 nights'],
                ['Rode', 'equipment', 249.00, 14, 'approved', 'Microphone for the video setup'],
                ['Netflix', 'software', 17.99, 9, 'rejected', 'Research for video intros'],
                ['Elgato', 'equipment', 389.00, 2, 'pending', 'Teleprompter for videos'],
            ]],
            ['Dries Vints', 'dries@example.com', null, [
                ['Apple', 'equipment', 2899.00, 20, 'approved', 'MacBook Pro'],
                ['Brussels Airlines', 'travel', 948.30, 6, 'pending', 'Brussels → Laracon US'],
                ['Maison Dandoy', 'meals', 186.00, 11, 'rejected', '40 waffles for the team call'],
                ['Hilton', 'lodging', 712.00, 5, 'pending', 'Laracon US, 3 nights'],
            ]],
            ['Jess Archer', 'jess@example.com', null, [
                ['Anthropic', 'software', 100.00, 28, 'approved', 'Claude Max'],
                ['ZSA', 'equipment', 365.00, 17, 'approved', 'Split keyboard'],
                ['Qantas', 'travel', 1840.00, 4, 'pending', 'Brisbane → Laracon US'],
                ['Uber', 'travel', 38.60, 1, 'pending', 'Airport transfer'],
            ]],
            ['Nuno Maduro', 'nuno@example.com', null, [
                ['TAP Air Portugal', 'travel', 214.80, 27, 'approved', 'Lisbon → Amsterdam, Laracon EU'],
                ['Sticker Mule', 'other', 320.00, 16, 'approved', '1,000 Pest stickers'],
                ['Amazon', 'equipment', 89.00, 3, 'pending', 'Monitor arm'],
                ['Belcanto', 'meals', 1240.00, 2, 'pending', 'Team dinner (very important)'],
            ]],
            ['Tilly', 'tilly@example.com', null, [
                ['easyJet', 'travel', 132.50, 27, 'approved', 'London → Amsterdam, Laracon EU'],
                ['Royal Mail', 'other', 84.20, 12, 'approved', 'Swag for the speakers'],
                ['Pret A Manger', 'meals', 11.40, 0, 'pending', 'Coffee before the community call'],
            ]],
            ['James Brooks', 'james@example.com', null, [
                ['Hetzner', 'software', 39.90, 19, 'approved', 'Monitoring server'],
                ['GitHub', 'software', 19.00, 8, 'approved', 'Copilot'],
                ['Trainline', 'travel', 64.90, 3, 'pending', 'Train to the team meetup'],
            ]],
        ];

        $users = collect($team)->map(fn (array $person) => $this->person([
            'name' => $person[0],
            'email' => $person[1],
            'role' => in_array($person[1], $admins) ? Role::Admin : Role::Employee,
            'title' => $person[2],
        ]));

        foreach ($team as $index => [$name, $email, $title, $expenses]) {
            $user = $users[$index];
            $reviewer = $users->first(fn (User $admin) => $admin->isAdmin() && $admin->isNot($user));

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
                    'approved' => $expense->approve($reviewer),
                    'rejected' => $expense->reject($reviewer),
                    default => null,
                };
            }
        }
    }

    /**
     * Create a verified user with the password "password".
     *
     * @param  array<string, mixed>  $attributes
     */
    protected function person(array $attributes): User
    {
        return User::forceCreate([
            ...$attributes,
            'password' => 'password',
            'email_verified_at' => now(),
        ]);
    }
}
