import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CalendarDays, CircleHelp, ClipboardList, Package, PawPrint, Stethoscope, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Auth } from '@/types/auth';
import { usePage } from '@inertiajs/react';

const workflows = [
    {
        title: 'Configurar los servicios',
        description: 'El administrador crea y mantiene las atenciones que se ofrecen. Los servicios disponibles se muestran al solicitar una cita.',
        steps: ['Abre Servicios en el menú lateral.', 'Completa nombre y duración; agrega precio y descripción si corresponde.', 'Presiona Agregar servicio. Para actualizar uno existente, edita sus datos y guarda los cambios.', 'Desmarca Disponible para reservas si quieres ocultarlo temporalmente.'],
        href: '/services',
        link: 'Ir a Servicios',
        icon: Stethoscope,
        adminOnly: true,
        staffOnly: true,
    },
    {
        title: 'Registrar pacientes y tutores',
        description: 'Cada mascota queda asociada a su tutor. El equipo clínico puede completar su información e historial.',
        steps: ['Entra a Pacientes y tutores.', 'Registra la mascota y los datos solicitados.', 'Abre la ficha para revisar datos clínicos, consultas y vacunas.'],
        href: '/pets',
        link: 'Ir a Pacientes y tutores',
        icon: PawPrint,
        adminOnly: false,
        staffOnly: false,
    },
    {
        title: 'Gestionar la agenda',
        description: 'Revisa las solicitudes y el estado de cada cita. El cliente puede consultar sus citas desde su cuenta.',
        steps: ['Abre Agenda y revisa las citas del día.', 'Actualiza el estado cuando la atención avance.', 'Registra la consulta o vacuna desde la ficha de la mascota, según corresponda.'],
        href: '/appointments',
        link: 'Ir a Agenda',
        icon: CalendarDays,
        adminOnly: false,
        staffOnly: false,
    },
    {
        title: 'Dar seguimiento a pacientes',
        description: 'Organiza recordatorios de citas y vacunas para contactar a los tutores y registrar su respuesta.',
        steps: ['Abre Seguimientos.', 'Revisa los pendientes y vencidos.', 'Contacta al tutor y actualiza el estado del seguimiento.'],
        href: '/follow-ups',
        link: 'Ir a Seguimientos',
        icon: ClipboardList,
        adminOnly: false,
        staffOnly: true,
    },
    {
        title: 'Consultar productos',
        description: 'Revisa los productos disponibles que ofrece la clínica.',
        steps: ['Abre Productos.', 'Consulta los artículos disponibles y su información.'],
        href: '/products',
        link: 'Ver productos',
        icon: Package,
        adminOnly: false,
        staffOnly: false,
    },
    {
        title: 'Registrar ventas',
        description: 'El personal puede emitir constancias internas de venta y registrar su estado de pago.',
        steps: ['Abre Facturación y elige boleta o factura interna.', 'Completa los datos del cliente; para factura se solicitan como obligatorios.', 'Agrega productos y cantidades, indica si está pagado o pendiente y selecciona el método de pago.', 'Registra el comprobante. Puedes imprimir la constancia o anularlo para devolver el stock.'],
        href: '/sales',
        link: 'Ir a Facturación',
        icon: Package,
        adminOnly: false,
        staffOnly: true,
    },
    {
        title: 'Administrar al personal',
        description: 'El administrador puede gestionar las cuentas y perfiles del equipo de la clínica.',
        steps: ['Abre Personal.', 'Registra o actualiza los datos del trabajador y su rol.', 'El acceso a cada módulo depende del rol asignado.'],
        href: '/team',
        link: 'Ir a Personal',
        icon: Users,
        adminOnly: true,
        staffOnly: true,
    },
];

export default function HelpIndex() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const isAdmin = auth.user.role === 'admin';
    const isStaff = auth.user.role === 'staff' || isAdmin;
    const visibleWorkflows = workflows.filter((workflow) => (!workflow.adminOnly || isAdmin) && (!workflow.staffOnly || isStaff));

    return <>
        <Head title="Cómo usar el sistema" />
        <div className="mx-auto max-w-6xl space-y-7 p-4 md:p-8">
            <header className="rounded-3xl bg-gradient-to-r from-teal-700 to-cyan-600 p-6 text-white shadow-sm md:p-8">
                <div className="flex items-start gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><CircleHelp className="size-6" /></div>
                    <div><p className="text-sm font-semibold uppercase tracking-wider text-teal-50">Peppa Pet’s · Guía rápida</p><h1 className="mt-1 text-3xl font-bold">Cómo usar el sistema</h1><p className="mt-2 max-w-2xl text-sm text-white/85">Encuentra los pasos principales para trabajar con pacientes, citas y servicios. Las opciones que ves dependen de tu tipo de cuenta.</p></div>
                </div>
            </header>

            <div className="grid gap-4 lg:grid-cols-2">
                {visibleWorkflows.map(({ title, description, steps, href, link, icon: Icon }) => <Card key={title} className="rounded-2xl">
                    <CardHeader>
                        <div className="flex items-start gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800"><Icon className="size-5" /></div><div><CardTitle>{title}</CardTitle><CardDescription className="mt-1">{description}</CardDescription></div></div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ol className="list-inside list-decimal space-y-2 text-sm text-muted-foreground">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
                        <Link href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:underline">{link}<ArrowRight className="size-4" /></Link>
                    </CardContent>
                </Card>)}
            </div>
        </div>
    </>;
}
