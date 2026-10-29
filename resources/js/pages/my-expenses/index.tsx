import { Head } from '@inertiajs/react';
import { Receipt } from 'lucide-react';
import { CategoryIcon } from '@/components/category-icon';
import { NewExpenseDialog } from '@/components/new-expense-dialog';
import { PageHeader, Panel } from '@/components/page-header';
import { ReceiptLink } from '@/components/receipt-link';
import { StatusBadge } from '@/components/status-badge';
import { formatDate, formatMoney } from '@/lib/format';
import { categoryTint } from '@/lib/palette';
import { index } from '@/routes/my-expenses';
import type { Expense, ExpenseStatus } from '@/types';

type Props = {
    expenses: Expense[];
    summary: Record<ExpenseStatus, number>;
    categories: { value: string; label: string }[];
};

export default function MyExpenses({ expenses, summary, categories }: Props) {
    const pending = expenses.filter((expense) => expense.status === 'pending');
    const waiting = pending.length;
    const byCategory = Object.entries(
        pending.reduce<Record<string, number>>((totals, expense) => {
            totals[expense.category] = (totals[expense.category] ?? 0) + expense.amount;

            return totals;
        }, {}),
    ).sort((a, b) => b[1] - a[1]) as [Expense['category'], number][];
    const pendingTotal = Math.max(summary.pending, 1);

    return (
        <>
            <Head title="My expenses" />

            <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-7 px-6 py-10 lg:px-12">
                <PageHeader title="My expenses" actions={<NewExpenseDialog categories={categories} />} />

                <section className="grid gap-4 lg:grid-cols-3">
                    <Panel className="flex flex-col gap-6 p-7 lg:col-span-2">
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-muted-foreground">Awaiting approval</span>
                            <span className="inline-flex items-center gap-2 text-sm text-[#f5b748]">
                                <span className="size-2 rounded-full bg-[#f5b748]" />
                                {waiting} pending
                            </span>
                        </div>
                        <div className="font-display text-6xl leading-none font-semibold tracking-[-0.04em] tabular-nums">
                            {formatMoney(summary.pending)}
                        </div>
                        <div className="flex h-2.5 gap-[3px] overflow-hidden rounded-full bg-muted">
                            {byCategory.map(([category, total]) => (
                                <span
                                    key={category}
                                    className="rounded-full"
                                    style={{ flex: `${total / pendingTotal} 1 0`, backgroundColor: categoryTint[category].fg }}
                                />
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-x-5 gap-y-2">
                            {byCategory.map(([category, total]) => (
                                <span key={category} className="inline-flex items-center gap-2 text-sm text-[#c4c5cc] capitalize">
                                    <span className="size-2 rounded-full" style={{ backgroundColor: categoryTint[category].fg }} />
                                    {category}
                                    <span className="font-mono text-muted-foreground">{formatMoney(total)}</span>
                                </span>
                            ))}
                        </div>
                    </Panel>

                    <div className="flex flex-col gap-4">
                        <Panel className="flex flex-1 flex-col justify-between gap-3 p-6">
                            <span className="text-muted-foreground">Approved</span>
                            <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#d4f36b] tabular-nums">
                                {formatMoney(summary.approved)}
                            </span>
                        </Panel>
                        <Panel className="flex flex-1 flex-col justify-between gap-3 p-6">
                            <span className="text-muted-foreground">Rejected</span>
                            <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#ff8a7a] tabular-nums">
                                {formatMoney(summary.rejected)}
                            </span>
                        </Panel>
                    </div>
                </section>

                <Panel className="overflow-hidden">
                    {expenses.length === 0 ? (
                        <div className="flex flex-col items-center gap-3.5 px-6 py-[72px]">
                            <span className="inline-flex size-[52px] items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <Receipt className="size-6" />
                            </span>
                            <span className="font-display text-[22px] font-semibold">No expenses yet</span>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            {expenses.map((expense) => (
                                <div
                                    key={expense.id}
                                    className="grid min-w-[620px] grid-cols-[44px_minmax(200px,1fr)_70px_110px_104px] items-center gap-[18px] border-t border-white/5 px-[22px] py-4 transition-colors first:border-t-0 hover:bg-white/[0.025]"
                                >
                                    <CategoryIcon category={expense.category} />
                                    <div className="flex min-w-0 flex-col gap-0.5">
                                        <span className="flex min-w-0 items-center gap-1.5">
                                            <span className="truncate text-[15px] font-medium">{expense.merchant}</span>
                                            <ReceiptLink href={expense.receipt_url} />
                                        </span>
                                        <span className="truncate text-[13px] text-muted-foreground">
                                            {expense.note ?? <span className="capitalize">{expense.category}</span>}
                                        </span>
                                    </div>
                                    <span className="font-mono text-[13px] text-muted-foreground">{formatDate(expense.spent_on)}</span>
                                    <span className="text-right font-mono text-base font-medium tabular-nums">
                                        {formatMoney(expense.amount, expense.currency)}
                                    </span>
                                    <div className="flex justify-end">
                                        <StatusBadge status={expense.status} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Panel>
            </div>
        </>
    );
}

MyExpenses.layout = {
    breadcrumbs: [{ title: 'My expenses', href: index() }],
};
