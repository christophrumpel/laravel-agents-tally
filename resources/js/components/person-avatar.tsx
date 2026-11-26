import { personColor } from '@/lib/palette';
import { cn } from '@/lib/utils';

export function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export function PersonAvatar({
    id,
    name,
    className,
}: {
    id: number;
    name: string;
    className?: string;
}) {
    const color = personColor(id);

    return (
        <span
            className={cn(
                'inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                className,
            )}
            style={{ color: color.fg, backgroundColor: color.bg }}
        >
            {initials(name)}
        </span>
    );
}
