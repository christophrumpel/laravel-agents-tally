<?php

namespace App\Ai\Tools;

use App\Enums\ExpenseCategory;
use App\Enums\ExpenseStatus;
use App\Models\User;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;

class SubmitExpense implements Tool
{
    public function __construct(protected User $user) {}

    public function description(): string
    {
        return 'Submit a new expense for the current employee. It is sent to the admin for approval.';
    }

    public function handle(Request $request): string
    {
        $data = $request->validate([
            'merchant' => ['required', 'string', 'max:120'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:100000'],
            'category' => ['required', 'in:'.implode(',', array_column(ExpenseCategory::cases(), 'value'))],
            'spent_on' => ['required', 'date', 'before_or_equal:today'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        $expense = $this->user->expenses()->create([
            ...$data,
            'amount' => (int) round($data['amount'] * 100),
            'currency' => 'EUR',
            'status' => ExpenseStatus::Pending,
        ]);

        return 'Submitted for approval: '.ExpenseFormatter::line($expense->load('user'));
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'merchant' => $schema->string()->description('Who was paid, e.g. "Lufthansa".')->required(),
            'amount' => $schema->number()->description('The amount in euros, e.g. 89.90.')->required(),
            'category' => $schema->string()->enum(array_column(ExpenseCategory::cases(), 'value'))->required(),
            'spent_on' => $schema->string()->description('The date it was spent, as YYYY-MM-DD.')->required(),
            'note' => $schema->string()->description('A short note on what it was for.'),
        ];
    }
}
