import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { PersonAvatar } from '@/components/person-avatar';
import { formatMoney } from '@/lib/format';
import { index as expensesIndex } from '@/routes/expenses';
import { index } from '@/routes/team';

type Employee = {
    id: number;
    name: string;
    email: string;
    title: string | null;
    approved_total: number;
    pending_total: number;
    pending_count: number;
};

export default function Team({ employees }: { employees: Employee[] }) {
    return (
        <>
            <Head title="Team" />

            <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-7 px-6 py-10 lg:px-12">
                <PageHeader title="Team" />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {employees.map((employee) => (
                        <Link
                            key={employee.id}
                            href={expensesIndex.url({
                                query: {
                                    status: employee.pending_count > 0 ? 'pending' : 'approved',
                                    employee: employee.id,
                                },
                            })}
                            className="group relative flex flex-col gap-7 rounded-[22px] border bg-card p-6 transition-colors hover:border-white/15"
                        >
                            <ArrowUpRight className="absolute top-6 right-6 size-5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />

                            <div className="flex items-center gap-3.5">
                                <PersonAvatar id={employee.id} name={employee.name} className="size-12 text-sm" />
                                <div className="min-w-0">
                                    <div className="truncate font-display text-lg font-semibold tracking-[-0.01em]">{employee.name}</div>
                                    <div className="truncate text-sm text-muted-foreground">{employee.title}</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-sm text-muted-foreground">Approved</span>
                                    <span className="font-display text-2xl font-semibold tracking-[-0.03em] text-[#d4f36b] tabular-nums">
                                        {formatMoney(employee.approved_total)}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <span className="flex items-center gap-2 text-sm text-muted-foreground">
                                        Pending
                                        {employee.pending_count > 0 && (
                                            <span className="rounded-full bg-[#f5b748]/12 px-1.5 font-mono text-[11px] text-[#f5b748]">
                                                {employee.pending_count}
                                            </span>
                                        )}
                                    </span>
                                    <span className="font-display text-2xl font-semibold tracking-[-0.03em] tabular-nums">
                                        {formatMoney(employee.pending_total)}
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </>
    );
}

Team.layout = {
    breadcrumbs: [{ title: 'Team', href: index() }],
};
