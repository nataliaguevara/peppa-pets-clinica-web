import { Head, useForm } from '@inertiajs/react';
import { ShieldCheck, UserPlus, Users } from 'lucide-react';
import type { FormEvent } from 'react';
import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Staff = { id: number; name: string; email: string; role: 'admin' | 'staff'; created_at: string };

export default function TeamIndex({ staff }: { staff: Staff[] }) {
    const form = useForm({ name: '', email: '', password: '', password_confirmation: '' });
    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/team', { onSuccess: () => form.reset() });
    }

    return (
        <>
            <Head title="Personal" />
            <div className="space-y-6 p-4 md:p-8">
                <header><p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Peppa Pet’s · Administración</p><h1 className="mt-1 text-3xl font-bold">Personal de la clínica</h1><p className="mt-2 text-muted-foreground">Agrega cuentas para el equipo veterinario.</p></header>
                <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6"><div className="mb-5 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800"><UserPlus className="size-5" /></div><div><h2 className="font-semibold">Agregar personal</h2><p className="text-sm text-muted-foreground">La cuenta tendrá acceso a citas, pacientes y caja.</p></div></div><form onSubmit={submit} className="grid gap-4 md:grid-cols-2"><Field label="Nombre" id="staff-name" error={form.errors.name}><Input id="staff-name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} required /></Field><Field label="Correo electrónico" id="staff-email" error={form.errors.email}><Input id="staff-email" type="email" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} required /></Field><Field label="Contraseña temporal" id="staff-password" error={form.errors.password}><Input id="staff-password" type="password" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} required autoComplete="new-password" /></Field><Field label="Confirmar contraseña" id="staff-password-confirmation" error={form.errors.password_confirmation}><Input id="staff-password-confirmation" type="password" value={form.data.password_confirmation} onChange={(event) => form.setData('password_confirmation', event.target.value)} required autoComplete="new-password" /></Field><div className="md:col-span-2"><Button disabled={form.processing}>{form.processing ? 'Creando cuenta…' : 'Crear cuenta de personal'}</Button></div></form></section>
                <section className="rounded-2xl border bg-card p-5 shadow-sm"><div className="mb-4 flex items-center gap-3"><Users className="size-5 text-teal-700" /><h2 className="text-lg font-semibold">Cuentas internas</h2></div><div className="divide-y">{staff.map((member) => <div key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"><div><p className="font-semibold">{member.name}</p><p className="text-sm text-muted-foreground">{member.email}</p></div><span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800"><ShieldCheck className="size-3.5" />{member.role === 'admin' ? 'Administrador' : 'Personal veterinario'}</span></div>)}</div></section>
            </div>
        </>
    );
}

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: ReactNode }) {
    return <div className="grid gap-2"><Label htmlFor={id}>{label}</Label>{children}<InputError message={error} /></div>;
}
