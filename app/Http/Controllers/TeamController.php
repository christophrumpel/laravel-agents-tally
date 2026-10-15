<?php

namespace App\Http\Controllers;

use App\Enums\ExpenseStatus;
use App\Enums\Role;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    public function index(): Response
    {
        $employees = User::query()
            ->where('role', Role::Employee)
            ->withSum(['expenses as approved_total' => fn ($query) => $query->where('status', ExpenseStatus::Approved)], 'amount')
            ->withSum(['expenses as pending_total' => fn ($query) => $query->where('status', ExpenseStatus::Pending)], 'amount')
            ->withCount(['expenses as pending_count' => fn ($query) => $query->where('status', ExpenseStatus::Pending)])
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'title' => $user->title,
                'approved_total' => (int) $user->approved_total,
                'pending_total' => (int) $user->pending_total,
                'pending_count' => (int) $user->pending_count,
            ]);

        return Inertia::render('team/index', [
            'employees' => $employees,
        ]);
    }
}
