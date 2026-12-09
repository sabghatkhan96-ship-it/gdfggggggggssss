const wallStage = document.getElementById('wallStage');
const stageCanvas = document.getElementById('stageCanvas');
const ctx = stageCanvas ? stageCanvas.getContext('2d') : null;
const recesses = document.querySelectorAll('[data-tilt]');
const shareButtons = document.querySelectorAll('[data-share]');

const particles = [];
const pointer = { x: 0, y: 0, active: false };

function resizeStageCanvas() {
    if (!stageCanvas || !wallStage) return;
    stageCanvas.width = wallStage.clientWidth;
    stageCanvas.height = wallStage.clientHeight;
}

function spawnParticle(x, y, burst = false) {
    const colors = ['#f472b6', '#a855f7', '#38bdf8', '#fbbf24'];
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? Math.random() * 4.4 + 1.5 : Math.random() * 0.9 + 0.25;
    particles.push({
        x: x ?? Math.random() * (stageCanvas ? stageCanvas.width : 1200),
        y: y ?? Math.random() * (stageCanvas ? stageCanvas.height : 640),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: burst ? Math.random() * 3.5 + 1.5 : Math.random() * 2.2 + 0.8,
        alpha: burst ? 0.95 : Math.random() * 0.45 + 0.2,
        decay: burst ? 0.024 : 0.004,
        color: colors[Math.floor(Math.random() * colors.length)]
    });
}

function animateStage() {
    if (!ctx || !stageCanvas) return;
    ctx.clearRect(0, 0, stageCanvas.width, stageCanvas.height);

    if (pointer.active) {
        const grad = ctx.createRadialGradient(pointer.x, pointer.y, 12, pointer.x, pointer.y, 190);
        grad.addColorStop(0, 'rgba(255, 200, 150, 0.22)');
        grad.addColorStop(1, 'rgba(255, 200, 150, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, stageCanvas.width, stageCanvas.height);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
    }

    ctx.globalAlpha = 1;
    if (particles.length < 40) spawnParticle();
    requestAnimationFrame(animateStage);
}

window.addEventListener('DOMContentLoaded', () => {
    resizeStageCanvas();
    for (let i = 0; i < 40; i++) spawnParticle();
    animateStage();

    window.addEventListener('resize', resizeStageCanvas);

    if (wallStage) {
        wallStage.addEventListener('mousemove', (e) => {
            const rect = wallStage.getBoundingClientRect();
            pointer.x = e.clientX - rect.left;
            pointer.y = e.clientY - rect.top;
            pointer.active = true;

            if (particles.length < 95) {
                spawnParticle(pointer.x, pointer.y, true);
            }

            recesses.forEach((item) => {
                const wRect = item.getBoundingClientRect();
                const cx = wRect.left + wRect.width / 2;
                const cy = wRect.top + wRect.height / 2;
                const rx = Math.max(-14, Math.min(14, (cy - e.clientY) / 14));
                const ry = Math.max(-14, Math.min(14, (e.clientX - cx) / 14));
                item.style.transform = `perspective(520px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)`;
            });
        });

        wallStage.addEventListener('mouseleave', () => {
            pointer.active = false;
            recesses.forEach((item) => {
                item.style.transform = 'perspective(520px) rotateX(0deg) rotateY(0deg) scale(1)';
            });
        });

        wallStage.addEventListener('click', (e) => {
            const rect = wallStage.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            for (let i = 0; i < 20; i++) spawnParticle(x, y, true);
        });
    }

    recesses.forEach((item) => {
        item.addEventListener('click', () => {
            recesses.forEach((el) => el.classList.remove('arch-recess--glow'));
            item.classList.add('arch-recess--glow');
        });
    });

    // Hide fallback silhouette automatically if user adds custom img/bay1..3.png sprites
    document.querySelectorAll('.bay-sprite').forEach((img) => {
        img.addEventListener('load', () => {
            const sil = img.parentElement.querySelector('.bay-silhouette');
            if (sil) sil.style.display = 'none';
        });
    });

    shareButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.share;
            const pageUrl = encodeURIComponent(window.location.href);
            const title = encodeURIComponent(document.title);
            const targets = {
                facebook: `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`,
                whatsapp: `https://wa.me/?text=${title}%20${pageUrl}`,
                x: `https://twitter.com/intent/tweet?url=${pageUrl}&text=${title}`,
                reddit: `https://www.reddit.com/submit?url=${pageUrl}&title=${title}`
            };

            if (type === 'copy' && navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href).catch(() => {});
                return;
            }
            if (targets[type]) {
                window.open(targets[type], '_blank', 'noopener,noreferrer');
            }
        });
    });
});
