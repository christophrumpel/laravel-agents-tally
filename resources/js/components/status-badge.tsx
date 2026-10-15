import { cn } from '@/lib/utils';
import type { ExpenseStatus } from '@/types';

const styles: Record<ExpenseStatus, string> = {
    pending: 'bg-[#f5b748]/12 text-[#f5b748]',
    approved: 'bg-[#d4f36b]/12 text-[#d4f36b]',
    rejected: 'bg-[#ff8a7a]/12 text-[#ff8a7a]',
};

export function StatusBadge({ status }: { status: ExpenseStatus }) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium capitalize',
                styles[status],
            )}
        >
            {status}
        </span>
    );
}
