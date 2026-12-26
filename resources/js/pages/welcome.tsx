import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    CalendarDays,
    Cat,
    ChevronLeft,
    ChevronRight,
    Clock3,
    ExternalLink,
    HeartPulse,
    MapPin,
    MessageCircle,
    PawPrint,
    Phone,
    ShieldPlus,
    Stethoscope,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

type PublicService = {
    id: number | string;
    name: string;
    description: string | null;
    duration_minutes: number | null;
    price: string | number | null;
};

type Props = {
    auth: { user: { name: string; role: string } | null };
    clinic: { name: string; address: string; phone: string; emergency: string };
    openingHours: {
        weekday: { open: string; close: string };
        sunday: { open: string; close: string };
    };
    services: PublicService[];
};

const serviceIcons = [Stethoscope, ShieldPlus, HeartPulse, PawPrint, Cat];
const wellnessCards = [
    { image: '/images/guia-consulta-veterinaria.png', alt: 'Pieza informativa sobre consulta veterinaria', title: 'Consulta veterinaria', text: 'Conoce los servicios y coordina la atención de tu mascota.' },
    { image: '/images/guia-prevencion.png', alt: 'Infografía informativa de vacunas y desparasitación para perros y gatos', title: 'Vacunas y desparasitación', text: 'Material de referencia. El calendario y la frecuencia se confirman con el equipo veterinario para cada mascota.' },
    { image: '/images/guia-salud-articular.png', alt: 'Pieza informativa sobre salud articular en perros y gatos', title: 'Salud articular', text: 'Imagen informativa, no diagnóstica. Consulta al veterinario ante dudas o molestias.' },
    { image: '/images/promo-bano-corte.png', alt: 'Afiche promocional de baño y corte para perros y gatos', title: 'Baño y corte', text: 'El afiche muestra precios promocionales. Confirma la tarifa vigente según el tamaño y las necesidades de tu mascota.' },
    { image: '/images/promo-internamiento.png', alt: 'Afiche informativo sobre el servicio de internamiento veterinario', title: 'Internamiento veterinario', text: 'La clínica confirma disponibilidad, indicación y tarifa vigente para cada paciente.' },
    { image: '/images/atencion-emergencias.png', alt: 'Afiche de atención veterinaria de emergencia y teléfono de contacto', title: 'Atención de emergencia', text: 'Para coordinar una atención urgente, comunícate al número de emergencia de la clínica.' },
];

export default function Welcome() {
    const { auth, clinic, openingHours, services } = usePage<Props>().props;
    const [activeWellness, setActiveWellness] = useState(0);
    const serviceHighlights = services.length > 0
        ? services.map((service) => service.name)
        : ['Consulta veterinaria', 'Vacunación', 'Baño y corte', 'Internamiento', 'Laboratorio', 'Tratamiento'];
    const isClient = auth.user?.role === 'client';
    const isStaff = Boolean(auth.user && !isClient);
    const clientStart = isClient ? '/appointments' : '/register';
    const clientAccount = isClient ? '/dashboard' : '/register';
    const staffAccess = isStaff ? '/dashboard' : '/login';
    const phoneDigits = clinic.phone.replace(/\D/g, '');
    const emergencyDigits = clinic.emergency.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/51${phoneDigits}`;
    const mapUrl = `https://maps.google.com/?q=${encodeURIComponent(clinic.address)}`;

    function moveWellness(direction: number) {
        setActiveWellness((current) => Math.max(0, Math.min(wellnessCards.length - 1, current + direction)));
    }

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = window.setInterval(() => {
            setActiveWellness((current) => (current + 1) % wellnessCards.length);
        }, 6500);
        return () => window.clearInterval(timer);
    }, []);

    return (
        <>
            <Head title="Atención veterinaria para tu mascota" />
            <main className="min-h-screen overflow-hidden bg-[#fbfaf7] text-[#183532]">
                <header className="sticky top-0 z-30 border-b border-[#e8eeea] bg-white/95 backdrop-blur">
                    <div className="hidden border-b border-white/10 bg-[#173e38] text-white sm:block">
                        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 text-xs md:px-8">
                            <span className="inline-flex items-center gap-2 text-white/85"><MapPin className="size-3.5 text-[#f2a0ad]" />{clinic.address}</span>
                            <div className="flex items-center gap-5"><span className="inline-flex items-center gap-2 text-white/85"><Clock3 className="size-3.5 text-[#f2a0ad]" />Lun–sáb · {openingHours.weekday.open}–{openingHours.weekday.close}</span><a href={`tel:+51${phoneDigits}`} className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#f7bcc5]"><Phone className="size-3.5 text-[#f2a0ad]" />{clinic.phone}</a></div>
                        </div>
                    </div>
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 md:px-8">
                        <a href="#inicio" className="flex shrink-0 items-center gap-3" aria-label={`${clinic.name}, inicio`}>
                            <img src="/images/peppa-pets-logo.png" alt="Logo de Peppa Pet’s" className="size-14 rounded-xl bg-white object-contain" />
                            <span className="font-bold leading-tight text-[#123c37]">Peppa Pet’s<span className="mt-1 hidden text-[11px] font-medium tracking-wide text-slate-500 sm:block">CLÍNICA VETERINARIA</span></span>
                        </a>

                        <nav aria-label="Navegación principal" className="hidden items-center gap-7 text-sm font-semibold text-slate-600 lg:flex">
                            <a className="transition hover:text-teal-800" href="#inicio">Inicio</a>
                            <a className="transition hover:text-teal-800" href="#servicios">Servicios</a>
                            <a className="transition hover:text-teal-800" href="#cuidados">Cuidados</a>
                            <a className="transition hover:text-teal-800" href="#como-funciona">Cómo funciona</a>
                            <a className="transition hover:text-teal-800" href="#contacto">Contacto</a>
                        </nav>

                        <div className="flex shrink-0 items-center gap-2">
                            <Link href={staffAccess} aria-label={isStaff ? 'Panel del personal' : 'Acceso del personal'} className="inline-flex rounded-xl px-2 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-teal-800 sm:px-3 sm:text-sm">
                                <span className="sm:hidden">Personal</span><span className="hidden sm:inline">{isStaff ? 'Panel del personal' : 'Acceso del personal'}</span>
                            </Link>
                            <Link href={clientStart} className="inline-flex items-center gap-1 rounded-xl bg-[#d96575] px-2.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#c95667] sm:gap-2 sm:px-4 sm:text-sm">
                                <CalendarDays className="hidden size-4 sm:block" /><span className="sm:hidden">Cita</span><span className="hidden sm:inline">Agendar una cita</span> <ArrowRight className="size-3.5 sm:size-4" />
                            </Link>
                        </div>
                    </div>
                </header>

                <section id="inicio" className="relative isolate overflow-hidden bg-[#fbfaf7]">
                    <div aria-hidden="true" className="absolute -right-40 -top-48 -z-10 size-[40rem] rounded-full bg-[#dff2e9] blur-3xl" />
                    <div aria-hidden="true" className="absolute -left-40 top-56 -z-10 size-80 rounded-full bg-[#fde8e7] blur-3xl" />
                    <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-12 md:px-8 md:pb-20 md:pt-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pt-20">
                        <div className="max-w-2xl">
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-700 inline-flex items-center gap-2 rounded-full border border-[#d7e9df] bg-white/90 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.13em] text-[#25675a] shadow-sm">
                                <HeartPulse className="size-4 text-[#da6b77]" /> Cuidado cercano, todos los días
                            </div>
                            <h1 className="animate-in fade-in slide-in-from-bottom-4 duration-700 mt-6 text-[2.65rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-[#173b36] sm:text-5xl lg:text-[3.65rem]">
                                Una vida más sana para quien <span className="text-[#d56878]">te acompaña.</span>
                            </h1>
                            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                                Atención veterinaria para perros y gatos en Jicamarca. Conoce nuestros servicios y solicita la cita de tu mascota desde el portal de clientes.
                            </p>
                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                <Link href={clientStart} className="inline-flex items-center gap-2 rounded-xl bg-[#d96575] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#d96575]/20 transition hover:-translate-y-0.5 hover:bg-[#c95667]">
                                    <CalendarDays className="size-4" /> Solicitar una cita <ArrowRight className="size-4" />
                                </Link>
                                <a href="#servicios" className="inline-flex items-center gap-2 rounded-xl border border-[#d8e3dd] bg-white px-5 py-3.5 text-sm font-bold text-[#24594f] transition hover:border-teal-300 hover:bg-teal-50">Conocer servicios</a>
                            </div>
                            <p className="mt-4 text-sm text-slate-500">¿Ya tienes una cuenta? <Link href="/login" className="font-bold text-[#0f766e] underline decoration-[#b8d9ce] underline-offset-4 hover:text-teal-900">Inicia sesión</Link></p>
                            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 border-t border-[#e0e9e3] pt-6 text-sm text-slate-600">
                                <span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-teal-700" /> Lun–sáb · {openingHours.weekday.open}–{openingHours.weekday.close}</span>
                                <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-teal-700" /> Jicamarca</span>
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-[35rem] lg:mr-1">
                            <div className="absolute -inset-3 rounded-[2.4rem] bg-gradient-to-br from-[#cde8dc] via-[#e5f4ec] to-[#f8dfe1] opacity-80 blur-md" />
                            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-[0_30px_80px_-38px_rgba(22,71,59,.36)] backdrop-blur-sm sm:p-5">
                                <div className="relative min-h-[25rem] overflow-hidden rounded-[1.55rem] bg-gradient-to-br from-[#c8e5d7] via-[#eff4e9] to-[#f4d9da] p-6 sm:min-h-[28rem] sm:p-8">
                                    <div aria-hidden="true" className="absolute -right-12 top-5 size-48 rounded-full border-[26px] border-white/25" />
                                    <div aria-hidden="true" className="absolute -bottom-24 -left-16 size-72 rounded-full bg-[#f6c7c7]/40" />
                                    <div className="relative flex items-start justify-between gap-4">
                                        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#47756a]">Peppa Pet’s</p><h2 className="mt-2 max-w-[13rem] text-2xl font-extrabold leading-tight text-[#193c36] sm:text-3xl">Cuidamos a cada compañero</h2></div>
                                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-teal-700 shadow-sm"><PawPrint className="size-6" /></span>
                                    </div>
                                    <div className="relative mt-8 grid grid-cols-2 gap-3">
                                        <article className="rounded-2xl border border-white/80 bg-white/90 p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"><span className="flex size-9 items-center justify-center rounded-xl bg-[#e5f3ec] text-teal-700"><Stethoscope className="size-4" /></span><h3 className="mt-3 text-sm font-bold text-[#21423c]">Consulta veterinaria</h3><p className="mt-1 text-xs leading-5 text-slate-500">Atención para perros y gatos</p></article>
                                        <article className="rounded-2xl border border-white/80 bg-white/90 p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"><span className="flex size-9 items-center justify-center rounded-xl bg-[#fcebed] text-[#c65d70]"><ShieldPlus className="size-4" /></span><h3 className="mt-3 text-sm font-bold text-[#21423c]">Prevención y cuidado</h3><p className="mt-1 text-xs leading-5 text-slate-500">Servicios para su bienestar</p></article>
                                    </div>
                                    <div className="relative mt-3 flex items-center gap-3 rounded-2xl bg-[#163b36] p-4 text-white shadow-lg">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10"><MapPin className="size-5 text-[#bde8d9]" /></span>
                                        <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#bde8d9]">Estamos en Jicamarca</p><p className="mt-1 truncate text-xs text-white/80">{clinic.address}</p></div>
                                        <span className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-2xl border-4 border-[#e8f2ec] bg-[#edc95b] text-[#7a5a18] shadow-lg"><PawPrint className="size-5" /></span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-4 px-2 pb-1 pt-4 sm:px-3">
                                    <p className="text-xs font-semibold text-slate-600">Tu mascota, en buenas manos.</p>
                                    <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"><MessageCircle className="size-4" /> Escríbenos</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section aria-label="Atención de la clínica" className="border-y border-[#e8eeea] bg-white">
                    <div className="mx-auto grid max-w-7xl gap-3 px-5 py-5 sm:grid-cols-3 sm:gap-0 md:px-8">
                        <TrustPoint icon={<PawPrint className="size-5" />} title="Perros y gatos" text="Atención para tus compañeros de casa." />
                        <TrustPoint icon={<CalendarDays className="size-5" />} title="Solicita en línea" text="Registra tu mascota y envía la cita." />
                        <TrustPoint icon={<BadgeCheck className="size-5" />} title="Seguimiento desde tu cuenta" text="Consulta el estado de tus citas." />
                    </div>
                </section>

                <section aria-label="Servicios destacados" className="overflow-hidden bg-[#0f766e] text-white">
                    <div className="mx-auto flex max-w-7xl items-center gap-5 px-5 py-4 md:px-8">
                        <span className="hidden shrink-0 text-xs font-extrabold uppercase tracking-[.18em] text-[#c7eee1] sm:block">Nuestros servicios</span>
                        <div className="service-marquee min-w-0 flex-1">
                            <div className="service-marquee-track">
                                {[...serviceHighlights, ...serviceHighlights].map((name, index) => (
                                    <span key={`${name}-${index}`} aria-hidden={index >= serviceHighlights.length} className="inline-flex shrink-0 items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
                                        <PawPrint className="size-4 text-[#ffd6dc]" />{name}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <a href="#servicios" className="hidden shrink-0 items-center gap-1 text-sm font-bold text-white underline decoration-white/40 underline-offset-4 transition hover:text-[#ffd6dc] md:inline-flex">Ver catálogo <ArrowRight className="size-4" /></a>
                    </div>
                </section>

                <section id="servicios" className="scroll-mt-24 px-5 py-16 md:px-8 md:py-20">
                    <div className="mx-auto max-w-7xl">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                            <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Lo que hacemos</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#173b36] sm:text-4xl">Servicios para su bienestar</h2><p className="mt-3 text-slate-600">Revisa las opciones disponibles y solicita la atención que necesita tu mascota.</p></div>
                            <Link href={clientStart} className="inline-flex items-center gap-2 self-start text-sm font-bold text-teal-700 hover:underline sm:self-auto">Solicitar una cita <ArrowRight className="size-4" /></Link>
                        </div>
                        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {services.map((service, index) => {
                                const Icon = serviceIcons[index % serviceIcons.length];
                                return (
                                    <article key={service.id} className="group animate-in fade-in slide-in-from-bottom-3 duration-500 rounded-2xl border border-[#e4ebe6] bg-white p-5 shadow-[0_8px_28px_-22px_rgba(20,60,50,.35)] transition duration-300 hover:-translate-y-1.5 hover:border-[#b7d8cc] hover:shadow-[0_24px_48px_-28px_rgba(20,60,50,.4)]">
                                        <div className="flex items-start justify-between gap-4"><span className={`flex size-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110 ${index % 2 === 0 ? 'bg-[#e5f3ec] text-[#147568]' : 'bg-[#fcebed] text-[#c65d70]'}`}><Icon className="size-5" /></span>{service.duration_minutes ? <span className="rounded-full bg-[#f5f7f4] px-2.5 py-1 text-xs font-semibold text-slate-500">{service.duration_minutes} min</span> : null}</div>
                                        <h3 className="mt-4 text-lg font-bold text-[#21423c]">{service.name}</h3>
                                        <p className="mt-2 min-h-10 text-sm leading-6 text-slate-600">{service.description || 'Consulta con nuestro equipo para conocer el alcance y la disponibilidad de este servicio.'}</p>
                                        <div className="mt-5 flex items-center justify-between border-t border-[#edf0ed] pt-4"><span className="text-sm font-semibold text-slate-500">{service.price !== null && Number(service.price) > 0 ? `Desde ${formatPrice(Number(service.price))}` : 'Precio por consultar'}</span><Link href={clientStart} aria-label={`Consultar o solicitar ${service.name}`} className="flex size-9 items-center justify-center rounded-full bg-[#edf6f1] text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white"><ArrowRight className="size-4" /></Link></div>
                                    </article>
                                );
                            })}
                            {services.length === 0 && <p className="rounded-2xl border border-dashed border-[#cbd9d0] p-8 text-center text-sm text-slate-600 sm:col-span-2 xl:col-span-3">Estamos actualizando el catálogo. Escríbenos para consultar los servicios disponibles.</p>}
                        </div>
                    </div>
                </section>

                <section id="cuidados" className="scroll-mt-24 bg-[#f2f7f3] px-5 py-16 md:px-8 md:py-20">
                    <div className="mx-auto max-w-7xl">
                        <div className="flex flex-wrap items-end justify-between gap-5">
                            <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Peppa Pet’s comparte</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#173b36] sm:text-4xl">Cuidado y bienestar</h2><p className="mt-3 text-slate-600">Conoce nuestra atención y algunos temas de salud para conversar con el equipo veterinario.</p></div>
                            <div className="flex items-center gap-2">
                                <span className="mr-2 text-sm font-semibold text-slate-500" aria-live="polite">{activeWellness + 1} / {wellnessCards.length}</span>
                                <button type="button" aria-label="Imagen anterior" disabled={activeWellness === 0} onClick={() => moveWellness(-1)} className="flex size-10 items-center justify-center rounded-full border border-[#cadbd0] bg-white text-[#155f53] shadow-sm transition hover:bg-[#e4f2ea] disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft className="size-5" /></button>
                                <button type="button" aria-label="Imagen siguiente" disabled={activeWellness === wellnessCards.length - 1} onClick={() => moveWellness(1)} className="flex size-10 items-center justify-center rounded-full border border-[#cadbd0] bg-white text-[#155f53] shadow-sm transition hover:bg-[#e4f2ea] disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight className="size-5" /></button>
                            </div>
                        </div>
                        <div className="mt-8 overflow-hidden rounded-3xl border border-[#dfe9e2] bg-white shadow-[0_18px_50px_-35px_rgba(20,60,50,.5)]" aria-label="Galería de cuidado y bienestar" aria-roledescription="carrusel">
                            <div key={wellnessCards[activeWellness].title} className="grid animate-in fade-in duration-300 lg:grid-cols-[1.2fr_.8fr]">
                                <div className="flex min-h-[300px] items-center justify-center bg-[#f8fbf8] p-3 sm:min-h-[390px] sm:p-5 lg:min-h-[500px]">
                                    <img src={wellnessCards[activeWellness].image} alt={wellnessCards[activeWellness].alt} className="max-h-[500px] w-full rounded-2xl object-contain" />
                                </div>
                                <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
                                    <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Peppa Pet’s · Cuidado y bienestar</p>
                                    <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#173b36] sm:text-3xl">{wellnessCards[activeWellness].title}</h3>
                                    <p className="mt-4 leading-7 text-slate-600">{wellnessCards[activeWellness].text}</p>
                                    <a href="#contacto" className="mt-7 inline-flex w-fit items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-800">Consultar con la clínica <ArrowRight className="size-4" /></a>
                                </div>
                            </div>
                        </div>
                        <div className="mt-3 flex justify-center gap-2" aria-label="Elegir imagen del carrusel">
                            {wellnessCards.map((card, index) => <button key={card.title} type="button" aria-label={`Mostrar ${card.title}`} aria-current={activeWellness === index ? 'true' : undefined} onClick={() => setActiveWellness(index)} className={`h-2.5 rounded-full transition-all ${activeWellness === index ? 'w-7 bg-teal-700' : 'w-2.5 bg-[#b5cfc2] hover:bg-teal-500'}`} />)}
                        </div>
                    </div>
                </section>

                <section id="como-funciona" className="scroll-mt-24 bg-[#eef5ef] px-5 py-16 md:px-8 md:py-20">
                    <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
                        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Tu portal de cliente</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#173b36] sm:text-4xl">Agenda en unos pasos</h2><p className="mt-4 max-w-lg leading-7 text-slate-600">Crea tu cuenta para registrar a tu mascota y enviar una solicitud de cita. La clínica revisará el horario y te confirmará la atención.</p><Link href={clientAccount} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800">Entrar al portal de clientes <ArrowRight className="size-4" /></Link></div>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <StepCard number="01" title="Crea tu cuenta" text="Ingresa tus datos para acceder al portal." icon={<BadgeCheck className="size-5" />} />
                            <StepCard number="02" title="Registra tu mascota" text="Guarda sus datos básicos en Mis mascotas." icon={<PawPrint className="size-5" />} />
                            <StepCard number="03" title="Solicita una cita" text="Elige mascota, servicio y horario." icon={<CalendarDays className="size-5" />} />
                        </div>
                    </div>
                </section>

                <section aria-labelledby="redes-title" className="px-5 py-14 md:px-8 md:py-16">
                    <div className="mx-auto flex max-w-7xl flex-col gap-5 rounded-[1.75rem] border border-[#e3ebe5] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between md:p-8">
                        <div className="max-w-2xl">
                            <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Peppa Pet’s en redes</p>
                            <h2 id="redes-title" className="mt-2 text-2xl font-extrabold text-[#173b36]">Mira nuestras publicaciones en TikTok</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">Conoce fotos y novedades de la clínica desde el perfil oficial.</p>
                        </div>
                        <a href="https://www.tiktok.com/@clinicavetpeppapets" target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#173e38] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#24594f]">
                            Ver perfil de TikTok <ExternalLink className="size-4" />
                        </a>
                    </div>
                </section>

                <section id="contacto" className="scroll-mt-24 px-5 py-16 md:px-8 md:py-20">
                    <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1.1fr_.9fr]">
                        <div className="rounded-[1.75rem] bg-[#173e38] p-7 text-white shadow-lg md:p-9">
                            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#b8e7d7]">Estamos para ayudarte</p><h2 className="mt-3 text-3xl font-extrabold">Conversemos sobre tu mascota.</h2><p className="mt-3 max-w-xl leading-7 text-white/75">Si tienes una consulta antes de solicitar una cita, puedes escribirnos o llamarnos.</p>
                            <div className="mt-7 flex flex-wrap gap-3"><a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#155b50] transition hover:bg-[#eff8f2]"><MessageCircle className="size-4" /> WhatsApp · {clinic.phone}</a><a href={`tel:+51${emergencyDigits}`} className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/10"><Phone className="size-4" /> Emergencias · {clinic.emergency}</a></div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <article className="rounded-[1.5rem] border border-[#e3ebe5] bg-white p-6"><span className="flex size-10 items-center justify-center rounded-xl bg-[#e5f3ec] text-teal-700"><MapPin className="size-5" /></span><h3 className="mt-4 font-bold text-[#21423c]">Ubicación</h3><p className="mt-2 text-sm leading-6 text-slate-600">{clinic.address}</p><a href={mapUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-teal-700 hover:underline">Abrir mapa <ArrowRight className="size-4" /></a></article>
                            <article className="rounded-[1.5rem] border border-[#e3ebe5] bg-white p-6"><span className="flex size-10 items-center justify-center rounded-xl bg-[#fcebed] text-[#c65d70]"><Clock3 className="size-5" /></span><h3 className="mt-4 font-bold text-[#21423c]">Horario de atención</h3><p className="mt-2 text-sm text-slate-600">Lunes a sábado</p><p className="text-sm font-bold text-[#21423c]">{openingHours.weekday.open}–{openingHours.weekday.close}</p><p className="mt-3 text-sm text-slate-600">Domingos</p><p className="text-sm font-bold text-[#21423c]">{openingHours.sunday.open}–{openingHours.sunday.close}</p></article>
                        </div>
                    </div>
                </section>

                <section className="px-5 pb-16 md:px-8 md:pb-20">
                    <div className="mx-auto max-w-7xl rounded-[1.75rem] border border-[#e3ebe5] bg-white px-6 py-8 md:flex md:items-center md:justify-between md:gap-8 md:px-9">
                        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Preguntas frecuentes</p><h2 className="mt-2 text-2xl font-extrabold text-[#173b36]">Antes de tu primera visita</h2></div>
                        <div className="mt-5 grid flex-1 gap-3 md:mt-0 md:grid-cols-2">
                            <details className="group rounded-xl bg-[#f5f8f5] p-4"><summary className="cursor-pointer list-none font-bold text-[#21423c]">¿Cómo solicito una cita?</summary><p className="mt-2 text-sm leading-6 text-slate-600">Crea una cuenta, registra a tu mascota y envía tu solicitud desde Citas. La clínica revisará el horario para confirmarlo.</p></details>
                            <details className="group rounded-xl bg-[#f5f8f5] p-4"><summary className="cursor-pointer list-none font-bold text-[#21423c]">¿Qué datos necesito para registrar a mi mascota?</summary><p className="mt-2 text-sm leading-6 text-slate-600">Para comenzar, solo necesitas su nombre y especie. Puedes completar otros datos opcionales cuando los tengas.</p></details>
                        </div>
                    </div>
                </section>

                <footer className="border-t border-[#e3ebe5] bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 md:flex-row md:items-center md:justify-between md:px-8">
                        <div className="flex items-center gap-3"><img src="/images/peppa-pets-logo.png" alt="Logo de Peppa Pet’s" className="size-12 rounded-lg bg-white object-contain" /><div><p className="font-bold text-[#173b36]">{clinic.name}</p><p className="mt-1 text-xs text-slate-500">{clinic.address}</p></div></div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-slate-600"><a href="#servicios" className="hover:text-teal-800">Servicios</a><Link href={clientAccount} className="hover:text-teal-800">Portal de clientes</Link><Link href={staffAccess} className="hover:text-teal-800">Acceso del personal</Link><a href={`tel:+51${phoneDigits}`} className="hover:text-teal-800">{clinic.phone}</a></div>
                    </div>
                </footer>
            </main>
        </>
    );
}

function TrustPoint({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
    return <div className="flex items-center gap-3 px-2 sm:px-5 sm:first:pl-0 sm:last:pr-0"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6f1] text-teal-700">{icon}</span><div><p className="text-sm font-bold text-[#21423c]">{title}</p><p className="mt-0.5 text-xs leading-5 text-slate-500">{text}</p></div></div>;
}

function StepCard({ number, title, text, icon }: { number: string; title: string; text: string; icon: ReactNode }) {
    return <article className="rounded-2xl border border-[#dfe9e2] bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-xs font-extrabold tracking-[.16em] text-[#d96575]">{number}</span><span className="flex size-9 items-center justify-center rounded-xl bg-[#edf6f1] text-teal-700">{icon}</span></div><h3 className="mt-5 font-bold text-[#21423c]">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></article>;
}

function WellnessCard({ image, alt, title, text }: { image: string; alt: string; title: string; text: string }) {
    return <article className="overflow-hidden rounded-2xl border border-[#dfe9e2] bg-white shadow-sm">
        <img src={image} alt={alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        <div className="p-5"><h3 className="font-bold text-[#21423c]">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></div>
    </article>;
}

function formatPrice(price: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(price);
}
