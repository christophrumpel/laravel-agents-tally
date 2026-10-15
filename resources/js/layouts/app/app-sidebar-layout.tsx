import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({ children }: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <div className="flex min-h-svh w-full bg-background">
                <div className="sticky top-0 hidden h-svh shrink-0 md:block">
                    <AppSidebar />
                </div>
                <main className="min-w-0 flex-1">{children}</main>
            </div>
        </AppShell>
    );
}
