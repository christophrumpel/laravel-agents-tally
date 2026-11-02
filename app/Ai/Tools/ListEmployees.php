<?php

namespace App\Ai\Tools;

use App\Enums\ExpenseStatus;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;

class ListEmployees implements Tool
{
    public function description(): string
    {
        return 'List every employee with their job title and their approved and pending expense totals.';
    }

    public function handle(Request $request): string
    {
        return User::query()
            ->where('role', Role::Employee)
            ->withSum(['expenses as approved' => fn ($query) => $query->status(ExpenseStatus::Approved)], 'amount')
            ->withSum(['expenses as pending' => fn ($query) => $query->status(ExpenseStatus::Pending)], 'amount')
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => sprintf(
                '%s (%s) · approved %s · pending %s',
                $user->name,
                $user->title,
                ExpenseFormatter::money((int) $user->approved),
                ExpenseFormatter::money((int) $user->pending),
            ))
            ->implode("\n");
    }

    public function schema(JsonSchema $schema): array
    {
        return [];
    }
}
