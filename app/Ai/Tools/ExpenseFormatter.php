<?php

namespace App\Ai\Tools;

use App\Models\Expense;

final class ExpenseFormatter
{
    public static function line(Expense $expense): string
    {
        return sprintf(
            '#%d · %s · %s · %s · %s · %s%s',
            $expense->id,
            $expense->user?->name ?? 'Unknown',
            $expense->merchant,
            self::money($expense->amount),
            $expense->spent_on->toDateString(),
            $expense->status->value,
            $expense->note ? " · {$expense->note}" : '',
        );
    }

    public static function money(int $cents): string
    {
        return '€'.number_format($cents / 100, 2);
    }

    public static function summary(Expense $expense): string
    {
        return sprintf('%s · %s · %s', $expense->merchant, self::money($expense->amount), $expense->user?->name);
    }
}
