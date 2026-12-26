const slides = [
    {
        image: './images/guia-consulta-veterinaria.png',
        alt: 'Afiche informativo sobre consulta veterinaria',
        title: 'Consulta veterinaria',
        description: 'Conoce los servicios y coordina la atención de tu mascota.',
    },
    {
        image: './images/guia-prevencion.png',
        alt: 'Información sobre vacunas y desparasitación para perros y gatos',
        title: 'Vacunas y desparasitación',
        description: 'El calendario y la frecuencia se confirman con el equipo veterinario para cada mascota.',
    },
    {
        image: './images/guia-salud-articular.png',
        alt: 'Información sobre salud articular en perros y gatos',
        title: 'Salud articular',
        description: 'Material informativo, no diagnóstico. Consulta al veterinario ante dudas o molestias.',
    },
    {
        image: './images/promo-bano-corte.png',
        alt: 'Promoción informativa de baño y corte para perros y gatos',
        title: 'Baño y corte',
        description: 'Confirma la tarifa vigente según el tamaño y las necesidades de tu mascota.',
    },
    {
        image: './images/promo-internamiento.png',
        alt: 'Información del servicio de internamiento veterinario',
        title: 'Internamiento veterinario',
        description: 'La clínica confirma disponibilidad, indicación y tarifa para cada paciente.',
    },
    {
        image: './images/atencion-emergencias.png',
        alt: 'Afiche de atención veterinaria de emergencia y teléfono de contacto',
        title: 'Atención de emergencia',
        description: 'Para coordinar una atención urgente, comunícate al número de emergencia de la clínica.',
    },
];

const slideImage = document.querySelector('#slide-image');
const slideTitle = document.querySelector('#slide-title');
const slideDescription = document.querySelector('#slide-description');
const slideCount = document.querySelector('#slide-count');
const slideDots = document.querySelector('#slide-dots');
let currentSlide = 0;

function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    const slide = slides[currentSlide];

    slideImage.src = slide.image;
    slideImage.alt = slide.alt;
    slideTitle.textContent = slide.title;
    slideDescription.textContent = slide.description;
    slideCount.textContent = `${currentSlide + 1} / ${slides.length}`;

    [...slideDots.children].forEach((dot, dotIndex) => {
        if (dotIndex === currentSlide) {
            dot.setAttribute('aria-current', 'true');
        } else {
            dot.removeAttribute('aria-current');
        }
    });
}

slides.forEach((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Mostrar ${slide.title}`);
    dot.addEventListener('click', () => showSlide(index));
    slideDots.append(dot);
});

document.querySelector('#slide-prev').addEventListener('click', () => showSlide(currentSlide - 1));
document.querySelector('#slide-next').addEventListener('click', () => showSlide(currentSlide + 1));

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.setInterval(() => showSlide(currentSlide + 1), 6500);
}

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');
menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    mainNav.classList.toggle('open', !isOpen);
});
mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('open');
}));

const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, activeObserver) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                activeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealElements.forEach((element) => observer.observe(element));
} else {
    revealElements.forEach((element) => element.classList.add('visible'));
}

document.querySelector('#year').textContent = String(new Date().getFullYear());
