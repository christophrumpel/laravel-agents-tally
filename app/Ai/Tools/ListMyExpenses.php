<?php

namespace App\Ai\Tools;

use App\Enums\ExpenseStatus;
use App\Models\User;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;

class ListMyExpenses implements Tool
{
    public function __construct(protected User $user) {}

    public function description(): string
    {
        return 'List the current employee\'s own expenses, newest first. Optionally filter by status.';
    }

    public function handle(Request $request): string
    {
        $status = ExpenseStatus::tryFrom((string) $request->string('status'));

        $expenses = $this->user->expenses()
            ->with('user')
            ->when($status, fn ($query) => $query->status($status))
            ->latest('spent_on')
            ->limit(25)
            ->get();

        return $expenses->isEmpty()
            ? 'No expenses found.'
            : $expenses->map(ExpenseFormatter::line(...))->implode("\n");
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'status' => $schema->string()->enum(['pending', 'approved', 'rejected'])->description('Only return expenses with this status.'),
        ];
    }
}
