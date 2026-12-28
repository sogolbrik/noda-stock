import { Link } from '@inertiajs/react';
import { 
    LayoutDashboard, Users, Tags, Package, Truck, PackagePlus, PackageMinus, History, ChartNoAxesCombined, Building2, UserCog, MessageCircleQuestion,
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

const footerNavItems: NavItem[] = [
    {
        title: 'Konsultasi',
        href: 'https://kivora.web.id',
        icon: MessageCircleQuestion,
    }
];

export function AppSidebar() {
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

                <NavMain
                    groups={[
                        {
                            items: [
                                { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
                            ],
                        },
                        {
                            title: 'MASTER DATA',
                            items: [
                                { title: 'Manajemen Pengguna', href: '/pengguna', icon: Users },
                                { title: 'Kategori', href: '/kategori', icon: Tags },
                                { title: 'Produk', href: '/produk', icon: Package },
                                { title: 'Supplier', href: '/supplier', icon: Truck },
                            ],
                        },
                        {
                            title: 'TRANSAKSI',
                            items: [
                                { title: 'Stok Masuk', href: '/stok-masuk', icon: PackagePlus },
                                { title: 'Stok Keluar', href: '/stok-keluar', icon: PackageMinus },
                                { title: 'Riwayat Stok', href: '/riwayat-stok', icon: History },
                            ],
                        },
                        {
                            title: 'LAPORAN',
                            items: [
                                { title: 'Laporan Persediaan', href: '/laporan-persediaan', icon: ChartNoAxesCombined },
                            ],
                        },
                    ]}
                />

            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
