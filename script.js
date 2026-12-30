/* =========================================================
   Portfólio Bruno Cicero — interações e animações
   Bibliotecas: GSAP + ScrollTrigger + SplitText + Lenis
   ========================================================= */

const root = document.documentElement;
const header = document.querySelector('.header');
const navbar = document.querySelector('.navbar');
const menuToggle = document.getElementById('mobile-menu');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

let lenis = null;

/* ---------- Rolagem até uma seção ---------- */
function scrollToTarget(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: el.id === 'home' ? 0 : -40, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}

/* ---------- Tema claro / escuro ---------- */
const themeBtn = document.getElementById('theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
function applyTheme(dark) {
    if (dark) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#12072a' : '#fbfaff');
}
applyTheme(root.getAttribute('data-theme') === 'dark');
themeBtn.addEventListener('click', () => {
    const dark = root.getAttribute('data-theme') !== 'dark';
    root.classList.add('theme-anim');
    applyTheme(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    setTimeout(() => root.classList.remove('theme-anim'), 600);
});

/* ---------- Menu mobile ---------- */
function setMenu(open) {
    navbar.classList.toggle('active', open);
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (lenis) open ? lenis.stop() : lenis.start();
}
menuToggle.addEventListener('click', () => setMenu(!navbar.classList.contains('active')));

/* ---------- Links internos (#) ---------- */
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        const id = link.getAttribute('href');
        if (id.length < 2) return;
        e.preventDefault();
        if (navbar.classList.contains('active')) setMenu(false);
        scrollToTarget(id);
    });
});

/* ---------- Header: fundo ao rolar + esconde ao descer ---------- */
let lastY = 0;
function onScroll(y) {
    header.classList.toggle('scrolled', y > 50);
    const goingDown = y > lastY && y > 400;
    header.classList.toggle('hidden', goingDown && !navbar.classList.contains('active'));
    lastY = y;
}

/* ---------- Link ativo no menu ---------- */
const navLinks = document.querySelectorAll('.nav-links a');
function setActive(id) {
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
}

/* =========================================================
   SEM GSAP (falhou ao carregar) ou movimento reduzido
   ========================================================= */
if (!hasGSAP || reduceMotion) {
    root.classList.remove('anim');
    window.__animReady = true;
    window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });

    const io = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('section[id]').forEach(s => io.observe(s));

    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = el.dataset.count; });
} else {
    initAnimations();
}

/* =========================================================
   ANIMAÇÕES
   ========================================================= */
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);

    /* ---------- Rolagem suave (Lenis) ---------- */
    if (window.Lenis) {
        lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
        lenis.on('scroll', ({ scroll }) => { ScrollTrigger.update(); onScroll(scroll); });
        gsap.ticker.add(time => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    } else {
        window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
    }

    /* ---------- Barra de progresso ---------- */
    gsap.to('.scroll-progress', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true }
    });


    // Espera as fontes carregarem antes de dividir textos (evita quebra errada)
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fontsReady.then(() => {
        heroIntro();
        scrollAnimations();
        horizontalProjects();
        // Link ativo (criado depois do pin para considerar o espaço extra)
        document.querySelectorAll('section[id]').forEach(section => {
            ScrollTrigger.create({
                trigger: section,
                start: 'top 50%',
                end: 'bottom 50%',
                onToggle: self => self.isActive && setActive(section.id)
            });
        });
        ScrollTrigger.refresh();
    });

    if (finePointer) { customCursor(); magneticButtons(); }
}

/* ---------- Entrada do hero ---------- */
function heroIntro() {
    window.__animReady = true;

    const splits = document.querySelectorAll('.hero .split');
    let chars = [];
    if (window.SplitText) {
        splits.forEach(el => { chars = chars.concat(new SplitText(el, { type: 'chars' }).chars); });
    }

    gsap.set(['.hero [data-hero]', '.hero .split', '.hero .photo'], { visibility: 'visible' });

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    tl.from('.photo-img', {
        clipPath: 'circle(0% at 50% 50%)',
        duration: 1.6,
        ease: 'expo.inOut'
    }, 0)
    .from('.photo-img img', { scale: 1.5, duration: 2.2, ease: 'expo.out' }, 0.3)
    .from('.photo-ring, .photo-orbit', { scale: 0.6, autoAlpha: 0, duration: 1.4, ease: 'expo.out' }, 0.6)
    .from('.photo-text', { autoAlpha: 0, duration: 1.2, ease: 'power2.out' }, 0.9)
    .from('.photo-glow', { autoAlpha: 0, duration: 1.5 }, 0.8);

    if (chars.length) {
        tl.from(chars, { yPercent: 115, rotate: 6, duration: 1.3, stagger: 0.04 }, 0.35);
    } else {
        tl.from('.hero .split', { yPercent: 115, duration: 1.3, stagger: 0.1 }, 0.35);
    }

    tl.from('.hero [data-hero]', { y: 30, autoAlpha: 0, duration: 1.2, stagger: 0.09 }, 0.9);

    // Parallax do hero ao rolar
    gsap.to('.photo', {
        yPercent: -10, rotate: 8, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero-content', {
        y: -80, autoAlpha: 0.2, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
}

/* ---------- Animações ao rolar ---------- */
function scrollAnimations() {
    // Faixa de tecnologias acelera com a rolagem
    const track = document.querySelector('.marquee-track');
    if (track) {
        gsap.to('.marquee', {
            xPercent: -6, ease: 'none',
            scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true }
        });
    }

    // Frase grande do "Sobre": palavras acendem conforme a rolagem
    const statement = document.querySelector('[data-words]');
    if (statement && window.SplitText) {
        const words = new SplitText(statement, { type: 'words', wordsClass: 'word' }).words;
        gsap.fromTo(words, { opacity: 0.15 }, {
            opacity: 1, stagger: 0.1, ease: 'none',
            scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 45%', scrub: true }
        });
    }

    // Elementos que surgem
    gsap.utils.toArray('[data-reveal]').forEach(el => {
        gsap.from(el, {
            y: 50, autoAlpha: 0, duration: 1.2, ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });

    // Planos entram em cascata
    gsap.from('.plan-card', {
        y: 60, autoAlpha: 0, duration: 1.1, stagger: 0.15, ease: 'expo.out',
        scrollTrigger: { trigger: '.plans-grid', start: 'top 85%', once: true }
    });

    // Tags das habilidades em cascata
    gsap.utils.toArray('.skills-tags').forEach(group => {
        gsap.from(group.children, {
            y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.05, ease: 'back.out(1.7)',
            scrollTrigger: { trigger: group, start: 'top 90%', once: true }
        });
    });

    // Contadores
    gsap.utils.toArray('[data-count]').forEach(el => {
        const obj = { n: 0 };
        gsap.to(obj, {
            n: +el.dataset.count, duration: 1.8, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            onUpdate: () => { el.textContent = Math.round(obj.n); }
        });
    });

    // Título do contato
    const contactLines = document.querySelectorAll('.split-contact');
    gsap.from(contactLines, {
        yPercent: 110, duration: 1.4, stagger: 0.15, ease: 'expo.out',
        scrollTrigger: { trigger: '.contact-title', start: 'top 85%', once: true }
    });

    // Blobs do fundo se movem devagar com a rolagem
    gsap.to('.shape-1', { yPercent: 60, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });
    gsap.to('.shape-2', { yPercent: -40, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });
}

/* ---------- Projetos: rolagem horizontal no desktop ---------- */
function horizontalProjects() {
    const section = document.querySelector('.portfolio');
    const pin = document.querySelector('.portfolio-pin');
    const track = document.querySelector('.projects-track');
    const bar = document.querySelector('.portfolio-progress span');
    const mm = gsap.matchMedia();

    mm.add('(min-width: 993px) and (min-height: 600px)', () => {
        section.classList.add('is-horizontal');
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const tween = gsap.to(track, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
                trigger: pin,
                start: 'top top',
                end: () => '+=' + distance(),
                pin: true,
                scrub: 1,
                invalidateOnRefresh: true,
                onUpdate: self => bar && gsap.set(bar, { scaleX: self.progress })
            }
        });

        // Cada card ganha leve zoom ao entrar na tela
        gsap.utils.toArray('.project-card').forEach(card => {
            gsap.from(card, {
                scale: 0.88, autoAlpha: 0.4, ease: 'none',
                scrollTrigger: {
                    trigger: card,
                    containerAnimation: tween,
                    start: 'left 100%',
                    end: 'left 60%',
                    scrub: true
                }
            });
        });

        return () => {
            section.classList.remove('is-horizontal');
            gsap.set(track, { clearProps: 'transform' });
        };
    });

    mm.add('(max-width: 992px), (max-height: 599px)', () => {
        gsap.utils.toArray('.project-card').forEach(card => {
            gsap.from(card, {
                y: 60, autoAlpha: 0, duration: 1.1, ease: 'expo.out',
                scrollTrigger: { trigger: card, start: 'top 90%', once: true }
            });
        });
    });
}

/* ---------- Cursor personalizado ---------- */
function customCursor() {
    root.classList.add('has-cursor');
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    const label = ring.querySelector('.cursor-label');

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.1 });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.1 });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });

    let mx = -100, my = -100, state = '';

    // Descobre o que está embaixo do mouse (funciona mesmo quando a página
    // rola e o mouse fica parado, como na rolagem horizontal dos projetos)
    function updateState() {
        const el = document.elementFromPoint(mx, my);
        const view = el && el.closest('[data-cursor]');
        const link = el && el.closest('a, button');
        const next = view ? 'view' : link ? 'hover' : '';
        if (next === state && !(view && label.textContent !== view.dataset.cursor)) return;
        state = next;
        ring.classList.toggle('is-view', next === 'view');
        ring.classList.toggle('is-hover', next === 'hover');
        if (view) label.textContent = view.dataset.cursor;
        gsap.to(dot, { scale: next === 'view' ? 0 : 1, duration: 0.25, overwrite: 'auto' });
    }

    window.addEventListener('mousemove', e => {
        mx = e.clientX; my = e.clientY;
        dotX(mx); dotY(my); ringX(mx); ringY(my);
        updateState();
    }, { passive: true });

    let ticking = false;
    const onScrollCursor = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { ticking = false; updateState(); });
    };
    if (lenis) lenis.on('scroll', onScrollCursor);
    else window.addEventListener('scroll', onScrollCursor, { passive: true });

    document.addEventListener('mouseleave', () => gsap.to([dot, ring], { autoAlpha: 0, duration: 0.3 }));
    document.addEventListener('mouseenter', () => gsap.to([dot, ring], { autoAlpha: 1, duration: 0.3 }));
}

/* ---------- Botões magnéticos ---------- */
function magneticButtons() {
    document.querySelectorAll('.magnetic').forEach(btn => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * 0.35);
            yTo((e.clientY - r.top - r.height / 2) * 0.35);
        });
        btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
}
