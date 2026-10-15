import {
    BedDouble,
    Laptop,
    Plane,
    Receipt,
    Sparkles,
    UtensilsCrossed,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { categoryTint } from '@/lib/palette';
import { cn } from '@/lib/utils';
import type { ExpenseCategory } from '@/types';

const icons: Record<ExpenseCategory, LucideIcon> = {
    travel: Plane,
    lodging: BedDouble,
    meals: UtensilsCrossed,
    software: Sparkles,
    equipment: Laptop,
    other: Receipt,
};

export function CategoryIcon({
    category,
    className,
}: {
    category: ExpenseCategory;
    className?: string;
}) {
    const Icon = icons[category];
    const tint = categoryTint[category];

    return (
        <span
            className={cn(
                'inline-flex size-11 shrink-0 items-center justify-center rounded-[14px]',
                className,
            )}
            style={{ color: tint.fg, backgroundColor: tint.bg }}
        >
            <Icon className="size-5" strokeWidth={1.75} />
        </span>
    );
}
