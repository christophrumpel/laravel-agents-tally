<?php

namespace App\Ai\Tools;

use App\Enums\ExpenseStatus;
use App\Models\Expense;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;

class ListExpenses implements Tool
{
    public function description(): string
    {
        return 'List the team\'s expenses, newest first. Optionally filter by status and by employee name.';
    }

    public function handle(Request $request): string
    {
        $status = ExpenseStatus::tryFrom((string) $request->string('status'));
        $employee = trim((string) $request->string('employee'));

        $expenses = Expense::query()
            ->with('user')
            ->when($status, fn ($query) => $query->status($status))
            ->when($employee !== '', fn ($query) => $query->whereRelation('user', 'name', 'like', "%{$employee}%"))
            ->latest('spent_on')
            ->limit(25)
            ->get();

        if ($expenses->isEmpty()) {
            return 'No expenses found.';
        }

        return $expenses->map(ExpenseFormatter::line(...))->implode("\n");
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'status' => $schema->string()->enum(['pending', 'approved', 'rejected'])->description('Only return expenses with this status.'),
            'employee' => $schema->string()->description('Only return expenses from employees whose name contains this text.'),
        ];
    }
}
