import type { ReactNode } from 'react';

const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
}).format(new Date());

export function PageHeader({
    title,
    actions,
}: {
    title: string;
    actions?: ReactNode;
}) {
    return (
        <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
                <span className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">
                    {today.replace(',', ' ·')}
                </span>
                <h1 className="font-display text-4xl leading-none font-semibold tracking-[-0.03em]">
                    {title}
                </h1>
            </div>
            {actions}
        </header>
    );
}

export function Panel({
    className = '',
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={`rounded-[22px] border bg-card ${className}`}>
            {children}
        </div>
    );
}
