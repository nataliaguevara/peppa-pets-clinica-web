import { Head, Link, usePage } from '@inertiajs/react';
import { CalendarDays, ClipboardList, PawPrint, Plus, Stethoscope } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Auth } from '@/types/auth';

type AppointmentSummary = {
    id: number;
    starts_at: string;
    status: string;
    pet: { name: string; species: string };
    service: { name: string };
    client: { name: string };
};

type Props = {
    auth: Auth;
    summary: { pets: number | null; appointments: number; pending: number | null };
    appointments: AppointmentSummary[];
};

const dateLabel = (value: string) => new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima',
}).format(new Date(value));

export default function Dashboard({ summary, appointments }: Props) {
    const { auth } = usePage<Props>().props;
    const isStaff = auth.user.role === 'admin' || auth.user.role === 'staff';

    return (
        <>
            <Head title="Inicio" />
            <div className="space-y-8 p-4 md:p-8">
                <header className="rounded-3xl bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-500 p-7 text-white shadow-sm md:p-10">
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-100">Peppa Pet’s · Clínica veterinaria</p>
                    <h1 className="mt-3 text-3xl font-bold md:text-4xl">Hola, {auth.user.name.split(' ')[0]} 🐾</h1>
                    <p className="mt-2 max-w-2xl text-teal-50">{isStaff ? 'Organiza la atención de hoy y revisa las solicitudes de tus pacientes.' : 'Cuida a quienes te hacen feliz. Registra a tus mascotas y agenda su próxima visita.'}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link href="/appointments" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 shadow-sm hover:bg-teal-50"><CalendarDays className="size-4" /> Ver citas</Link>
                        {!isStaff && <Link href="/pets" className="inline-flex items-center gap-2 rounded-xl bg-teal-900/30 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-teal-900/45"><Plus className="size-4" /> Registrar mascota</Link>}
                    </div>
                </header>

                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {!isStaff && <StatCard icon={<PawPrint />} label="Mis mascotas" value={summary.pets ?? 0} href="/pets" />}
                    <StatCard icon={<CalendarDays />} label={isStaff ? 'Citas de hoy' : 'Próximas citas'} value={summary.appointments} href="/appointments" />
                    {isStaff && <StatCard icon={<ClipboardList />} label="Pendientes de confirmar" value={summary.pending ?? 0} href="/appointments" />}
                    <div className="rounded-2xl border bg-card p-5 shadow-sm"><div className="flex size-10 items-center justify-center rounded-xl bg-pink-100 text-pink-700"><Stethoscope className="size-5" /></div><p className="mt-4 text-sm text-muted-foreground">Atención clínica</p><p className="mt-1 text-lg font-semibold">Lun–sáb · 9 a. m.–8 p. m.</p><p className="text-sm text-muted-foreground">Dom · 9 a. m.–3 p. m.</p></div>
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6">
                    <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Próximas atenciones</h2><p className="text-sm text-muted-foreground">Las citas más cercanas en la clínica.</p></div><Link href="/appointments" className="text-sm font-semibold text-teal-700 hover:underline">Ver todas</Link></div>
                    {appointments.length === 0 ? <div className="rounded-xl border border-dashed p-8 text-center"><PawPrint className="mx-auto size-8 text-teal-600" /><p className="mt-3 font-medium">Aún no hay citas próximas</p><p className="mt-1 text-sm text-muted-foreground">Registra a tu mascota y solicita una cita cuando lo necesite.</p></div> : <div className="divide-y">{appointments.map((appointment) => <div key={appointment.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"><div><p className="font-semibold">{appointment.pet.name} · {appointment.service.name}</p><p className="text-sm text-muted-foreground">{isStaff ? `${appointment.client.name} · ` : ''}{dateLabel(appointment.starts_at)}</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{appointment.status === 'pending' ? 'Pendiente' : appointment.status === 'confirmed' ? 'Confirmada' : appointment.status === 'in_progress' ? 'En atención' : appointment.status === 'completed' ? 'Completada' : 'Cancelada'}</span></div>)}</div>}
                </section>
            </div>
        </>
    );
}

function StatCard({ icon, label, value, href }: { icon: ReactNode; label: string; value: number; href: string }) {
    return <Link href={href} className="rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><div className="flex size-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800">{icon}</div><p className="mt-4 text-sm text-muted-foreground">{label}</p><p className="mt-1 text-3xl font-bold">{value}</p></Link>;
}
