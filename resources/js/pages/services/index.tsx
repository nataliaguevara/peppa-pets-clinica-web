import { Head, useForm } from '@inertiajs/react';
import { Clock3, Plus, Stethoscope } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Service = { id: number; name: string; description: string | null; duration_minutes: number; price: string | null; active: boolean };

export default function ServicesIndex({ services }: { services: Service[] }) {
    const form = useForm({ name: '', description: '', duration_minutes: '30', price: '' });
    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/services', { onSuccess: () => form.reset() });
    }

    return <><Head title="Servicios veterinarios" /><div className="space-y-6 p-4 md:p-8">
        <header><p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Peppa Pet’s · Administración</p><h1 className="mt-1 text-3xl font-bold">Servicios veterinarios</h1><p className="mt-2 text-muted-foreground">Configura lo que el cliente puede elegir al solicitar una cita.</p></header>
        <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6"><div className="mb-5 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800"><Plus className="size-5" /></div><div><h2 className="font-semibold">Nuevo servicio</h2><p className="text-sm text-muted-foreground">La duración se usa para reservar el horario.</p></div></div><form onSubmit={submit} className="grid gap-4 md:grid-cols-2"><Field label="Nombre" id="new-service-name" error={form.errors.name}><Input id="new-service-name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} required /></Field><Field label="Duración (minutos)" id="new-service-duration" error={form.errors.duration_minutes}><Input id="new-service-duration" type="number" min="10" max="600" step="5" value={form.data.duration_minutes} onChange={(event) => form.setData('duration_minutes', event.target.value)} required /></Field><Field label="Precio (S/) (opcional)" id="new-service-price" error={form.errors.price}><Input id="new-service-price" type="number" min="0" step="0.01" value={form.data.price} onChange={(event) => form.setData('price', event.target.value)} /></Field><Field label="Descripción (opcional)" id="new-service-description" error={form.errors.description}><Input id="new-service-description" value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} /></Field><div className="md:col-span-2"><Button disabled={form.processing}>{form.processing ? 'Guardando…' : 'Agregar servicio'}</Button></div></form></section>
        <section className="grid gap-4 lg:grid-cols-2">{services.map((service) => <ServiceCard key={service.id} service={service} />)}{services.length === 0 && <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground lg:col-span-2">No hay servicios configurados.</p>}</section>
    </div></>;
}

function ServiceCard({ service }: { service: Service }) {
    const form = useForm({ name: service.name, description: service.description ?? '', duration_minutes: service.duration_minutes.toString(), price: service.price ?? '', active: service.active });
    function submit(event: FormEvent) {
        event.preventDefault();
        form.patch(`/services/${service.id}`, { preserveScroll: true });
    }

    return <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm"><div className="flex items-start justify-between"><div className="flex size-10 items-center justify-center rounded-xl bg-pink-100 text-pink-700"><Stethoscope className="size-5" /></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${form.data.active ? 'bg-teal-50 text-teal-800' : 'bg-slate-100 text-slate-600'}`}>{form.data.active ? 'Disponible' : 'Oculto'}</span></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Nombre" id={`service-name-${service.id}`} error={form.errors.name}><Input id={`service-name-${service.id}`} value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} required /></Field><Field label="Duración (min)" id={`service-duration-${service.id}`} error={form.errors.duration_minutes}><Input id={`service-duration-${service.id}`} type="number" min="10" max="600" step="5" value={form.data.duration_minutes} onChange={(event) => form.setData('duration_minutes', event.target.value)} required /></Field><Field label="Precio (S/)" id={`service-price-${service.id}`} error={form.errors.price}><Input id={`service-price-${service.id}`} type="number" min="0" step="0.01" value={form.data.price} onChange={(event) => form.setData('price', event.target.value)} /></Field><Field label="Descripción" id={`service-description-${service.id}`} error={form.errors.description}><Input id={`service-description-${service.id}`} value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} /></Field></div><div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.data.active} onChange={(event) => form.setData('active', event.target.checked)} /> Disponible para reservas</label><span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="size-3.5" />{form.data.duration_minutes} min</span><Button size="sm" disabled={form.processing}>{form.processing ? 'Guardando…' : 'Guardar cambios'}</Button></div><InputError message={form.errors.active} /></form>;
}

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: ReactNode }) {
    return <div className="grid gap-2"><Label htmlFor={id}>{label}</Label>{children}<InputError message={error} /></div>;
}
