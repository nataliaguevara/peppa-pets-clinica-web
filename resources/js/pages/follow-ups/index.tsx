import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, CalendarClock, PawPrint, Syringe } from 'lucide-react';

type FollowUp = {
    id: number;
    pet_id: number;
    pet_name: string;
    species: string;
    vaccine_name: string;
    next_due_at: string;
    owner_name: string | null;
    veterinarian: string | null;
    status: 'Vencido' | 'Vence hoy' | 'Próximo';
};

export default function FollowUps({ followUps }: { followUps: FollowUp[] }) {
    const dateLabel = (value: string) => new Intl.DateTimeFormat('es-PE', {
        day: '2-digit', month: 'long', year: 'numeric', timeZone: 'America/Lima',
    }).format(new Date(`${value}T12:00:00`));

    return (
        <>
            <Head title="Seguimientos" />
            <div className="space-y-6 p-4 md:p-8">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div><p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Peppa Pet’s · Clínica veterinaria</p><h1 className="mt-1 text-3xl font-bold">Seguimientos</h1><p className="mt-2 text-muted-foreground">Refuerzos de vacunas vencidos y próximos, registrados en las historias clínicas.</p></div>
                    <div className="rounded-xl border bg-card px-4 py-3 text-sm"><span className="font-semibold">{followUps.length}</span><span className="ml-2 text-muted-foreground">en los últimos 3 meses y próximos 30 días</span></div>
                </header>
                {followUps.length === 0 ? (
                    <section className="rounded-2xl border border-dashed bg-card p-10 text-center"><CalendarClock className="mx-auto size-9 text-teal-700" /><h2 className="mt-3 font-semibold">No hay refuerzos registrados para este periodo</h2><p className="mt-1 text-sm text-muted-foreground">Los seguimientos aparecen aquí cuando el veterinario registra una fecha de próxima dosis.</p></section>
                ) : (
                    <section className="grid gap-3 lg:grid-cols-2">
                        {followUps.map((item) => <article key={item.id} className="rounded-2xl border bg-card p-5 shadow-sm">
                            <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-800"><Syringe className="size-5" /></span><div><h2 className="font-semibold">{item.vaccine_name}</h2><p className="mt-1 text-sm text-muted-foreground">Próxima dosis · {dateLabel(item.next_due_at)}</p></div></div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === 'Vencido' ? 'bg-rose-100 text-rose-800' : item.status === 'Vence hoy' ? 'bg-amber-100 text-amber-900' : 'bg-teal-100 text-teal-800'}`}>{item.status}</span></div>
                            <div className="mt-4 rounded-xl bg-muted/40 p-3"><p className="inline-flex items-center gap-2 font-semibold"><PawPrint className="size-4 text-teal-700" />{item.pet_name} · {item.species}</p><p className="mt-1 text-sm text-muted-foreground">Tutor: {item.owner_name || 'Sin nombre registrado'}</p>{item.veterinarian && <p className="mt-1 text-xs text-muted-foreground">Registró: {item.veterinarian}</p>}</div>
                            <Link href={`/pets/${item.pet_id}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline">Abrir historia del paciente <ArrowUpRight className="size-4" /></Link>
                        </article>)}
                    </section>
                )}
            </div>
        </>
    );
}
