<?php

namespace App\Http\Controllers;

use App\Enums\ExpenseStatus;
use App\Enums\Role;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    /**
     * The admin's review queue: every employee's expenses, filterable by status and employee.
     */
    public function index(Request $request): Response
    {
        $status = ExpenseStatus::tryFrom((string) $request->query('status')) ?? ExpenseStatus::Pending;
        $employeeId = $request->integer('employee') ?: null;

        $scoped = Expense::query()->when($employeeId, fn ($query) => $query->where('user_id', $employeeId));

        $totals = (clone $scoped)
            ->selectRaw('status, count(*) as count, sum(amount) as total')
            ->groupBy('status')
            ->get()
            ->keyBy(fn ($row) => $row->status->value);

        $expenses = (clone $scoped)
            ->with('user')
            ->status($status)
            ->latest('spent_on')
            ->latest('id')
            ->get()
            ->map->toListItem();

        return Inertia::render('expenses/index', [
            'expenses' => $expenses,
            'filters' => [
                'status' => $status->value,
                'employee' => $employeeId,
            ],
            'summary' => collect(ExpenseStatus::cases())->mapWithKeys(fn (ExpenseStatus $case) => [
                $case->value => [
                    'count' => (int) ($totals[$case->value]->count ?? 0),
                    'total' => (int) ($totals[$case->value]->total ?? 0),
                ],
            ]),
            'employees' => User::query()
                ->where('role', Role::Employee)
                ->orderBy('name')
                ->get(['id', 'name']),
            'split' => (clone $scoped)
                ->status(ExpenseStatus::Pending)
                ->selectRaw('user_id, sum(amount) as total')
                ->groupBy('user_id')
                ->with('user:id,name')
                ->get()
                ->map(fn (Expense $row) => [
                    'id' => $row->user_id,
                    'name' => $row->user->name,
                    'total' => (int) $row->total,
                ])
                ->sortByDesc('total')
                ->values(),
        ]);
    }

    public function approve(Request $request, Expense $expense): RedirectResponse
    {
        $expense->approve($request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Approved {$expense->merchant}"]);

        return back();
    }

    public function reject(Request $request, Expense $expense): RedirectResponse
    {
        $expense->reject($request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Rejected {$expense->merchant}"]);

        return back();
    }
}
