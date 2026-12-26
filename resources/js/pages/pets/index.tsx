import { Head, Link, useForm } from '@inertiajs/react';
import { PawPrint, Plus } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Pet = { id: number; name: string; species: string; breed: string | null; sex: string | null; birth_date: string | null; appointments_count: number; owner: { name: string } };

export default function PetsIndex({ pets, canRegister }: { pets: Pet[]; canRegister: boolean }) {
    const form = useForm({ name: '', species: 'perro', breed: '', sex: '', birth_date: '', microchip_number: '', is_neutered: false, weight_kg: '', allergies: '', chronic_conditions: '', notes: '' });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/pets', { onSuccess: () => form.reset() });
    }

    return (
        <>
            <Head title="Mis mascotas" />
            <div className="space-y-6 p-4 md:p-8">
                <header><p className="text-sm font-semibold uppercase tracking-wider text-teal-700">Peppa Pet’s</p><h1 className="mt-1 text-3xl font-bold">{canRegister ? 'Mis mascotas' : 'Pacientes'}</h1><p className="mt-2 text-muted-foreground">{canRegister ? 'Guarda los datos de tus compañeros para reservar sus citas.' : 'Consulta las mascotas registradas por los clientes.'}</p></header>

                {canRegister && <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-6">
                    <div className="mb-5 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800"><Plus className="size-5" /></div><div><h2 className="font-semibold">Registrar mascota</h2><p className="text-sm text-muted-foreground">Completa la información básica.</p></div></div>
                    <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2"><Label htmlFor="pet-name">Nombre</Label><Input id="pet-name" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} required /><InputError message={form.errors.name} /></div>
                        <div className="grid gap-2"><Label htmlFor="pet-species">Especie</Label><select id="pet-species" className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.species} onChange={(event) => form.setData('species', event.target.value)}><option value="perro">Perro</option><option value="gato">Gato</option><option value="otro">Otro</option></select><InputError message={form.errors.species} /></div>
                        <div className="grid gap-2"><Label htmlFor="pet-breed">Raza (opcional)</Label><Input id="pet-breed" value={form.data.breed} onChange={(event) => form.setData('breed', event.target.value)} /><InputError message={form.errors.breed} /></div>
                        <div className="grid gap-2"><Label htmlFor="pet-sex">Sexo (opcional)</Label><select id="pet-sex" className="h-9 rounded-md border bg-background px-3 text-sm" value={form.data.sex} onChange={(event) => form.setData('sex', event.target.value)}><option value="">No especificado</option><option value="macho">Macho</option><option value="hembra">Hembra</option><option value="desconocido">Desconocido</option></select><InputError message={form.errors.sex} /></div>
                        <div className="grid gap-2"><Label htmlFor="pet-birth-date">Fecha de nacimiento (opcional)</Label><Input id="pet-birth-date" type="date" value={form.data.birth_date} onChange={(event) => form.setData('birth_date', event.target.value)} /><InputError message={form.errors.birth_date} /></div>
                        <div className="grid gap-2"><Label htmlFor="pet-microchip">Microchip (opcional)</Label><Input id="pet-microchip" value={form.data.microchip_number} onChange={(event) => form.setData('microchip_number', event.target.value)} /><InputError message={form.errors.microchip_number} /></div>
                        <div className="grid gap-2"><Label htmlFor="pet-weight">Peso actual (kg, opcional)</Label><Input id="pet-weight" type="number" min="0.01" max="500" step="0.01" value={form.data.weight_kg} onChange={(event) => form.setData('weight_kg', event.target.value)} /><InputError message={form.errors.weight_kg} /></div>
                        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.data.is_neutered} onChange={(event) => form.setData('is_neutered', event.target.checked)} />Esterilizada/o</label>
                        <div className="grid gap-2"><Label htmlFor="pet-allergies">Alergias conocidas</Label><Input id="pet-allergies" value={form.data.allergies} onChange={(event) => form.setData('allergies', event.target.value)} /><InputError message={form.errors.allergies} /></div>
                        <div className="grid gap-2"><Label htmlFor="pet-chronic">Condiciones crónicas</Label><Input id="pet-chronic" value={form.data.chronic_conditions} onChange={(event) => form.setData('chronic_conditions', event.target.value)} /><InputError message={form.errors.chronic_conditions} /></div>
                        <div className="grid gap-2"><Label htmlFor="pet-notes">Notas (opcional)</Label><Input id="pet-notes" value={form.data.notes} onChange={(event) => form.setData('notes', event.target.value)} placeholder="Alergias u observaciones" /><InputError message={form.errors.notes} /></div>
                        <div className="md:col-span-2"><Button disabled={form.processing}>{form.processing ? 'Guardando…' : 'Guardar mascota'}</Button></div>
                    </form>
                </section>}

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {pets.map((pet) => <article key={pet.id} className="rounded-2xl border bg-card p-5 shadow-sm"><div className="flex items-start justify-between"><div className="flex size-11 items-center justify-center rounded-xl bg-pink-100 text-pink-700"><PawPrint className="size-5" /></div><span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold capitalize text-teal-800">{pet.species}</span></div><h2 className="mt-4 text-xl font-semibold">{pet.name}</h2><p className="text-sm text-muted-foreground">{[pet.breed, pet.sex].filter(Boolean).join(' · ') || 'Datos básicos pendientes'}</p>{!canRegister && <><p className="mt-3 text-sm">Responsable: <span className="font-medium">{pet.owner.name}</span></p><Link href={`/pets/${pet.id}`} className="mt-3 inline-flex text-sm font-semibold text-teal-800 hover:underline">Ver historia clínica →</Link></>}<p className="mt-3 text-xs text-muted-foreground">{pet.appointments_count} {pet.appointments_count === 1 ? 'cita registrada' : 'citas registradas'}</p></article>)}
                    {pets.length === 0 && <div className="rounded-2xl border border-dashed p-8 text-center md:col-span-2 xl:col-span-3"><PawPrint className="mx-auto size-8 text-teal-600" /><p className="mt-3 font-medium">Todavía no hay mascotas registradas</p><p className="mt-1 text-sm text-muted-foreground">Agrega una mascota para poder solicitar su primera cita.</p></div>}
                </section>
            </div>
        </>
    );
}
