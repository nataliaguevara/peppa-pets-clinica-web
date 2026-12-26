import { Link, usePage } from '@inertiajs/react';
import { BarChart3, CalendarClock, CalendarDays, CircleHelp, LayoutGrid, PawPrint, ShoppingBag, ShoppingCart, Store, Users, Stethoscope } from 'lucide-react';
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
import type { Auth } from '@/types/auth';

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const isStaff = auth.user.role === 'admin' || auth.user.role === 'staff';
    const isAdmin = auth.user.role === 'admin';
    const mainNavItems: NavItem[] = [
        { title: isStaff ? 'Panel' : 'Inicio', href: dashboard(), icon: LayoutGrid },
        { title: isStaff ? 'Pacientes y tutores' : 'Mis mascotas', href: '/pets', icon: PawPrint },
        { title: isStaff ? 'Agenda' : 'Mis citas', href: '/appointments', icon: CalendarDays },
        ...(isStaff ? [{ title: 'Seguimientos', href: '/follow-ups', icon: CalendarClock }] : []),
        ...(isStaff ? [{ title: 'Facturación', href: '/sales', icon: ShoppingCart }] : []),
        ...(isStaff ? [{ title: 'Inventario', href: '/products', icon: ShoppingBag }] : [{ title: 'Productos', href: '/products', icon: ShoppingBag }]),
        { title: 'La clínica', href: '/clinic', icon: Store },
        { title: 'Cómo usar el sistema', href: '/help', icon: CircleHelp },
        ...(isAdmin ? [{ title: 'Reportes', href: '/reports', icon: BarChart3 }] : []),
        ...(isAdmin ? [{ title: 'Personal', href: '/team', icon: Users }] : []),
        ...(isAdmin ? [{ title: 'Servicios', href: '/services', icon: Stethoscope }] : []),
    ];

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
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
