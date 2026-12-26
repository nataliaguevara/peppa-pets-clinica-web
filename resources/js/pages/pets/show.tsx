import { Head, Link, useForm } from '@inertiajs/react';
import { Activity, AlertTriangle, ArrowLeft, CalendarDays, Check, ClipboardPlus, Clock3, HeartPulse, PawPrint, Syringe } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Doctor = { id: number; name: string };
type Product = { id: number; name: string };
type Pet = {
    id: number;
    name: string;
    species: string;
    breed: string | null;
    sex: string | null;
    birth_date: string | null;
    age: number | null;
    is_neutered: boolean;
    microchip_number: string | null;
    weight_kg: string | null;
    allergies: string | null;
    chronic_conditions: string | null;
    owner: { id: number; name: string; email: string };
};
type HistoryEvent = {
    id: string;
    type: 'consultation' | 'vaccination' | 'appointment';
    title: string;
    description: string | null;
    details: string[];
    date: string;
    status: string;
    doctor: string | null;
    measurements: string[];
};
type ClinicalRecord = {
    id: number;
    reason: string;
    diagnosis: string | null;
    treatment: string | null;
    notes: string | null;
    weight_kg: string | null;
    temperature_c: string | null;
    heart_rate_bpm: number | null;
    respiratory_rate_bpm: number | null;
    recorded_at: string;
    veterinarian: Doctor | null;
};
type Vaccination = {
    id: number;
    vaccine_name: string;
    lot_number: string | null;
    administered_at: string;
    next_due_at: string | null;
    notes: string | null;
    product: Product | null;
    veterinarian: Doctor | null;
};
type Appointment = {
    id: number;
    starts_at: string;
    status: string;
    status_label: string;
    reason: string | null;
    service: { id: number; name: string };
    veterinarian: Doctor | null;
};
type Upcoming = { id: string; type: 'appointment' | 'vaccination'; title: string; date: string; doctor: string | null; status: string };
type Props = {
    pet: Pet;
    history: HistoryEvent[];
    upcoming: Upcoming[];
    clinicalRecords: ClinicalRecord[];
    vaccinations: Vaccination[];
    appointments: Appointment[];
    doctors: Doctor[];
    products: Product[];
    canRecord: boolean;
    defaultDoctorId: number | null;
};

type TabKey = 'cronologia' | 'vacunas' | 'consultas' | 'citas';
const tabs: { key: TabKey; label: string }[] = [
    { key: 'cronologia', label: 'Cronología' },
    { key: 'vacunas', label: 'Vacunas' },
    { key: 'consultas', label: 'Consultas' },
    { key: 'citas', label: 'Citas' },
];

function dateLabel(value: string, withTime = true) {
    return new Intl.DateTimeFormat('es-PE', {
        dateStyle: 'medium',
        ...(withTime ? { timeStyle: 'short' as const } : {}),
        timeZone: 'America/Lima',
    }).format(new Date(value));
}

function localDateTimeValue() {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
}

function ageLabel(age: number | null, birthDate: string | null) {
    if (age !== null) return `${age} ${age === 1 ? 'año' : 'años'}`;
    if (!birthDate) return 'Edad no registrada';
    const months = Math.max(0, Math.floor((Date.now() - new Date(birthDate).getTime()) / (30.4375 * 24 * 60 * 60 * 1000)));
    return `${months} ${months === 1 ? 'mes' : 'meses'}`;
}

export default function PetShow({ pet, history, upcoming, clinicalRecords, vaccinations, appointments, doctors, products, canRecord, defaultDoctorId }: Props) {
    const [activeTab, setActiveTab] = useState<TabKey>('cronologia');
    const profileForm = useForm({
        microchip_number: pet.microchip_number ?? '',
        is_neutered: pet.is_neutered,
        weight_kg: pet.weight_kg ?? '',
        allergies: pet.allergies ?? '',
        chronic_conditions: pet.chronic_conditions ?? '',
    });
    const clinicalForm = useForm({
        appointment_id: '', veterinarian_id: defaultDoctorId ? String(defaultDoctorId) : '',
        reason: '', diagnosis: '', treatment: '', notes: '', weight_kg: pet.weight_kg ?? '',
        temperature_c: '', heart_rate_bpm: '', respiratory_rate_bpm: '', recorded_at: localDateTimeValue(),
    });
    const vaccineForm = useForm({
        appointment_id: '', veterinarian_id: defaultDoctorId ? String(defaultDoctorId) : '', product_id: '',
        vaccine_name: '', lot_number: '', administered_at: new Date().toISOString().slice(0, 10), next_due_at: '', notes: '',
    });

    function saveClinicalRecord(event: FormEvent) {
        event.preventDefault();
        clinicalForm.post(`/pets/${pet.id}/clinical-records`, { preserveScroll: true, onSuccess: () => clinicalForm.reset('reason', 'diagnosis', 'treatment', 'notes', 'temperature_c', 'heart_rate_bpm', 'respiratory_rate_bpm') });
    }

    function saveVaccination(event: FormEvent) {
        event.preventDefault();
        vaccineForm.post(`/pets/${pet.id}/vaccinations`, { preserveScroll: true, onSuccess: () => vaccineForm.reset('appointment_id', 'product_id', 'vaccine_name', 'lot_number', 'next_due_at', 'notes') });
    }

    function saveMedicalProfile(event: FormEvent) {
        event.preventDefault();
        profileForm.patch(`/pets/${pet.id}/medical-profile`, { preserveScroll: true });
    }

    return (
        <>
            <Head title={`Historia clínica · ${pet.name}`} />
            <div className="space-y-5 p-4 md:p-8">
                <Link href="/pets" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Volver a pacientes</Link>

                <header className="rounded-2xl border bg-card p-5 shadow-sm md:flex md:items-center md:justify-between md:p-6">
                    <div className="flex items-start gap-4">
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-800"><PawPrint className="size-7" /></div>
                        <div>
                            <div className="flex flex-wrap items-baseline gap-x-2"><h1 className="text-2xl font-bold">{pet.name}</h1><span className="capitalize text-muted-foreground">{pet.species} · {pet.breed || 'Raza no registrada'} · {pet.sex || 'Sexo no registrado'}{pet.is_neutered ? ' · esterilizada/o' : ''} · {ageLabel(pet.age, pet.birth_date)}</span></div>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {pet.allergies ? <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800"><AlertTriangle className="size-3.5" />Alergia: {pet.allergies}</span> : <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Sin alergias registradas</span>}
                                {pet.chronic_conditions ? <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900"><HeartPulse className="size-3.5" />Crónica: {pet.chronic_conditions}</span> : <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Sin condición crónica registrada</span>}
                            </div>
                        </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3 md:mt-0 md:justify-end">
                        <div className="rounded-xl bg-muted/60 px-4 py-2 text-sm"><span className="block text-xs text-muted-foreground">Microchip</span><span className="font-semibold">{pet.microchip_number || 'No registrado'}</span></div>
                        <a href={`mailto:${pet.owner.email}`} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted/50"><span className="block text-xs text-muted-foreground">Tutor</span><span className="font-semibold">{pet.owner.name}</span><span className="block text-xs text-muted-foreground">{pet.owner.email}</span></a>
                    </div>
                </header>

                {canRecord && <details className="rounded-xl border bg-card px-4 py-3"><summary className="cursor-pointer text-sm font-semibold">Editar ficha médica</summary><form onSubmit={saveMedicalProfile} className="mt-4 grid gap-4 md:grid-cols-2"><FormField label="Microchip" error={profileForm.errors.microchip_number}><Input value={profileForm.data.microchip_number} onChange={(event) => profileForm.setData('microchip_number', event.target.value)} maxLength={40} /></FormField><FormField label="Peso actual (kg)" error={profileForm.errors.weight_kg}><Input type="number" min="0.01" max="500" step="0.01" value={profileForm.data.weight_kg} onChange={(event) => profileForm.setData('weight_kg', event.target.value)} /></FormField><FormField label="Alergias conocidas" error={profileForm.errors.allergies}><Input value={profileForm.data.allergies} onChange={(event) => profileForm.setData('allergies', event.target.value)} /></FormField><FormField label="Condiciones crónicas" error={profileForm.errors.chronic_conditions}><Input value={profileForm.data.chronic_conditions} onChange={(event) => profileForm.setData('chronic_conditions', event.target.value)} /></FormField><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={profileForm.data.is_neutered} onChange={(event) => profileForm.setData('is_neutered', event.target.checked)} />Esterilizada/o</label><div className="flex items-center"><Button disabled={profileForm.processing}>Guardar ficha médica</Button></div></form></details>}

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
                    <main className="min-w-0 space-y-4">
                        <div className="flex flex-wrap gap-1 rounded-xl border bg-card p-1" role="tablist" aria-label="Secciones de la historia clínica">
                            {tabs.map((tab) => <button key={tab.key} type="button" role="tab" aria-selected={activeTab === tab.key} onClick={() => setActiveTab(tab.key)} className={`rounded-lg px-3 py-2 text-sm font-medium transition ${activeTab === tab.key ? 'bg-teal-700 text-white' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>{tab.label}{tab.key === 'vacunas' ? ` · ${vaccinations.length}` : tab.key === 'consultas' ? ` · ${clinicalRecords.length}` : ''}</button>)}
                        </div>

                        {activeTab === 'cronologia' && <section className="space-y-3" role="tabpanel">
                            <div className="rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-700">Estás viendo la historia en modo lectura. El personal veterinario registra consultas y vacunas desde sus pestañas.</div>
                            {history.length ? history.map((item) => <HistoryCard key={item.id} item={item} />) : <EmptyState icon={<Activity className="size-6" />} title="Aún no hay movimientos" detail="Cuando se registre una cita, consulta o vacuna, aparecerá aquí." />}
                        </section>}

                        {activeTab === 'consultas' && <section className="space-y-4" role="tabpanel">
                            {canRecord && <RecordPanel title="Registrar consulta" detail="Guarda el diagnóstico, tratamiento y signos vitales de la atención." icon={<ClipboardPlus className="size-5" />}>
                                <form onSubmit={saveClinicalRecord} className="grid gap-4 md:grid-cols-2">
                                    <FormField label="Motivo de consulta" error={clinicalForm.errors.reason}><Input value={clinicalForm.data.reason} onChange={(event) => clinicalForm.setData('reason', event.target.value)} required maxLength={160} /></FormField>
                                    <FormField label="Fecha y hora" error={clinicalForm.errors.recorded_at}><Input type="datetime-local" value={clinicalForm.data.recorded_at} onChange={(event) => clinicalForm.setData('recorded_at', event.target.value)} required /></FormField>
                                    <AppointmentSelect appointments={appointments} value={clinicalForm.data.appointment_id} onChange={(value) => clinicalForm.setData('appointment_id', value)} error={clinicalForm.errors.appointment_id} />
                                    <DoctorSelect doctors={doctors} value={clinicalForm.data.veterinarian_id} onChange={(value) => clinicalForm.setData('veterinarian_id', value)} error={clinicalForm.errors.veterinarian_id} />
                                    <FormField label="Diagnóstico" error={clinicalForm.errors.diagnosis}><textarea className="min-h-20 rounded-md border bg-background px-3 py-2 text-sm" value={clinicalForm.data.diagnosis} onChange={(event) => clinicalForm.setData('diagnosis', event.target.value)} /></FormField>
                                    <FormField label="Tratamiento" error={clinicalForm.errors.treatment}><textarea className="min-h-20 rounded-md border bg-background px-3 py-2 text-sm" value={clinicalForm.data.treatment} onChange={(event) => clinicalForm.setData('treatment', event.target.value)} /></FormField>
                                    <FormField label="Peso (kg)" error={clinicalForm.errors.weight_kg}><Input type="number" min="0.01" max="500" step="0.01" value={clinicalForm.data.weight_kg} onChange={(event) => clinicalForm.setData('weight_kg', event.target.value)} /></FormField>
                                    <div className="grid grid-cols-3 gap-2">
                                        <FormField label="Temp. °C" error={clinicalForm.errors.temperature_c}><Input type="number" min="20" max="50" step="0.1" value={clinicalForm.data.temperature_c} onChange={(event) => clinicalForm.setData('temperature_c', event.target.value)} /></FormField>
                                        <FormField label="Pulso" error={clinicalForm.errors.heart_rate_bpm}><Input type="number" min="1" max="500" value={clinicalForm.data.heart_rate_bpm} onChange={(event) => clinicalForm.setData('heart_rate_bpm', event.target.value)} /></FormField>
                                        <FormField label="Resp." error={clinicalForm.errors.respiratory_rate_bpm}><Input type="number" min="1" max="300" value={clinicalForm.data.respiratory_rate_bpm} onChange={(event) => clinicalForm.setData('respiratory_rate_bpm', event.target.value)} /></FormField>
                                    </div>
                                    <FormField label="Observaciones" error={clinicalForm.errors.notes}><textarea className="min-h-20 rounded-md border bg-background px-3 py-2 text-sm" value={clinicalForm.data.notes} onChange={(event) => clinicalForm.setData('notes', event.target.value)} /></FormField>
                                    <div className="flex items-end"><Button disabled={clinicalForm.processing}>Guardar consulta</Button></div>
                                </form>
                            </RecordPanel>}
                            {clinicalRecords.map((record) => <ClinicalCard key={record.id} record={record} />)}
                            {!clinicalRecords.length && <EmptyState icon={<ClipboardPlus className="size-6" />} title="Sin consultas registradas" detail={canRecord ? 'Registra la primera consulta en el formulario.' : 'El veterinario todavía no ha agregado consultas.'} />}
                        </section>}

                        {activeTab === 'vacunas' && <section className="space-y-4" role="tabpanel">
                            {canRecord && <RecordPanel title="Registrar vacuna" detail="Conserva el nombre, lote, producto usado y fecha del próximo refuerzo." icon={<Syringe className="size-5" />}>
                                <form onSubmit={saveVaccination} className="grid gap-4 md:grid-cols-2">
                                    <FormField label="Vacuna aplicada" error={vaccineForm.errors.vaccine_name}><Input value={vaccineForm.data.vaccine_name} onChange={(event) => vaccineForm.setData('vaccine_name', event.target.value)} required maxLength={160} /></FormField>
                                    <FormField label="Fecha de aplicación" error={vaccineForm.errors.administered_at}><Input type="date" value={vaccineForm.data.administered_at} onChange={(event) => vaccineForm.setData('administered_at', event.target.value)} required /></FormField>
                                    <FormField label="Producto de inventario (opcional)" error={vaccineForm.errors.product_id}><select className="h-9 rounded-md border bg-background px-3 text-sm" value={vaccineForm.data.product_id} onChange={(event) => vaccineForm.setData('product_id', event.target.value)}><option value="">No vinculado</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></FormField>
                                    <FormField label="Lote" error={vaccineForm.errors.lot_number}><Input value={vaccineForm.data.lot_number} onChange={(event) => vaccineForm.setData('lot_number', event.target.value)} maxLength={80} /></FormField>
                                    <FormField label="Próxima dosis" error={vaccineForm.errors.next_due_at}><Input type="date" min={vaccineForm.data.administered_at} value={vaccineForm.data.next_due_at} onChange={(event) => vaccineForm.setData('next_due_at', event.target.value)} /></FormField>
                                    <AppointmentSelect appointments={appointments} value={vaccineForm.data.appointment_id} onChange={(value) => vaccineForm.setData('appointment_id', value)} error={vaccineForm.errors.appointment_id} />
                                    <DoctorSelect doctors={doctors} value={vaccineForm.data.veterinarian_id} onChange={(value) => vaccineForm.setData('veterinarian_id', value)} error={vaccineForm.errors.veterinarian_id} />
                                    <FormField label="Observaciones" error={vaccineForm.errors.notes}><textarea className="min-h-20 rounded-md border bg-background px-3 py-2 text-sm" value={vaccineForm.data.notes} onChange={(event) => vaccineForm.setData('notes', event.target.value)} /></FormField>
                                    <div className="flex items-end"><Button disabled={vaccineForm.processing}>Guardar vacuna</Button></div>
                                </form>
                            </RecordPanel>}
                            {vaccinations.map((vaccination) => <VaccinationCard key={vaccination.id} vaccination={vaccination} />)}
                            {!vaccinations.length && <EmptyState icon={<Syringe className="size-6" />} title="Sin vacunas registradas" detail={canRecord ? 'Registra una aplicación para iniciar el control de refuerzos.' : 'El veterinario todavía no ha agregado vacunas.'} />}
                        </section>}

                        {activeTab === 'citas' && <section className="space-y-3" role="tabpanel">
                            {appointments.map((appointment) => <article key={appointment.id} className="rounded-xl border bg-card p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold">{appointment.service.name}</p><p className="mt-1 text-sm text-muted-foreground">{dateLabel(appointment.starts_at)}{appointment.veterinarian ? ` · ${appointment.veterinarian.name}` : ' · Veterinario por asignar'}</p>{appointment.reason && <p className="mt-2 text-sm">Motivo: {appointment.reason}</p>}</div><span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{appointment.status_label}</span></div></article>)}
                            {!appointments.length && <EmptyState icon={<CalendarDays className="size-6" />} title="Sin citas" detail="Las citas de esta mascota aparecerán aquí." />}
                        </section>}
                    </main>

                    <aside className="h-fit rounded-2xl border bg-card p-4 shadow-sm xl:sticky xl:top-5">
                        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Próximos controles</h2><Clock3 className="size-4 text-muted-foreground" /></div>
                        <div className="mt-3 space-y-2">
                            {upcoming.map((item) => <div key={item.id} className="rounded-xl bg-muted/40 p-3"><div className="flex items-start gap-2"><span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg ${item.type === 'vaccination' ? 'bg-amber-100 text-amber-800' : 'bg-violet-100 text-violet-800'}`}>{item.type === 'vaccination' ? <Syringe className="size-3.5" /> : <CalendarDays className="size-3.5" />}</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold leading-snug">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{dateLabel(item.date)}{item.doctor ? ` · ${item.doctor}` : ''}</p><span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${item.status === 'Vencida' ? 'bg-rose-100 text-rose-800' : item.status === 'Vence hoy' || item.status === 'Mañana' ? 'bg-amber-100 text-amber-900' : 'bg-teal-100 text-teal-800'}`}>{item.status}</span></div></div></div>)}
                            {!upcoming.length && <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No hay vacunas por vencer ni citas próximas.</p>}
                        </div>
                        <Button asChild variant="outline" className="mt-4 w-full"><Link href="/appointments">Ver agenda</Link></Button>
                    </aside>
                </div>
            </div>
        </>
    );
}

function HistoryCard({ item }: { item: HistoryEvent }) {
    const config = item.type === 'vaccination'
        ? { icon: <Syringe className="size-4" />, style: 'bg-blue-100 text-blue-800', label: 'Vacuna' }
        : item.type === 'consultation'
            ? { icon: <ClipboardPlus className="size-4" />, style: 'bg-teal-100 text-teal-800', label: 'Consulta' }
            : { icon: <CalendarDays className="size-4" />, style: 'bg-violet-100 text-violet-800', label: 'Cita' };

    return <article className="relative grid gap-3 pl-6 sm:grid-cols-[96px_minmax(0,1fr)] sm:pl-0"><div className="absolute bottom-0 left-2 top-0 border-l border-slate-200 sm:hidden" /><div className="text-xs font-medium text-muted-foreground sm:pt-4 sm:text-right">{dateLabel(item.date)}</div><div className="relative rounded-xl border bg-card p-4 shadow-sm"><span className={`absolute -left-[18px] top-5 hidden size-3 rounded-full border-2 border-background sm:block ${config.style.split(' ')[0]}`} /><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${config.style}`}>{config.icon}{config.label}</span></p><h3 className="mt-2 font-semibold">{item.title}</h3>{item.description && <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>}</div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">{item.status}</span></div>{item.details.length > 0 && <ul className="mt-3 space-y-1 text-sm text-muted-foreground">{item.details.map((detail, index) => <li key={index}>{detail}</li>)}</ul>}{item.measurements.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{item.measurements.map((measurement) => <span key={measurement} className="rounded-md bg-muted px-2 py-1 text-xs">{measurement}</span>)}</div>}<p className="mt-3 text-xs text-muted-foreground">{item.doctor ? `Dr./Dra. ${item.doctor}` : 'Profesional por asignar'}</p></div></article>;
}

function ClinicalCard({ record }: { record: ClinicalRecord }) {
    return <article className="rounded-xl border bg-card p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold">{record.reason}</p><p className="mt-1 text-xs text-muted-foreground">{dateLabel(record.recorded_at)} · {record.veterinarian?.name || 'Profesional por asignar'}</p></div><ClipboardPlus className="size-4 text-teal-700" /></div>{record.diagnosis && <p className="mt-3 text-sm"><strong>Diagnóstico:</strong> {record.diagnosis}</p>}{record.treatment && <p className="mt-2 text-sm"><strong>Tratamiento:</strong> {record.treatment}</p>}{record.notes && <p className="mt-2 text-sm text-muted-foreground">{record.notes}</p>}<div className="mt-3 flex flex-wrap gap-2">{record.weight_kg && <Metric>{record.weight_kg} kg</Metric>}{record.temperature_c && <Metric>{record.temperature_c} °C</Metric>}{record.heart_rate_bpm && <Metric>{record.heart_rate_bpm} lpm</Metric>}{record.respiratory_rate_bpm && <Metric>{record.respiratory_rate_bpm} rpm</Metric>}</div></article>;
}

function VaccinationCard({ vaccination }: { vaccination: Vaccination }) {
    return <article className="rounded-xl border bg-card p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold">{vaccination.vaccine_name}</p><p className="mt-1 text-xs text-muted-foreground">Aplicada el {dateLabel(vaccination.administered_at, false)} · {vaccination.veterinarian?.name || 'Profesional por asignar'}</p></div><span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800"><Check className="size-3.5" />Aplicada</span></div><div className="mt-3 flex flex-wrap gap-2">{vaccination.product && <Metric>Producto: {vaccination.product.name}</Metric>}{vaccination.lot_number && <Metric>Lote: {vaccination.lot_number}</Metric>}{vaccination.next_due_at && <Metric>Refuerzo: {dateLabel(vaccination.next_due_at, false)}</Metric>}</div>{vaccination.notes && <p className="mt-3 text-sm text-muted-foreground">{vaccination.notes}</p>}</article>;
}

function RecordPanel({ title, detail, icon, children }: { title: string; detail: string; icon: ReactNode; children: ReactNode }) {
    return <section className="rounded-xl border bg-card p-4"><div className="mb-4 flex items-start gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-teal-100 text-teal-800">{icon}</span><div><h2 className="font-semibold">{title}</h2><p className="text-sm text-muted-foreground">{detail}</p></div></div>{children}</section>;
}

function FormField({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return <div className="grid content-start gap-2"><Label>{label}</Label>{children}<InputError message={error} /></div>;
}

function DoctorSelect({ doctors, value, onChange, error }: { doctors: Doctor[]; value: string; onChange: (value: string) => void; error?: string }) {
    return <FormField label="Veterinario responsable" error={error}><select className="h-9 rounded-md border bg-background px-3 text-sm" value={value} onChange={(event) => onChange(event.target.value)}><option value="">Sin asignar</option>{doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}</select></FormField>;
}

function AppointmentSelect({ appointments, value, onChange, error }: { appointments: Appointment[]; value: string; onChange: (value: string) => void; error?: string }) {
    return <FormField label="Cita relacionada (opcional)" error={error}><select className="h-9 rounded-md border bg-background px-3 text-sm" value={value} onChange={(event) => onChange(event.target.value)}><option value="">Sin cita vinculada</option>{appointments.map((appointment) => <option key={appointment.id} value={appointment.id}>{dateLabel(appointment.starts_at)} · {appointment.service.name}</option>)}</select></FormField>;
}

function Metric({ children }: { children: ReactNode }) {
    return <span className="rounded-md bg-muted px-2 py-1 text-xs">{children}</span>;
}

function EmptyState({ icon, title, detail }: { icon: ReactNode; title: string; detail: string }) {
    return <div className="rounded-xl border border-dashed bg-card p-8 text-center"><div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">{icon}</div><h3 className="mt-3 font-semibold">{title}</h3><p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{detail}</p></div>;
}
