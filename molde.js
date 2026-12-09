const canvas = document.getElementById('interactiveCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const stageCard = document.querySelector('.app__videos');
const cursorGlow = document.getElementById('cursorGlow');
const nameElement = document.getElementById('randomName');
const textElement = document.getElementById('randomText');
const viewerCount = document.getElementById('viewerCount');
const likeBtn = document.getElementById('likeBtn');
const likeCount = document.getElementById('likeCount');
const chatBtn = document.getElementById('chatBtn');
const shareBtn = document.getElementById('shareBtn');

const nombresAleatorios = [
    "🇺🇸 VIP Live Lounge 🇺🇸",
    "🇬🇧 Private Cam Club 🇬🇧",
    "🇨🇦 Interactive 18+ Room 🇨🇦",
    "🇦🇺 Neon Pulse Live 🇦🇺",
    "🇪🇸 Midnight Studio 🇪🇸",
    "🇫🇷 Velvet Room VIP 🇫🇷"
];

const textosAleatorios = [
    "Move your mouse or tap anywhere to interact ✨",
    "Exclusive 18+ interactive experience • Tap NEXT for new theme 🔥",
    "Live neural glow room • Follow the cursor & click for burst 💫",
    "Private VIP lounge • Interactive motion & live chat 💋"
];

const themes = [
    ['#ff0d76', '#8b5cf6', '#ec4899'],
    ['#06b6d4', '#3b82f6', '#a855f7'],
    ['#f43f5e', '#fb7185', '#f59e0b'],
    ['#10b981', '#06b6d4', '#6366f1']
];

let currentTheme = 0;
let particles = [];
const pointer = { x: 0, y: 0, active: false };

function updateMetaText() {
    if (nameElement) nameElement.textContent = nombresAleatorios[Math.floor(Math.random() * nombresAleatorios.length)];
    if (textElement) textElement.textContent = textosAleatorios[Math.floor(Math.random() * textosAleatorios.length)];
    if (viewerCount) {
        viewerCount.textContent = `${(Math.random() * 2.4 + 0.6).toFixed(1)}K`;
    }
}

function resizeCanvas() {
    if (!canvas || !stageCard) return;
    canvas.width = stageCard.clientWidth;
    canvas.height = stageCard.clientHeight;
}

function createParticle(x, y, burst = false) {
    const palette = themes[currentTheme];
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? Math.random() * 4 + 1.5 : Math.random() * 1.2 + 0.3;
    return {
        x: x ?? Math.random() * (canvas ? canvas.width : 400),
        y: y ?? Math.random() * (canvas ? canvas.height : 600),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: burst ? Math.random() * 4 + 2 : Math.random() * 3 + 1.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: burst ? 1 : Math.random() * 0.6 + 0.3,
        decay: burst ? 0.022 : 0.002
    };
}

function initParticles() {
    particles = [];
    for (let i = 0; i < 65; i++) {
        particles.push(createParticle());
    }
}

function animate() {
    if (!ctx || !canvas) return;
    ctx.fillStyle = 'rgba(8, 8, 14, 0.22)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 140 && dist > 1) {
                p.vx += (dx / dist) * 0.14;
                p.vy += (dy / dist) * 0.14;
            }
        }

        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        if (p.alpha <= 0.05) {
            particles[i] = createParticle();
            continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
}

function nextStream() {
    currentTheme = (currentTheme + 1) % themes.length;
    updateMetaText();
    if (canvas) {
        for (let i = 0; i < 24; i++) {
            particles.push(createParticle(canvas.width / 2, canvas.height / 2, true));
        }
    }
}

function recargarPagina() {
    nextStream();
}

window.addEventListener('DOMContentLoaded', () => {
    resizeCanvas();
    initParticles();
    updateMetaText();
    animate();

    window.addEventListener('resize', resizeCanvas);

    if (stageCard) {
        const handleMove = (clientX, clientY) => {
            const rect = stageCard.getBoundingClientRect();
            const x = clientX - rect.left;
            const y = clientY - rect.top;
            pointer.x = x;
            pointer.y = y;
            pointer.active = true;

            if (cursorGlow) {
                cursorGlow.style.left = `${x}px`;
                cursorGlow.style.top = `${y}px`;
                cursorGlow.style.opacity = '1';
            }

            const rotateY = ((x / rect.width) - 0.5) * 10;
            const rotateX = ((y / rect.height) - 0.5) * -10;
            stageCard.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

            if (particles.length < 110) {
                particles.push(createParticle(x, y, true));
            }
        };

        stageCard.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
        stageCard.addEventListener('touchmove', (e) => {
            if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        stageCard.addEventListener('mouseleave', () => {
            pointer.active = false;
            if (cursorGlow) cursorGlow.style.opacity = '0';
            stageCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
        });

        stageCard.addEventListener('click', (e) => {
            const rect = stageCard.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            for (let i = 0; i < 18; i++) {
                particles.push(createParticle(x, y, true));
            }
        });
    }

    if (likeBtn && likeCount) {
        likeBtn.addEventListener('click', () => {
            const liked = likeBtn.classList.toggle('liked');
            const icon = likeBtn.querySelector('.material-icons');
            if (icon) icon.textContent = liked ? 'favorite' : 'favorite_border';
            likeCount.textContent = liked ? '4.4K' : '4.3K';
        });
    }

    if (chatBtn) {
        chatBtn.addEventListener('click', () => {
            nextStream();
        });
    }

    if (shareBtn) {
        shareBtn.addEventListener('click', () => {
            const label = shareBtn.querySelector('p');
            if (navigator.share) {
                navigator.share({ title: document.title, url: window.location.href }).catch(() => {});
            } else if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(window.location.href).then(() => {
                    if (label) {
                        label.textContent = 'Copied';
                        setTimeout(() => { label.textContent = '68'; }, 1500);
                    }
                }).catch(() => {});
            }
        });
    }
});
