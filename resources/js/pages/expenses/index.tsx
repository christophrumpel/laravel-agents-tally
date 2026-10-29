import { Head, Link, router } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { CategoryIcon } from '@/components/category-icon';
import { PageHeader, Panel } from '@/components/page-header';
import { ReceiptLink } from '@/components/receipt-link';
import { PersonAvatar } from '@/components/person-avatar';
import { StatusBadge } from '@/components/status-badge';
import { formatDate, formatMoney } from '@/lib/format';
import { personColor } from '@/lib/palette';
import { cn } from '@/lib/utils';
import { approve, index, reject } from '@/routes/expenses';
import type { Expense, ExpenseStatus } from '@/types';

type Props = {
    expenses: Expense[];
    filters: { status: ExpenseStatus; employee: number | null };
    summary: Record<ExpenseStatus, { count: number; total: number }>;
    employees: { id: number; name: string }[];
    split: { id: number; name: string; total: number }[];
};

const tabs: { status: ExpenseStatus; label: string }[] = [
    { status: 'pending', label: 'Pending' },
    { status: 'approved', label: 'Approved' },
    { status: 'rejected', label: 'Rejected' },
];

export default function Expenses({ expenses, filters, summary, employees, split }: Props) {
    const href = (overrides: Partial<Props['filters']>) => {
        const next = { ...filters, ...overrides };

        return index.url({
            query: { status: next.status, ...(next.employee ? { employee: next.employee } : {}) },
        });
    };

    const review = (expense: Expense, action: 'approve' | 'reject') => {
        const route = action === 'approve' ? approve(expense.id) : reject(expense.id);

        router.post(route.url, {}, { preserveScroll: true });
    };

    const pendingTotal = Math.max(summary.pending.total, 1);

    return (
        <>
            <Head title="Review queue" />

            <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-7 px-6 py-10 lg:px-12">
                <PageHeader
                    title="Review queue"
                    actions={
                        <div className="flex gap-1 rounded-[14px] border bg-card p-1">
                            {tabs.map((tab) => (
                                <Link
                                    key={tab.status}
                                    href={href({ status: tab.status })}
                                    preserveScroll
                                    preserveState
                                    className={cn(
                                        'inline-flex min-h-10 items-center gap-2 rounded-[10px] px-4 font-medium transition-colors',
                                        filters.status === tab.status
                                            ? 'bg-foreground text-background'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    {tab.label}
                                    <span className="font-mono text-xs opacity-70">{summary[tab.status].count}</span>
                                </Link>
                            ))}
                        </div>
                    }
                />

                <section className="grid gap-4 lg:grid-cols-3">
                    <Panel className="flex flex-col gap-6 p-7 lg:col-span-2">
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-muted-foreground">Waiting for review</span>
                            <span className="inline-flex items-center gap-2 text-sm text-[#f5b748]">
                                <span className="size-2 rounded-full bg-[#f5b748]" />
                                {summary.pending.count} pending
                            </span>
                        </div>

                        <div className="font-display text-6xl leading-none font-semibold tracking-[-0.04em] tabular-nums">
                            {formatMoney(summary.pending.total)}
                        </div>

                        <div className="flex h-2.5 gap-[3px] overflow-hidden rounded-full bg-muted">
                            {split.map((person) => (
                                <span
                                    key={person.id}
                                    className="rounded-full transition-all duration-500"
                                    style={{
                                        flex: `${person.total / pendingTotal} 1 0`,
                                        backgroundColor: personColor(person.id).fg,
                                    }}
                                />
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-x-5 gap-y-2">
                            {split.map((person) => (
                                <span key={person.id} className="inline-flex items-center gap-2 text-sm text-[#c4c5cc]">
                                    <span className="size-2 rounded-full" style={{ backgroundColor: personColor(person.id).fg }} />
                                    {person.name.split(' ')[0]}
                                    <span className="font-mono text-muted-foreground">{formatMoney(person.total)}</span>
                                </span>
                            ))}
                        </div>
                    </Panel>

                    <div className="flex flex-col gap-4">
                        <Panel className="flex flex-1 flex-col justify-between gap-3 p-6">
                            <span className="text-muted-foreground">Approved</span>
                            <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#d4f36b] tabular-nums">
                                {formatMoney(summary.approved.total)}
                            </span>
                        </Panel>
                        <Panel className="flex flex-1 flex-col justify-between gap-3 p-6">
                            <span className="text-muted-foreground">Rejected</span>
                            <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#ff8a7a] tabular-nums">
                                {formatMoney(summary.rejected.total)}
                            </span>
                        </Panel>
                    </div>
                </section>

                <div className="flex flex-wrap gap-2">
                    <PersonChip href={href({ employee: null })} active={!filters.employee}>
                        <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#34353d] text-xs">★</span>
                        Everyone
                    </PersonChip>
                    {employees.map((employee) => (
                        <PersonChip
                            key={employee.id}
                            href={href({ employee: employee.id })}
                            active={filters.employee === employee.id}
                        >
                            <PersonAvatar id={employee.id} name={employee.name} />
                            {employee.name.split(' ')[0]}
                        </PersonChip>
                    ))}
                </div>

                <Panel className="overflow-hidden">
                    {expenses.length === 0 ? (
                        <div className="flex flex-col items-center gap-3.5 px-6 py-[72px]">
                            <span className="inline-flex size-[52px] items-center justify-center rounded-full bg-[#d4f36b]/12 text-[#d4f36b]">
                                <Check className="size-6" />
                            </span>
                            <span className="font-display text-[22px] font-semibold">
                                {filters.status === 'pending' ? 'All caught up' : `Nothing ${filters.status} yet`}
                            </span>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            {expenses.map((expense) => (
                                <div
                                    key={expense.id}
                                    className="grid min-w-[760px] grid-cols-[44px_minmax(180px,1.5fr)_minmax(150px,1fr)_70px_110px_104px] items-center gap-[18px] border-t border-white/5 px-[22px] py-4 transition-colors first:border-t-0 hover:bg-white/[0.025]"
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

                                    {expense.user && (
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <PersonAvatar id={expense.user.id} name={expense.user.name} className="size-7 text-[10px]" />
                                            <span className="truncate text-[#c4c5cc]">{expense.user.name}</span>
                                        </div>
                                    )}

                                    <span className="font-mono text-[13px] text-muted-foreground">{formatDate(expense.spent_on)}</span>

                                    <span className="text-right font-mono text-base font-medium tabular-nums">
                                        {formatMoney(expense.amount, expense.currency)}
                                    </span>

                                    <div className="flex justify-end gap-2">
                                        {expense.status === 'pending' && expense.reviewable ? (
                                            <>
                                                <button
                                                    type="button"
                                                    aria-label="Reject"
                                                    onClick={() => review(expense, 'reject')}
                                                    className="inline-flex size-11 items-center justify-center rounded-full border border-white/12 text-[#ff8a7a] transition hover:bg-[#ff8a7a]/10"
                                                >
                                                    <X className="size-[18px]" strokeWidth={2} />
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label="Approve"
                                                    onClick={() => review(expense, 'approve')}
                                                    className="inline-flex size-11 items-center justify-center rounded-full bg-[#d4f36b] text-[#1b1c21] transition hover:brightness-110"
                                                >
                                                    <Check className="size-[18px]" strokeWidth={2.25} />
                                                </button>
                                            </>
                                        ) : expense.status === 'pending' ? (
                                            <span className="text-right text-[13px] text-muted-foreground">Another admin reviews this</span>
                                        ) : (
                                            <StatusBadge status={expense.status} />
                                        )}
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

function PersonChip({
    href,
    active,
    children,
}: {
    href: string;
    active: boolean;
    children: React.ReactNode;
}) {
    return (
        <Link
            href={href}
            preserveScroll
            preserveState
            className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full border py-1.5 pr-4 pl-1.5 font-medium transition-colors',
                active
                    ? 'border-[#d4f36b] bg-[#d4f36b]/10 text-foreground'
                    : 'border-white/9 bg-card text-[#c4c5cc] hover:border-white/20',
            )}
        >
            {children}
        </Link>
    );
}

Expenses.layout = {
    breadcrumbs: [{ title: 'Review queue', href: index() }],
};
