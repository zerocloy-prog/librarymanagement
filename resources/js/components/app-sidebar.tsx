import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    BookOpenCheck,
    Clock3,
    FolderGit2,
    KeyRound,
    LayoutGrid,
    ShieldCheck,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'My library',
        href: '/library/member',
        icon: BookOpen,
    },
    {
        title: 'Librarian dashboard',
        href: '/library/librarian',
        icon: LayoutGrid,
    },
    {
        title: 'Borrowing platform',
        href: '/borrow/platform',
        icon: BookOpenCheck,
    },
    {
        title: 'Borrow books',
        href: '/borrow',
        icon: BookOpen,
    },
    {
        title: 'Borrowing history',
        href: '/borrow/history',
        icon: Clock3,
    },
    {
        title: 'Catalog',
        href: '/catalog',
        icon: BookOpen,
    },
    {
        title: 'Members',
        href: '/members',
        icon: Users,
    },
    {
        title: 'Loans',
        href: '/loans',
        icon: BookOpen,
    },
    {
        title: 'Reservations',
        href: '/reservations',
        icon: Clock3,
    },
    {
        title: 'User Management',
        href: '/users',
        icon: Users,
    },
    {
        title: 'Roles',
        href: '/roles',
        icon: ShieldCheck,
    },
    {
        title: 'Permissions',
        href: '/permissions',
        icon: KeyRound,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Reports',
        href: '/reports',
        icon: FolderGit2,
    },
    {
        title: 'Resources',
        href: '/resources',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const canManageRoles =
        auth.permissions.includes('manage roles') ||
        auth.user?.email === 'clarkzantua9@gmail.com';
    const canManagePermissions =
        auth.permissions.includes('manage permissions') ||
        auth.user?.email === 'clarkzantua9@gmail.com';
    const isSuperAdmin = auth.roles.some(
        (role) => role.toLowerCase().replace(/[-_\s]/g, '') === 'superadmin',
    );
    const isLibrarian = auth.roles.some(
        (role) => role.toLowerCase() === 'librarian',
    );
    const canBorrowBooks = auth.permissions.includes('borrow books');
    const canManageCatalog =
        auth.permissions.includes('manage library books') ||
        isLibrarian ||
        isSuperAdmin;
    const canManageCirculation =
        auth.permissions.includes('manage library circulation') ||
        isLibrarian ||
        isSuperAdmin;
    const canViewMemberDashboard = auth.permissions.includes(
        'view library member dashboard',
    );
    const canViewLibrarianDashboard =
        !isSuperAdmin &&
        auth.permissions.includes('view library librarian dashboard');
    const canViewBorrowing = canBorrowBooks;
    const items = mainNavItems.filter(
        (item) =>
            item.title === 'Dashboard' ||
            (item.title === 'My library' && canViewMemberDashboard) ||
            (item.title === 'Librarian dashboard' &&
                canViewLibrarianDashboard) ||
            ([
                'Borrowing platform',
                'Borrow books',
                'Borrowing history',
            ].includes(item.title) &&
                canViewBorrowing) ||
            (item.title === 'Catalog' && canManageCatalog) ||
            (item.title === 'Members' && canManageCirculation) ||
            (item.title === 'Loans' && canManageCirculation) ||
            (item.title === 'Reservations' && canManageCirculation) ||
            (item.title === 'User Management' && isSuperAdmin) ||
            (item.title === 'Roles' && canManageRoles) ||
            (item.title === 'Permissions' && canManagePermissions),
    );

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
