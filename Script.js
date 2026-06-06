/* ==========================================
   DQD — Duela a Quien Le Duela
   JavaScript: Animaciones, Interacciones, Canvas
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ─── 1. HEADER SCROLL ───────────────────────────────
    const header = document.getElementById('header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
        updateActiveNav();
    }, { passive: true });

    function updateActiveNav() {
        let current = '';
        sections.forEach(sec => {
            const top = sec.offsetTop - 120;
            if (window.scrollY >= top) current = sec.getAttribute('id');
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
        });
    }

    // ─── 2. MOBILE MENU ─────────────────────────────────
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            mobileToggle.classList.toggle('active');
            const [s1, s2, s3] = mobileToggle.querySelectorAll('span');
            if (mobileToggle.classList.contains('active')) {
                s1.style.transform = 'rotate(45deg) translate(5px, 5px)';
                s2.style.opacity = '0';
                s3.style.transform = 'rotate(-45deg) translate(6px, -7px)';
            } else {
                s1.style.transform = s3.style.transform = 'none';
                s2.style.opacity = '1';
            }
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                mobileToggle.classList.remove('active');
                const [s1, s2, s3] = mobileToggle.querySelectorAll('span');
                s1.style.transform = s3.style.transform = 'none';
                s2.style.opacity = '1';
            });
        });
    }

    // ─── 3. SCROLL ANIMATIONS (Intersection Observer) ───
    const fadeEls = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, i * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    fadeEls.forEach(el => observer.observe(el));

    // ─── 4. STATS COUNTER ───────────────────────────────
    const statNums = document.querySelectorAll('.stat-num[data-target]');
    let counted = false;

    const statsObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !counted) {
            counted = true;
            statNums.forEach(el => {
                const target = parseInt(el.dataset.target);
                let current = 0;
                const step = Math.max(1, Math.ceil(target / 60));
                const interval = setInterval(() => {
                    current = Math.min(current + step, target);
                    el.textContent = current;
                    if (current >= target) clearInterval(interval);
                }, 30);
            });
        }
    }, { threshold: 0.5 });

    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) statsObserver.observe(heroStats);

    // ─── 5. AMBIENT PARTICLE CANVAS ─────────────────────
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    });

    // Floating sparks / embers
    const PARTICLE_COUNT = 55;
    const particles = [];

    class Particle {
        constructor() { this.reset(true); }
        reset(randomY = false) {
            this.x = Math.random() * W;
            this.y = randomY ? Math.random() * H : H + 10;
            this.size = Math.random() * 2.5 + 0.5;
            this.speedY = -(Math.random() * 0.6 + 0.2);
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.life = Math.random();
            this.maxLife = Math.random() * 0.6 + 0.4;
            this.color = Math.random() > 0.6 ? 'rgba(232,0,26,' : 'rgba(255,140,0,';
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= 0.003;
            if (this.life <= 0 || this.y < -20) this.reset();
        }
        draw() {
            const alpha = Math.sin((this.life / this.maxLife) * Math.PI) * 0.6;
            ctx.save();
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.fillStyle = this.color + alpha + ')';
            ctx.shadowColor = this.color + '0.8)';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // Horizontal scan lines
    class ScanLine {
        constructor() { this.reset(); }
        reset() {
            this.y = Math.random() * H;
            this.speed = Math.random() * 0.5 + 0.2;
            this.alpha = Math.random() * 0.04 + 0.01;
            this.width = Math.random() * 200 + 50;
            this.x = Math.random() * W;
        }
        update() {
            this.x += this.speed;
            if (this.x > W + this.width) this.reset();
        }
        draw() {
            const grad = ctx.createLinearGradient(this.x - this.width / 2, 0, this.x + this.width / 2, 0);
            grad.addColorStop(0, 'rgba(232,0,26,0)');
            grad.addColorStop(0.5, `rgba(232,0,26,${this.alpha})`);
            grad.addColorStop(1, 'rgba(232,0,26,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(this.x - this.width / 2, this.y, this.width, 1);
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
    const scanLines = Array.from({ length: 8 }, () => new ScanLine());

    function animate() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        scanLines.forEach(s => { s.update(); s.draw(); });
        requestAnimationFrame(animate);
    }
    animate();

    // ─── 6. CONTACT FORM ────────────────────────────────
    const form = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('.btn-form-send');
            btn.textContent = 'Enviando...';
            btn.disabled = true;
            setTimeout(() => {
                formSuccess.classList.add('show');
                form.reset();
                btn.innerHTML = 'Enviar mensaje <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
                btn.disabled = false;
                setTimeout(() => formSuccess.classList.remove('show'), 5000);
            }, 1400);
        });
    }

    // ─── 7. HERO PARALLAX (subtle) ──────────────────────
    const heroSection = document.querySelector('.hero-section');
    const heroGlow1 = document.querySelector('.hero-glow-1');
    const heroGlow2 = document.querySelector('.hero-glow-2');

    if (heroSection && heroGlow1) {
        document.addEventListener('mousemove', (e) => {
            const xRatio = (e.clientX / window.innerWidth - 0.5) * 2;
            const yRatio = (e.clientY / window.innerHeight - 0.5) * 2;
            heroGlow1.style.transform = `translate(${xRatio * 20}px, ${yRatio * 20}px) scale(1.05)`;
            if (heroGlow2) heroGlow2.style.transform = `translate(${-xRatio * 15}px, ${-yRatio * 15}px)`;
        });
    }

    // ─── 8. STAGGERED CARD ANIMATIONS ───────────────────
    const repCards = document.querySelectorAll('.rep-card');
    const repObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, i * 100);
                repObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    repCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        repObserver.observe(card);
    });

    // ─── 9. SMOOTH ANCHOR SCROLL ────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const target = document.querySelector(a.getAttribute('href'));
            if (target) {
                e.preventDefault();
                const offsetTop = target.getBoundingClientRect().top + window.scrollY - 72;
                window.scrollTo({ top: offsetTop, behavior: 'smooth' });
            }
        });
    });

    // ─── 10. VALUE CARDS HOVER GLOW ─────────────────────
    document.querySelectorAll('.value-card, .pillar-item, .rep-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(232,0,26,0.07), var(--card-bg) 60%)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.background = '';
        });
    });

    // ─── 11. HERO TITLE LETTER ANIMATION ─────────────────
    const heroTitleLines = document.querySelectorAll('.hero-title-line');
    heroTitleLines.forEach((line, idx) => {
        line.style.animationDelay = `${0.1 + idx * 0.12}s`;
    });

    // ─── 12. SCROLL-BASED TICKER PAUSE ON HOVER ──────────
    document.querySelectorAll('.ticker-track, .breaking-inner').forEach(ticker => {
        ticker.addEventListener('mouseenter', () => {
            ticker.style.animationPlayState = 'paused';
        });
        ticker.addEventListener('mouseleave', () => {
            ticker.style.animationPlayState = 'running';
        });
    });

    console.log('%c⚡ DQD — Duela a Quien Le Duela', 'color:#e8001a;font-size:18px;font-weight:900;font-family:monospace;');
    console.log('%cPeriodismo sin filtros | 914 901 824', 'color:#aaa;font-size:12px;font-family:monospace;');
});