<?php

namespace App\Http\Controllers;

use App\Enums\ExpenseCategory;
use App\Enums\ExpenseStatus;
use App\Http\Requests\StoreExpenseRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MyExpenseController extends Controller
{
    public function index(Request $request): Response
    {
        $expenses = $request->user()->expenses()
            ->latest('spent_on')
            ->latest('id')
            ->get();

        return Inertia::render('my-expenses/index', [
            'expenses' => $expenses->map->toListItem(),
            'summary' => collect(ExpenseStatus::cases())->mapWithKeys(fn (ExpenseStatus $status) => [
                $status->value => (int) $expenses->where('status', $status)->sum('amount'),
            ]),
            'categories' => ExpenseCategory::options(),
        ]);
    }

    public function store(StoreExpenseRequest $request): RedirectResponse
    {
        $request->user()->expenses()->create([
            ...$request->safe()->except('amount'),
            'amount' => (int) round($request->float('amount') * 100),
            'status' => ExpenseStatus::Pending,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Expense submitted for review']);

        return back();
    }
}
