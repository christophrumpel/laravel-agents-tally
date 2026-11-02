<?php

namespace App\Ai\Tools;

use App\Enums\ExpenseStatus;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Approvals\Approval;
use Laravel\Ai\Concerns\InteractsWithApprovals;
use Laravel\Ai\Contracts\Approvable;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;

class ApproveExpense implements Approvable, Tool
{
    use InteractsWithApprovals;

    public function __construct(protected User $reviewer) {}

    public function description(): string
    {
        return 'Approve one pending expense by its id. Call it directly, without asking for confirmation in text first: the app shows the admin a confirmation card before it runs.';
    }

    public function handle(Request $request): string
    {
        $expense = Expense::with('user')->find($request->integer('expense_id'));

        if (! $expense) {
            return 'That expense does not exist.';
        }

        if ($expense->status !== ExpenseStatus::Pending) {
            return "Expense #{$expense->id} is already {$expense->status->value}.";
        }

        if ($this->reviewer->cannot('review', $expense)) {
            return 'Nobody reviews their own expense: another admin has to.';
        }

        $expense->approve($this->reviewer);

        return 'Approved: '.ExpenseFormatter::summary($expense);
    }

    /**
     * Ask the admin to confirm, showing what is about to be approved.
     */
    protected function needsApproval(Request $request): Approval|bool
    {
        $expense = Expense::with('user')->find($request->integer('expense_id'));

        return Approval::required($expense ? ExpenseFormatter::summary($expense) : null);
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'expense_id' => $schema->integer()->description('The id of the expense to approve.')->required(),
        ];
    }
}
