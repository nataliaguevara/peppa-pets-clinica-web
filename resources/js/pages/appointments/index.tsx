import { Head, Link, useForm } from '@inertiajs/react';
import { CalendarDays, Clock3, PawPrint } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Pet = { id: number; name: string; species: string };
type Service = { id: number; name: string; duration_minutes: number; price: string | null };
type Appointment = {
    id: number;
    starts_at: string;
    duration_minutes: number;
    status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
    reason: string | null;
    notes: string | null;
    client: { name: string; email: string };
    pet: Pet;
    service: Service;
    veterinarian: { id: number; name: string } | null;
};
type Props = { appointments: Appointment[]; pets: Pet[]; services: Service[]; veterinarians: { id: number; name: string }[]; canManage: boolean; openingHours: { weekday: { open: string; close: string }; sunday: { open: string; close: string } } };

const statusLabels: Record<Appointment['status'], string> = {
    pending: 'Pendiente', confirmed: 'Confirmada', in_progress: 'En atención', completed: 'Completada', cancelled: 'Cancelada',
};

function localDateTimeMinimum() {
    const date = new Date(Date.now() + 60_000);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
}

function localDateTimeMaximum(startsAt: string, serviceId: string, services: Service[], openingHours: Props['openingHours']) {
    if (!startsAt || !serviceId) return undefined;

    const date = startsAt.slice(0, 10);
    const service = services.find((item) => String(item.id) === serviceId);
    if (!service) return undefined;

    const isSunday = new Date(`${date}T12:00:00`).getDay() === 0;
    const closing = (isSunday ? openingHours.sunday : openingHours.weekday).close;
    const [hours, minutes] = closing.split(':').map(Number);
    const latestStart = hours * 60 + minutes - service.duration_minutes;
    if (latestStart < 0) return `${date}T00:00`;

    return `${date}T${String(Math.floor(latestStart / 60)).padStart(2, '0')}:${String(latestStart % 60).padStart(2, '0')}`;
}

function localDateLabel(value: string) {
    return new Intl.DateTimeFormat('es-PE', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Lima' }).format(new Date(value));
}

export default function AppointmentsIndex({ appointments, pets, services, veterinarians, canManage, openingHours }: Props) {
    const form = useForm({ pet_id: '', service_id: '', starts_at: '', reason: '' });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/appointments', { onSuccess: () => form.reset() });
    }

    return (
        <>
            <Head title="Citas veterinarias" />
            <div className="space-y-6 p-4 md:p-8">
                <header><p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Peppa Pet’s</p><h1 className="mt-1 text-3xl font-bold">{canManage ? 'Agenda de citas' : 'Mis citas'}</h1><p className="mt-2 text-muted-foreground">{canManage ? 'Revisa las solicitudes y registra la atención de cada mascota.' : 'Solicita la atención que necesita tu mascota.'}</p></header>

                {!canManage && <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6">
                    <div className="mb-5 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800"><CalendarDays className="size-5" /></div><div><h2 className="font-semibold">Solicitar una cita</h2><p className="text-sm text-muted-foreground">La clínica confirmará la reserva.</p></div></div>
                    {pets.length === 0 ? <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Primero <Link href="/pets" className="font-semibold underline">registra una mascota</Link> para solicitar una cita.</p> : services.length === 0 ? <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">La clínica todavía no tiene servicios disponibles para reservar.</p> : <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2"><Label htmlFor="appointment-pet">Mascota</Label><select id="appointment-pet" className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.pet_id} onChange={(event) => form.setData('pet_id', event.target.value)} required><option value="">Selecciona una mascota</option>{pets.map((pet) => <option key={pet.id} value={pet.id}>{pet.name} · {pet.species}</option>)}</select><InputError message={form.errors.pet_id} /></div>
                        <div className="grid gap-2"><Label htmlFor="appointment-service">Servicio</Label><select id="appointment-service" className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.service_id} onChange={(event) => form.setData('service_id', event.target.value)} required><option value="">Selecciona un servicio</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name} · {service.duration_minutes} min{service.price ? ` · S/ ${service.price}` : ''}</option>)}</select><InputError message={form.errors.service_id} /></div>
                        <div className="grid gap-2"><Label htmlFor="appointment-date">Fecha y hora</Label><Input id="appointment-date" type="datetime-local" min={localDateTimeMinimum()} max={localDateTimeMaximum(form.data.starts_at, form.data.service_id, services, openingHours)} value={form.data.starts_at} onChange={(event) => form.setData('starts_at', event.target.value)} required /><InputError message={form.errors.starts_at} /></div>
                        <div className="grid gap-2"><Label htmlFor="appointment-reason">Motivo (opcional)</Label><Input id="appointment-reason" value={form.data.reason} onChange={(event) => form.setData('reason', event.target.value)} placeholder="Cuéntanos qué necesita tu mascota" /><InputError message={form.errors.reason} /></div>
                        <p className="text-xs text-muted-foreground md:col-span-2">Horario: lunes a sábado {openingHours.weekday.open}–{openingHours.weekday.close}; domingo {openingHours.sunday.open}–{openingHours.sunday.close}. La duración se calcula según el servicio.</p>
                        <div className="md:col-span-2"><Button disabled={form.processing}>{form.processing ? 'Enviando…' : 'Solicitar cita'}</Button></div>
                    </form>}
                </section>}

                <section className="space-y-4">
                    {appointments.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} veterinarians={veterinarians} canManage={canManage} />)}
                    {appointments.length === 0 && <div className="rounded-2xl border border-dashed p-10 text-center"><CalendarDays className="mx-auto size-8 text-teal-600" /><p className="mt-3 font-medium">No hay citas registradas todavía</p><p className="mt-1 text-sm text-muted-foreground">Cuando solicites una cita, aparecerá aquí.</p></div>}
                </section>
            </div>
        </>
    );
}

function AppointmentCard({ appointment, veterinarians, canManage }: { appointment: Appointment; veterinarians: Props['veterinarians']; canManage: boolean }) {
    const form = useForm({ status: appointment.status, veterinarian_id: appointment.veterinarian ? String(appointment.veterinarian.id) : '', notes: appointment.notes ?? '' });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.patch(`/appointments/${appointment.id}/status`, { preserveScroll: true });
    }

    return <article className="rounded-2xl border bg-card p-5 shadow-sm md:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{appointment.pet.name} · {appointment.service.name}</h2><span className={`rounded-full px-3 py-1 text-xs font-semibold ${appointment.status === 'confirmed' ? 'bg-teal-100 text-teal-800' : appointment.status === 'completed' ? 'bg-slate-100 text-slate-700' : appointment.status === 'cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>{statusLabels[appointment.status]}</span></div><p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="size-4" />{localDateLabel(appointment.starts_at)} · {appointment.duration_minutes} minutos</p><p className="mt-1 text-sm text-muted-foreground">{appointment.pet.species}{canManage ? ` · ${appointment.client.name} · ${appointment.client.email}` : ''}{appointment.veterinarian ? ` · ${appointment.veterinarian.name}` : ''}</p>{appointment.reason && <p className="mt-3 text-sm"><span className="font-medium">Motivo:</span> {appointment.reason}</p>}</div><div className="flex size-11 items-center justify-center rounded-xl bg-pink-100 text-pink-700"><PawPrint className="size-5" /></div></div>
        {canManage && <form onSubmit={submit} className="mt-5 grid gap-3 border-t pt-4 md:grid-cols-[160px_220px_minmax(0,1fr)_auto] md:items-end"><div className="grid gap-2"><Label htmlFor={`status-${appointment.id}`}>Estado</Label><select id={`status-${appointment.id}`} className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.status} onChange={(event) => form.setData('status', event.target.value as Appointment['status'])}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div className="grid gap-2"><Label htmlFor={`vet-${appointment.id}`}>Veterinario</Label><select id={`vet-${appointment.id}`} className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.veterinarian_id} onChange={(event) => form.setData('veterinarian_id', event.target.value)}><option value="">Por asignar</option>{veterinarians.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}</select></div><div className="grid gap-2"><Label htmlFor={`notes-${appointment.id}`}>Notas de atención</Label><Input id={`notes-${appointment.id}`} value={form.data.notes} onChange={(event) => form.setData('notes', event.target.value)} placeholder="Notas internas para el seguimiento" /></div><Button disabled={form.processing}>{form.processing ? 'Guardando…' : 'Actualizar'}</Button><InputError className="md:col-span-4" message={form.errors.status || form.errors.veterinarian_id || form.errors.notes} /></form>}
        {!canManage && appointment.notes && <p className="mt-3 rounded-xl bg-muted/60 p-3 text-sm"><span className="font-medium">Nota de la clínica:</span> {appointment.notes}</p>}
    </article>;
}
