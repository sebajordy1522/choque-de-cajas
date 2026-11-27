// Utilidades compartidas por la TV, el control del animador y la página de jugadores.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTiempo = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

function leerLocal(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function guardarLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

const NOMBRES_JUEGO = { inicio: '🏠 Bienvenida', choque: '💣 Cajas Explosivas', trivia: '❓ Trivia', vf: '✅ Verdadero o Falso', memorice: '🧠 Memorice', segundero: '⏱️ Segundero', ruleta: '🎡 Ruleta', penitencia: '😈 Penitencia', muro: '💬 Muro' };

function aplicarMarca(m) {
    if (!m) return;
    const r = document.documentElement.style;
    r.setProperty('--fondo', m.colorFondo);
    r.setProperty('--acento', m.colorAcento);
    r.setProperty('--cajas', m.colorCajas);
    r.setProperty('--fuente', m.fuente);
}

// URL base que deben usar los celulares. Si la TV abrió "localhost", se usa la IP de la red local.
async function urlBase() {
    const h = location.hostname;
    if (h === 'localhost' || h === '127.0.0.1' || h === '::1') {
        try {
            const r = await (await fetch('/api/red')).json();
            if (r.ips && r.ips.length) return `${location.protocol}//${r.ips[0]}:${location.port || r.puerto}`;
        } catch (e) { }
    }
    return location.origin;
}
const urlQR = (texto) => '/qr.svg?d=' + encodeURIComponent(texto);

// ---------- Sonido (sintetizado, sin archivos) ----------
const Sonido = {
    ctx: null,
    activo: false,
    desbloquear() {
        try {
            if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            if (this.ctx.state === 'suspended') this.ctx.resume();
            this.activo = true;
        } catch (e) { }
    },
    tono(freq, dur, tipo = 'sine', vol = 0.15, retraso = 0) {
        if (!this.activo || !this.ctx) return;
        const t = this.ctx.currentTime + retraso;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = tipo; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.05);
    },
    ruido(dur, vol, filtro) {
        if (!this.activo || !this.ctx) return;
        const c = this.ctx, n = Math.floor(c.sampleRate * dur);
        const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
        const src = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = filtro;
        src.buffer = buf; g.gain.value = vol;
        src.connect(f).connect(g).connect(c.destination); src.start();
    },
    disparo() { this.ruido(0.35, 0.9, 2500); this.tono(90, 0.25, 'sine', 0.5); },
    explosion() { this.ruido(1.2, 1, 700); this.tono(55, 0.8, 'sine', 0.6); },
    tic() { this.tono(1200, 0.04, 'square', 0.05); },
    ok() { this.tono(660, 0.12, 'triangle', 0.18); this.tono(990, 0.2, 'triangle', 0.18, 0.1); },
    error() { this.tono(200, 0.3, 'sawtooth', 0.12); },
    voltear() { this.tono(440, 0.08, 'triangle', 0.12); },
    ganar() { [523, 659, 784, 1047].forEach((f, i) => this.tono(f, 0.3, 'triangle', 0.2, i * 0.13)); },
};

// ---------- Confeti ----------
function lanzarConfeti(duracion = 3500) {
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5000';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const colores = ['#f5b301', '#ff4d6d', '#4dabf7', '#51cf66', '#cc5de8', '#ffffff'];
    const p = Array.from({ length: 160 }, () => ({
        x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5,
        vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, c: colores[Math.floor(Math.random() * colores.length)],
    }));
    const fin = performance.now() + duracion;
    (function dibujar(ahora) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (const q of p) {
            q.x += q.vx; q.y += q.vy; q.r += q.vr; q.vy += 0.05;
            ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.fillStyle = q.c; ctx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); ctx.restore();
        }
        if (ahora < fin) requestAnimationFrame(dibujar); else cv.remove();
    })(performance.now());
}

// Reduce una imagen (logo) antes de enviarla al servidor.
function reducirImagen(file, max = 400) {
    return new Promise((ok, mal) => {
        const lector = new FileReader();
        lector.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                const k = Math.min(1, max / Math.max(img.width, img.height));
                const cv = document.createElement('canvas');
                cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
                cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
                ok(cv.toDataURL('image/png'));
            };
            img.onerror = mal;
            img.src = ev.target.result;
        };
        lector.onerror = mal;
        lector.readAsDataURL(file);
    });
}
