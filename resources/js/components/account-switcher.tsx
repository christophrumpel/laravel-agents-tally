import { router, usePage } from '@inertiajs/react';
import { ChevronsUpDown, Check } from 'lucide-react';
import { PersonAvatar } from '@/components/person-avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { switchUser } from '@/routes';
import type { Account } from '@/types';

/**
 * Demo helper: jump between the admin and the employee accounts.
 */
export function AccountSwitcher() {
    const { auth, accounts } = usePage<{ accounts: Account[] }>().props;
    const current = accounts.find((account) => account.id === auth.user.id);

    if (!current) {
        return null;
    }

    const admins = accounts.filter((account) => account.role === 'admin');
    const employees = accounts.filter((account) => account.role === 'employee');

    const renderItem = (account: Account) => (
        <DropdownMenuItem
            key={account.id}
            className="gap-2.5 py-2"
            onSelect={() => router.post(switchUser.url(account.id))}
        >
            <PersonAvatar id={account.id} name={account.name} className="size-6 text-[10px]" />
            <span className="flex-1 truncate">{account.name}</span>
            {account.id === current.id && <Check className="size-4" />}
        </DropdownMenuItem>
    );

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton size="lg" className="h-auto rounded-[14px] border border-white/6 bg-[#1f2026] p-3 hover:bg-[#25262c] data-[state=open]:bg-[#25262c]">
                            <PersonAvatar id={current.id} name={current.name} className="size-9" />
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">{current.name}</span>
                                <span className="truncate text-xs text-muted-foreground capitalize">
                                    {current.role}
                                </span>
                            </div>
                            <ChevronsUpDown className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-60" side="top" align="start">
                        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                            Admins
                        </DropdownMenuLabel>
                        {admins.map(renderItem)}
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                            Employees
                        </DropdownMenuLabel>
                        {employees.map(renderItem)}
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
