import { Head, Link } from '@inertiajs/react';
import { CalendarDays, Clock3, MapPin, MessageCircle, PawPrint, Phone, ShieldPlus, Stethoscope } from 'lucide-react';
import type { ReactNode } from 'react';

type Clinic = { name: string; address: string; phone: string; emergency: string; openingHours: { weekday: { open: string; close: string }; sunday: { open: string; close: string } }; services: string[] };

export default function ClinicIndex({ clinic }: { clinic: Clinic }) {
    const phoneDigits = clinic.phone.replaceAll(' ', '');
    const addressUrl = `https://maps.google.com/?q=${encodeURIComponent(clinic.address)}`;
    return (
        <>
            <Head title="La clínica" />
            <div className="space-y-7 p-4 md:p-8">
                <header className="rounded-3xl bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-500 p-7 text-white shadow-sm md:p-10"><div className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><PawPrint className="size-7" /></div><p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-teal-100">Cuidamos a quienes te hacen feliz</p><h1 className="mt-2 text-3xl font-bold md:text-4xl">{clinic.name}</h1><p className="mt-3 max-w-2xl text-teal-50">Amor, salud y bienestar para tu mascota. Conoce nuestros servicios y contáctanos para coordinar su atención.</p><Link href="/appointments" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 shadow-sm hover:bg-teal-50"><CalendarDays className="size-4" /> Reservar una cita</Link></header>

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <InfoCard icon={<MapPin />} title="Ubicación"><p>{clinic.address}</p><a className="mt-3 inline-block font-semibold text-teal-700 hover:underline" href={addressUrl} target="_blank" rel="noreferrer">Ver en el mapa ↗</a></InfoCard>
                    <InfoCard icon={<Clock3 />} title="Horario de atención"><p>Lunes a sábado</p><p className="font-semibold">{clinic.openingHours.weekday.open} – {clinic.openingHours.weekday.close}</p><p className="mt-2">Domingos</p><p className="font-semibold">{clinic.openingHours.sunday.open} – {clinic.openingHours.sunday.close}</p></InfoCard>
                    <InfoCard icon={<MessageCircle />} title="Consultas y reservas"><p>Escríbenos por WhatsApp o llámanos.</p><a className="mt-3 inline-flex items-center gap-2 font-semibold text-teal-700 hover:underline" href={`https://wa.me/51${phoneDigits}`} target="_blank" rel="noreferrer"><MessageCircle className="size-4" /> {clinic.phone}</a></InfoCard>
                    <InfoCard icon={<ShieldPlus />} title="Emergencias"><p>Para orientación de emergencia, comunícate con la clínica.</p><a className="mt-3 inline-flex items-center gap-2 font-semibold text-rose-700 hover:underline" href={`tel:+51${clinic.emergency.replaceAll(' ', '')}`}><Phone className="size-4" /> {clinic.emergency}</a></InfoCard>
                    <div className="rounded-2xl border bg-card p-5 shadow-sm md:col-span-2"><div className="mb-4 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-pink-100 text-pink-700"><Stethoscope className="size-5" /></div><div><h2 className="font-semibold">Nuestros servicios</h2><p className="text-sm text-muted-foreground">Para perros y gatos.</p></div></div><div className="flex flex-wrap gap-2">{clinic.services.map((service) => <span key={service} className="rounded-full bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-900">{service}</span>)}</div></div>
                </section>
                <p className="text-xs text-muted-foreground">Los horarios y teléfonos se pueden configurar en el archivo de entorno del proyecto.</p>
            </div>
        </>
    );
}

function InfoCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
    return <article className="rounded-2xl border bg-card p-5 shadow-sm"><div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800">{icon}</div><h2 className="font-semibold">{title}</h2><div className="mt-2 text-sm text-muted-foreground">{children}</div></article>;
}
