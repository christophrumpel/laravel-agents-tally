<?php

namespace Database\Factories;

use App\Enums\ExpenseCategory;
use App\Enums\ExpenseStatus;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Expense>
 */
class ExpenseFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'merchant' => fake()->company(),
            'category' => fake()->randomElement(ExpenseCategory::cases()),
            'amount' => fake()->numberBetween(500, 50000),
            'currency' => 'EUR',
            'spent_on' => fake()->dateTimeBetween('-30 days'),
            'note' => null,
            'status' => ExpenseStatus::Pending,
        ];
    }

    public function approved(): static
    {
        return $this->state(['status' => ExpenseStatus::Approved, 'reviewed_at' => now()]);
    }

    public function rejected(): static
    {
        return $this->state(['status' => ExpenseStatus::Rejected, 'reviewed_at' => now()]);
    }
}
