<?php

namespace App\Support;

use App\Enums\ExpenseStatus;
use App\Enums\Role;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Support\Str;

/**
 * Example prompts for the Ask Tally chat, built from the live data so every
 * suggestion points at something that can actually be done right now.
 */
class ChatSuggestions
{
    /**
     * @return list<string>
     */
    public static function for(User $user): array
    {
        return $user->isAdmin() ? static::admin() : static::employee($user);
    }

    /**
     * @return list<string>
     */
    protected static function admin(): array
    {
        $pending = Expense::with('user')
            ->status(ExpenseStatus::Pending)
            ->latest('id')
            ->get();

        $toApprove = $pending->first();
        $toReject = $pending->first(fn (Expense $expense) => $toApprove && $expense->user_id !== $toApprove->user_id)
            ?? $pending->skip(1)->first();

        $busiest = $pending->countBy('user_id')->sortDesc()->keys()->first();
        $person = $busiest
            ? $pending->firstWhere('user_id', $busiest)->user
            : User::where('role', Role::Employee)->latest('id')->first();

        return array_values(array_filter([
            $pending->isNotEmpty() ? 'What\'s waiting for my review?' : 'What did I approve this month?',
            'Who spent the most this month?',
            $toApprove ? 'Approve '.static::owner($toApprove).' '.static::label($toApprove) : null,
            $person ? 'Show everything '.static::firstName($person).' submitted' : null,
            $toReject ? 'Reject '.static::owner($toReject).' '.$toReject->merchant.' expense' : null,
        ]));
    }

    /**
     * @return list<string>
     */
    protected static function employee(User $user): array
    {
        $latest = $user->expenses()->latest('id')->first();

        return array_values(array_filter([
            $user->expenses()->status(ExpenseStatus::Pending)->exists() ? 'What\'s still pending?' : 'What got approved lately?',
            'Add a €24.50 Uber ride from today',
            $latest ? 'Where is my '.$latest->merchant.' expense at?' : null,
            'How much did I get approved?',
        ]));
    }

    protected static function owner(Expense $expense): string
    {
        $name = static::firstName($expense->user);

        return Str::endsWith($name, 's') ? "{$name}'" : "{$name}'s";
    }

    protected static function firstName(User $user): string
    {
        return Str::before($user->name, ' ');
    }

    /**
     * A short, natural name for the expense: "monitor arm" from the note when
     * it reads like an item, otherwise "Amazon expense".
     */
    protected static function label(Expense $expense): string
    {
        $note = trim((string) $expense->note);

        if ($note !== '' && str_word_count($note) <= 2 && preg_match('/^\p{Lu}\p{Ll}[\p{L}\s-]*$/u', $note)) {
            return Str::lcfirst($note);
        }

        return $expense->merchant.' expense';
    }
}
