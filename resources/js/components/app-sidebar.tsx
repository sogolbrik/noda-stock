import { Link } from '@inertiajs/react';
import {
    ArrowDownToLine,
    ArrowUpFromLine,
    FileText,
    History,
    LayoutGrid,
    Package,
    Tags,
    Truck,
    Users,
} from 'lucide-react';

import AppLogo from '@/components/app-logo';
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
import { useRole, type Role } from '@/hooks/use-role';
import type { NavItem } from '@/types';

const semua: Role[] = ['superadmin', 'admin', 'staff'];
const pengelola: Role[] = ['superadmin', 'admin'];

const menu: { nama: string; items: (NavItem & { roles: Role[] })[] }[] = [
    {
        nama: 'Menu',
        items: [{ title: 'Dashboard', href: '/dashboard', icon: LayoutGrid, roles: semua }],
    },
    {
        nama: 'Master',
        items: [
            { title: 'Kategori', href: '/kategori', icon: Tags, roles: pengelola },
            { title: 'Produk', href: '/produk', icon: Package, roles: semua },
            { title: 'Supplier', href: '/supplier', icon: Truck, roles: semua },
            { title: 'Pengguna', href: '/pengguna', icon: Users, roles: pengelola },
        ],
    },
    {
        nama: 'Transaksi',
        items: [
            { title: 'Stok Masuk', href: '/stok-masuk', icon: ArrowDownToLine, roles: semua },
            { title: 'Stok Keluar', href: '/stok-keluar', icon: ArrowUpFromLine, roles: semua },
            { title: 'Riwayat Stok', href: '/riwayat-stok', icon: History, roles: semua },
        ],
    },
    {
        nama: 'Laporan',
        items: [
            { title: 'Laporan Persediaan', href: '/laporan-persediaan', icon: FileText, roles: semua },
        ],
    },
];

export function AppSidebar() {
    const { role } = useRole();

    // Sembunyikan menu sesuai role, lalu buang grup yang kosong.
    const groups = menu
        .map((grup) => ({
            title: grup.nama,
            label: grup.nama,
            items: grup.items.filter((item) => item.roles.includes(role)),
        }))
        .filter((grup) => grup.items.length > 0);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain groups={groups} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}