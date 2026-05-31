document.addEventListener('DOMContentLoaded', () => {

    // ── 1. Scroll Reveal ──────────────────────────────────────────────────────
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    const styleTag = document.createElement('style');
    styleTag.textContent = `.revealed { opacity: 1 !important; transform: translateY(0) !important; }`;
    document.head.appendChild(styleTag);

    document.querySelectorAll('.feature-card, .flow-step, .tech-card, .stat-item, .purple-section').forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px)';
        el.style.transition = `all 0.75s cubic-bezier(0.2, 0.8, 0.2, 1) ${(i % 4) * 80}ms`;
        revealObserver.observe(el);
    });

    // ── 2. Animated Counters ──────────────────────────────────────────────────
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.closest('.stat-item').dataset.target, 10);
            const counter = el.querySelector('.counter');
            if (!counter || el.dataset.counted) return;
            el.dataset.counted = true;

            const duration = 1600;
            const start = performance.now();
            const update = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const ease = 1 - Math.pow(1 - progress, 3);
                counter.textContent = Math.floor(ease * target);
                if (progress < 1) requestAnimationFrame(update);
                else counter.textContent = target;
            };
            requestAnimationFrame(update);
            counterObserver.unobserve(el);
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.stat-number').forEach(el => counterObserver.observe(el));

    // ── 3. Hamburger Menu ─────────────────────────────────────────────────────
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    hamburger?.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('open');
        hamburger.classList.toggle('open', isOpen);
    });

    // close on outside click
    document.addEventListener('click', (e) => {
        if (!hamburger?.contains(e.target) && !mobileMenu?.contains(e.target)) {
            mobileMenu?.classList.remove('open');
            hamburger?.classList.remove('open');
        }
    });
});

function closeMobileMenu() {
    document.getElementById('mobileMenu')?.classList.remove('open');
    document.getElementById('hamburger')?.classList.remove('open');
}
