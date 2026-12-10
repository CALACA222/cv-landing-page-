// ============================================
// CYBERPUNK LANDING PAGE - MAIN SCRIPT
// Brandon Steven Guerrero Pacheco
// ============================================

// --- CONFIGURATION ---
const CONFIG = {
    canvas: {
        particleCount: 80,
        connectionDistance: 150,
        particleSpeed: 0.3,
        particleSize: { min: 1, max: 3 },
        colors: ['#00ffff', '#ff00ff', '#8b00ff', '#0080ff'],
        gridSize: 50,
        gridOpacity: 0.03,
    },
    glitch: {
        interval: 3000,
        duration: 200,
        intensity: 3,
    },
    scroll: {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
    },
    typing: {
        speed: 50,
        deleteSpeed: 30,
        pause: 2000,
    }
};

// --- STATE ---
const state = {
    canvas: null,
    ctx: null,
    particles: [],
    animationId: null,
    glitchElements: [],
    observedElements: new Set(),
    reducedMotion: false,
};

// --- UTILITIES ---
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

const random = (min, max) => Math.random() * (max - min) + min;
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
const lerp = (a, b, t) => a + (b - a) * t;

// --- CANVAS BACKGROUND ---
class Particle {
    constructor(canvas) {
        this.canvas = canvas;
        this.reset();
    }

    reset() {
        this.x = random(0, this.canvas.width);
        this.y = random(0, this.canvas.height);
        this.vx = random(-CONFIG.canvas.particleSpeed, CONFIG.canvas.particleSpeed);
        this.vy = random(-CONFIG.canvas.particleSpeed, CONFIG.canvas.particleSpeed);
        this.size = random(CONFIG.canvas.particleSize.min, CONFIG.canvas.particleSize.max);
        this.color = CONFIG.canvas.colors[randomInt(0, CONFIG.canvas.colors.length - 1)];
        this.opacity = random(0.3, 0.8);
        this.pulsePhase = random(0, Math.PI * 2);
        this.pulseSpeed = random(0.005, 0.02);
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.pulsePhase += this.pulseSpeed;

        // Wrap around edges
        if (this.x < -10) this.x = this.canvas.width + 10;
        if (this.x > this.canvas.width + 10) this.x = -10;
        if (this.y < -10) this.y = this.canvas.height + 10;
        if (this.y > this.canvas.height + 10) this.y = -10;
    }

    draw(ctx) {
        const pulseOpacity = this.opacity * (0.7 + 0.3 * Math.sin(this.pulsePhase));

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.hexToRgba(this.color, pulseOpacity);
        ctx.fill();

        // Glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

function initCanvas() {
    state.canvas = $('#bg-canvas');
    if (!state.canvas) return;

    state.ctx = state.canvas.getContext('2d');
    resizeCanvas();

    // Create particles
    state.particles = [];
    for (let i = 0; i < CONFIG.canvas.particleCount; i++) {
        state.particles.push(new Particle(state.canvas));
    }

    // Start animation loop
    animateCanvas();

    // Handle resize
    window.addEventListener('resize', debounce(resizeCanvas, 150));
}

function resizeCanvas() {
    if (!state.canvas) return;
    state.canvas.width = window.innerWidth;
    state.canvas.height = window.innerHeight;
}

function animateCanvas() {
    if (!state.ctx || !state.canvas) return;

    const ctx = state.ctx;
    const canvas = state.canvas;

    // Clear with trail effect
    ctx.fillStyle = 'rgba(10, 10, 15, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    drawGrid(ctx, canvas);

    // Update and draw particles
    state.particles.forEach(particle => {
        particle.update();
        particle.draw(ctx);
    });

    // Draw connections
    drawConnections(ctx);

    state.animationId = requestAnimationFrame(animateCanvas);
}

function drawGrid(ctx, canvas) {
    ctx.strokeStyle = `rgba(0, 255, 255, ${CONFIG.canvas.gridOpacity})`;
    ctx.lineWidth = 1;

    // Vertical lines
    for (let x = 0; x <= canvas.width; x += CONFIG.canvas.gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    // Horizontal lines
    for (let y = 0; y <= canvas.height; y += CONFIG.canvas.gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Accent lines (cyan and magenta)
    ctx.strokeStyle = `rgba(255, 0, 255, ${CONFIG.canvas.gridOpacity * 0.5})`;
    for (let x = CONFIG.canvas.gridSize / 2; x <= canvas.width; x += CONFIG.canvas.gridSize * 2) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
}

function drawConnections(ctx) {
    const particles = state.particles;
    const maxDist = CONFIG.canvas.connectionDistance;
    const maxDistSq = maxDist * maxDist;

    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distSq = dx * dx + dy * dy;

            if (distSq < maxDistSq) {
                const dist = Math.sqrt(distSq);
                const opacity = (1 - dist / maxDist) * 0.15;

                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[j].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(0, 255, 255, ${opacity})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }
}

// --- GLITCH EFFECTS ---
function initGlitchEffects() {
    state.glitchElements = $$('.glitch, .subtitle, .section-title');

    // Random glitch intervals
    setInterval(() => {
        if (state.reducedMotion) return;
        triggerRandomGlitch();
    }, CONFIG.glitch.interval);

    // Hover glitch on specific elements
    $$('.glitch, .project-card, .timeline-content, .education-card').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (state.reducedMotion) return;
            el.classList.add('glitch-hover');
        });
        el.addEventListener('mouseleave', () => {
            el.classList.remove('glitch-hover');
        });
    });
}

function triggerRandomGlitch() {
    const elements = state.glitchElements.filter(el => isInViewport(el));
    if (elements.length === 0) return;

    const target = elements[randomInt(0, elements.length - 1)];
    target.classList.add('glitch-active');

    setTimeout(() => {
        target.classList.remove('glitch-active');
    }, CONFIG.glitch.duration);
}

function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= -100 &&
        rect.left >= -100 &&
        rect.bottom <= (window.innerHeight + 100) &&
        rect.right <= (window.innerWidth + 100)
    );
}

// --- SCROLL ANIMATIONS ---
function initScrollAnimations() {
    // Check for reduced motion preference
    state.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observerOptions = {
        threshold: CONFIG.scroll.threshold,
        rootMargin: CONFIG.scroll.rootMargin,
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe timeline items
    $$('.timeline-item').forEach((item, index) => {
        item.style.transitionDelay = `${index * 100}ms`;
        observer.observe(item);
    });

    // Observe other animated elements
    $$('.project-card, .education-card, .skill-tag, .contact-link, .highlight').forEach((el, index) => {
        el.style.transitionDelay = `${(index % 6) * 100}ms`;
        observer.observe(el);
    });

    // Parallax effect on hero
    if (!state.reducedMotion) {
        window.addEventListener('scroll', throttle(handleParallax, 16));
    }

    // Navbar/profile card effect on scroll
    window.addEventListener('scroll', throttle(handleScrollEffects, 16));
}

function handleParallax() {
    const scrolled = window.pageYOffset;
    const hero = $('.hero');
    const banner = $('.banner-img');

    if (hero && banner) {
        const rate = scrolled * 0.3;
        banner.style.transform = `translateY(${rate}px) scale(1.1)`;
    }

    // Profile card parallax
    const profileCard = $('#profileCard');
    if (profileCard) {
        const cardRect = profileCard.getBoundingClientRect();
        const viewportCenter = window.innerHeight / 2;
        const distanceFromCenter = cardRect.top + cardRect.height / 2 - viewportCenter;
        const rotateX = clamp(distanceFromCenter * 0.02, -5, 5);
        const rotateY = clamp(-distanceFromCenter * 0.01, -3, 3);
        profileCard.style.transform = `translateX(-50%) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    }
}

function handleScrollEffects() {
    const scrolled = window.pageYOffset;
    const hero = $('.hero');

    if (hero) {
        const heroHeight = hero.offsetHeight;
        const opacity = 1 - scrolled / (heroHeight * 0.8);
        const heroContent = $('.hero-content');
        if (heroContent) {
            heroContent.style.opacity = clamp(opacity, 0, 1);
        }
    }
}

// --- SKILLS DATA (FROM CV) ---
const SKILLS_DATA = [
    { name: 'HTML & CSS', category: 'frontend' },
    { name: 'JavaScript', category: 'frontend' },
    { name: 'Python', category: 'backend' },
    { name: 'GitHub', category: 'tools' },
    { name: 'Canva', category: 'design' },
    { name: 'Excel', category: 'data' },
    { name: 'Power BI', category: 'data' },
    { name: 'Android Studio', category: 'mobile' },
    { name: 'ChatGPT / Claude', category: 'ai' },
];

function initSkillsCloud() {
    const container = $('#skillsCloud');
    if (!container) return;

    const categories = {
        frontend: 'cyan',
        backend: 'magenta',
        tools: 'purple',
        design: 'magenta',
        data: 'cyan',
        mobile: 'purple',
        ai: 'cyan',
    };

    SKILLS_DATA.forEach((skill, index) => {
        const tag = document.createElement('span');
        tag.className = `skill-tag ${categories[skill.category] || 'cyan'}`;
        tag.textContent = skill.name;
        tag.style.opacity = '0';
        tag.style.transform = 'translateY(20px)';

        setTimeout(() => {
            tag.style.transition = 'all 0.5s ease';
            tag.style.opacity = '1';
            tag.style.transform = 'translateY(0)';
        }, index * 50);

        container.appendChild(tag);
    });
}

// --- TIMELINE DATA (EXPERIENCE FROM CV) ---
const TIMELINE_DATA = [
    {
        role: 'Junior / Trainee Developer & Tech Enthusiast',
        company: 'Proyectos Personales & Formación Autodidacta',
        date: 'Presente',
        description: 'Estudiante autodidacta con conocimientos en desarrollo web, diseño UX/UI, análisis de datos y desarrollo móvil. Desarrollo de landing pages en HTML/CSS y gestión de proyectos con GitHub.',
        tech: ['HTML', 'CSS', 'JavaScript', 'Python', 'GitHub'],
    },
    {
        role: 'Actividades Operativas y de Apoyo',
        company: 'Experiencia Laboral General',
        date: 'Experiencia Previa',
        description: 'Organización y cumplimiento de responsabilidades, trabajo colaborativo, resolución de problemas cotidianos, atención al detalle y compromiso con los objetivos del equipo.',
        tech: ['Organización', 'Trabajo en Equipo', 'Resolución de Problemas'],
    },
];

function initTimeline() {
    const container = $('#timeline');
    if (!container) return;

    TIMELINE_DATA.forEach((item) => {
        const el = document.createElement('div');
        el.className = 'timeline-item';
        el.innerHTML = `
            <div class="timeline-marker"></div>
            <div class="timeline-content">
                <div class="timeline-header">
                    <div>
                        <h3 class="timeline-role">${item.role}</h3>
                        <p class="timeline-company">${item.company}</p>
                    </div>
                    <span class="timeline-date">${item.date}</span>
                </div>
                <p class="timeline-description">${item.description}</p>
                <div class="timeline-tech">
                    ${item.tech.map(t => `<span>${t}</span>`).join('')}
                </div>
            </div>
        `;
        container.appendChild(el);
    });
}

// --- PROJECTS DATA (FROM CV) ---
const PROJECTS_DATA = [
    {
        title: 'LANDING PAGE – PRESENTACIÓN PERSONAL',
        description: 'Desarrollo de una página web de presentación personal. Estructuración del contenido mediante HTML y aplicación de estilos con CSS. Práctica de fundamentos de desarrollo web y organización visual, gestionada mediante GitHub.',
        tags: ['HTML', 'CSS', 'GitHub', 'Responsive Design'],
        links: [
            { text: 'VER REPOSITORIO', url: 'https://github.com/brandon-guerrero' },
        ],
        image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMTYxNjIyIi8+PHJlY3QgeD0iNTAiIHk9IjUwIiB3aWR0aD0iMzAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDBmZmZmIiBzdHJva2Utd2lkdGg9IjIiLz48dGV4dCB4PSIyMDAiIHk9IjEwMCIgZmlsbD0iIzAwZmZmZiIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSIgZm9udC1zaXplPSIxNiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TG9naWMgTGFuZGluZyBQYWdlPC90ZXh0Pjwvc3ZnPg==',
    },
];

function initProjects() {
    const container = $('#projectsGrid');
    if (!container) return;

    PROJECTS_DATA.forEach((project, index) => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';

        card.innerHTML = `
            <img src="${project.image}" alt="${project.title}" class="project-image" loading="lazy">
            <div class="project-content">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.description}</p>
                <div class="project-tags">
                    ${project.tags.map(tag => `<span class="project-tag">${tag}</span>`).join('')}
                </div>
                <div class="project-links">
                    ${project.links.map(link => `<a href="${link.url}" class="project-link" target="_blank" rel="noopener">${link.text} <span>→</span></a>`).join('')}
                </div>
            </div>
        `;

        container.appendChild(card);

        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100 + 100);
    });
}

// --- EDUCATION DATA (FROM CV) ---
const EDUCATION_DATA = [
    {
        degree: 'Educación Secundaria',
        school: 'CECIB Amawta Rikchari',
        date: 'Graduado',
        details: 'Formación académica base completada con éxito.',
        icon: '🎓',
    },
    {
        degree: 'Aprendizaje Autónomo y Complementario',
        school: 'Autodidacta / Online',
        date: 'Continuo',
        details: 'Desarrollo web, programación (JavaScript, Python), diseño digital (Canva, UX/UI), análisis de datos (Excel, Power BI), desarrollo móvil (Android Studio) e Inteligencia Artificial.',
        icon: '💻',
    },
];

function initEducation() {
    const container = $('#educationGrid');
    if (!container) return;

    EDUCATION_DATA.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'education-card';
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';

        card.innerHTML = `
            <div class="education-icon">${item.icon}</div>
            <h3 class="education-degree">${item.degree}</h3>
            <p class="education-school">${item.school}</p>
            <p class="education-date">${item.date}</p>
            <p class="education-details">${item.details}</p>
        `;

        container.appendChild(card);

        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100 + 100);
    });
}

// --- CONTACT FORM ---
function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.querySelector('span').textContent;

        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'TRANSMITTING...';
        submitBtn.style.borderColor = '#ff00ff';
        submitBtn.style.color = '#ff00ff';

        await new Promise(resolve => setTimeout(resolve, 1500));

        submitBtn.querySelector('span').textContent = 'TRANSMITTED ✓';
        submitBtn.style.borderColor = '#00ff88';
        submitBtn.style.color = '#00ff88';
        submitBtn.style.background = 'rgba(0, 255, 136, 0.1)';

        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.querySelector('span').textContent = originalText;
            submitBtn.style.borderColor = '';
            submitBtn.style.color = '';
            submitBtn.style.background = '';
            form.reset();
        }, 3000);
    });

    $$('.form-group input, .form-group textarea').forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');
        });
    });
}

// --- SMOOTH SCROLL ---
function initSmoothScroll() {
    $$('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = $(targetId);
            if (target) {
                e.preventDefault();
                const offset = 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth',
                });

                history.pushState(null, '', targetId);
            }
        });
    });
}

// --- MOUSE TRAIL EFFECT ---
function initMouseTrail() {
    if (state.reducedMotion) return;

    const trail = [];
    const trailLength = 20;

    document.addEventListener('mousemove', (e) => {
        trail.push({ x: e.clientX, y: e.clientY, time: Date.now() });
        if (trail.length > trailLength) trail.shift();
    });

    function drawTrail() {
        if (!state.ctx) return;

        const now = Date.now();
        const validTrail = trail.filter(p => now - p.time < 500);

        validTrail.forEach((point, index) => {
            const alpha = (index / validTrail.length) * 0.3;
            const size = (index / validTrail.length) * 4 + 1;

            state.ctx.beginPath();
            state.ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
            state.ctx.fillStyle = `rgba(0, 255, 255, ${alpha})`;
            state.ctx.fill();
        });

        requestAnimationFrame(drawTrail);
    }

    drawTrail();
}

// --- PERFORMANCE HELPERS ---
function debounce(fn, delay) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delay);
    };
}

function throttle(fn, limit) {
    let inThrottle;
    return (...args) => {
        if (!inThrottle) {
            fn(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// --- INITIALIZATION ---
function init() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
        return;
    }

    initCanvas();
    initGlitchEffects();
    initScrollAnimations();
    initSkillsCloud();
    initTimeline();
    initProjects();
    initEducation();
    initContactForm();
    initSmoothScroll();
    initMouseTrail();

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    mediaQuery.addEventListener('change', (e) => {
        state.reducedMotion = e.matches;
    });

    console.log('%c🌆 CYBERPUNK CURRICULUM LOADED - BRANDON STEVEN GUERRERO PACHECO', 'font-family: Orbitron; font-size: 20px; color: #00ffff; text-shadow: 0 0 20px #00ffff;');
    console.log('%cSystem initialized. Welcome to the grid.', 'font-family: "Space Mono"; color: #ff00ff;');
    console.log('%c>_ Contact: brandon2001huesos@gmail.com', 'font-family: "Space Mono"; color: #8b00ff;');
}

init();

window.CyberpunkCV = {
    CONFIG,
    state,
    initCanvas,
    initGlitchEffects,
    initScrollAnimations,
};