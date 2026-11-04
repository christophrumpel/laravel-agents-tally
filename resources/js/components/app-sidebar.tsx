import { Link, usePage } from '@inertiajs/react';
import { ReceiptText, Sparkles, Users, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AccountSwitcher } from '@/components/account-switcher';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { chat, home } from '@/routes';
import { index as expenses } from '@/routes/expenses';
import { index as myExpenses } from '@/routes/my-expenses';
import { index as team } from '@/routes/team';

type Item = { title: string; href: string; icon: LucideIcon; badge?: number | null };

export function AppSidebar() {
    const { auth, pendingCount } = usePage<{ pendingCount: number | null }>().props;
    const { isCurrentUrl } = useCurrentUrl();

    const items: Item[] =
        auth.user?.role === 'admin'
            ? [
                  { title: 'Review queue', href: expenses.url(), icon: ReceiptText, badge: pendingCount },
                  { title: 'Team', href: team.url(), icon: Users },
                  { title: 'My expenses', href: myExpenses.url(), icon: Wallet },
              ]
            : [{ title: 'My expenses', href: myExpenses.url(), icon: Wallet }];

    items.push({ title: 'Ask Tally', href: chat.url(), icon: Sparkles });

    return (
        <Sidebar collapsible="none" className="h-svh w-64 border-r border-sidebar-border">
            <SidebarHeader className="px-5 pt-7 pb-6">
                <Link href={home()} className="flex items-center gap-2.5 px-2">
                    <span className="inline-flex size-[34px] items-center justify-center rounded-[10px] bg-[#d4f36b] text-[#1b1c21]">
                        <ReceiptText className="size-[18px]" strokeWidth={2} />
                    </span>
                    <span className="font-display text-[22px] font-bold tracking-[-0.02em] text-foreground">tally</span>
                </Link>
            </SidebarHeader>

            <SidebarContent className="px-[18px]">
                <nav className="flex flex-col gap-1">
                    {items.map((item) => {
                        const active = isCurrentUrl(item.href);

                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                prefetch
                                className={cn(
                                    'flex items-center gap-3 rounded-xl px-3 py-[11px] font-medium transition-colors',
                                    active
                                        ? 'bg-white/6 text-foreground'
                                        : 'text-[#a3a4ad] hover:bg-white/5 hover:text-foreground',
                                )}
                            >
                                <item.icon className="size-[18px]" strokeWidth={1.75} />
                                {item.title}
                                {!!item.badge && (
                                    <span className="ml-auto rounded-full bg-[#d4f36b] px-2 py-0.5 font-mono text-xs text-[#1b1c21]">
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </SidebarContent>

            <SidebarFooter className="p-[18px]">
                <AccountSwitcher />
            </SidebarFooter>
        </Sidebar>
    );
}
