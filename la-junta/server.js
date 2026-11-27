// LA JUNTA: juegos para juntarse (en casa, con amigos o en un local).
// Trivia, Verdadero o Falso, Memorice, Cajas Explosivas, Segundero, Ruleta, Penitencia y Muro.
// El servidor guarda el estado de cada sala (sobrevive a recargas de la TV o del celular)
// y decide los resultados, así nadie puede hacer trampa desde el navegador.
const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const { Server } = require('socket.io');
const QRCode = require('qrcode');

const juegos = {
    choque: require('./juegos/choque'),
    trivia: require('./juegos/trivia'),
    vf: require('./juegos/vf'),
    memorice: require('./juegos/memorice'),
    segundero: require('./juegos/segundero'),
    ruleta: require('./juegos/ruleta'),
    penitencia: require('./juegos/penitencia'),
    muro: require('./juegos/muro'),
};
const STATS_BASE = { jugadores: 0, mensajes: 0, partidasChoque: 0, premiosChoque: 0, partidasTrivia: 0, partidasVF: 0, partidasMemorice: 0, rondasSegundero: 0, girosRuleta: 0, penitencias: 0 };
const JUEGOS_VALIDOS = ['inicio', ...Object.keys(juegos)];
const FUENTES = ["'Arial', sans-serif", "'Courier New', monospace", "'Impact', sans-serif", "'Times New Roman', serif", "'Trebuchet MS', sans-serif"];

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 3e6 });

app.use(express.static(path.join(__dirname, 'public')));

// Código QR (SVG) para cualquier texto corto, p. ej. el link de la sala.
app.get('/qr.svg', async (req, res) => {
    const datos = String(req.query.d || '').slice(0, 300);
    if (!datos) return res.status(400).end();
    try {
        const svg = await QRCode.toString(datos, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
        res.type('image/svg+xml').send(svg);
    } catch (e) { res.status(400).end(); }
});

// IPs de la red local: si la TV abrió "localhost", el QR necesita la IP real del computador.
app.get('/api/red', (req, res) => {
    const ips = [];
    for (const lista of Object.values(os.networkInterfaces())) {
        for (const i of lista || []) if (i.family === 'IPv4' && !i.internal) ips.push(i.address);
    }
    res.json({ ips, puerto: PORT });
});

// ---------- Salas y persistencia ----------
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'salas.json');
const salas = new Map();
const runtime = new Map(); // timers y datos que no se guardan en disco

function rt(id) {
    if (!runtime.has(id)) runtime.set(id, { timers: {}, ultimoMensaje: {} });
    return runtime.get(id);
}

function cargarSalas() {
    try {
        const datos = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        for (const s of datos) {
            // Un juego que quedó a medio animar al apagarse el servidor se normaliza al cargar.
            for (const [nombre, mod] of Object.entries(juegos)) {
                s[nombre] = Object.assign(mod.crear(), s[nombre] || {});
                if (mod.alCargar) mod.alCargar(s[nombre]);
            }
            s.stats = Object.assign({}, STATS_BASE, s.stats);
            if (s.autoReglas === undefined) s.autoReglas = true;
            s.reglas = false;
            salas.set(s.id, s);
        }
        console.log(`Salas cargadas: ${salas.size}`);
    } catch (e) { /* primera vez: no hay archivo */ }
}

let timerGuardar = null;
function guardarSalas() {
    clearTimeout(timerGuardar);
    timerGuardar = setTimeout(() => {
        try {
            fs.mkdirSync(DATA_DIR, { recursive: true });
            fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify([...salas.values()]));
            fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
        } catch (e) { console.error('No se pudo guardar:', e.message); }
    }, 800);
}

function codigoSala() {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sin I ni O para no confundir con 1 y 0
    let c;
    do { c = Array.from({ length: 4 }, () => letras[crypto.randomInt(letras.length)]).join(''); } while (salas.has(c));
    return c;
}
const token = () => crypto.randomBytes(16).toString('hex');

function nuevaSala() {
    const s = {
        id: codigoSala(),
        adminCode: String(crypto.randomInt(100000, 1000000)),
        pantallaToken: token(),
        adminTokens: [],
        creada: Date.now(),
        juego: 'inicio',
        marca: { titulo: 'LA JUNTA', logo: '', colorFondo: '#0a0a0c', colorAcento: '#f5b301', colorCajas: '#8B4513', fuente: FUENTES[0] },
        cinta: true,
        reglas: false, autoReglas: true,
        jugadores: {},
        stats: { ...STATS_BASE },
    };
    for (const [nombre, mod] of Object.entries(juegos)) s[nombre] = mod.crear();
    salas.set(s.id, s);
    guardarSalas();
    return s;
}

// ---------- Envío de estado ----------
// Cada dispositivo recibe solo lo que le corresponde (los jugadores no ven la respuesta correcta antes de tiempo, etc.).
async function emitir(s) {
    guardarSalas();
    const sockets = await io.in(s.id).fetchSockets();
    const conectados = sockets.filter(x => x.data.rol === 'jugador').length;
    const adminConectado = sockets.some(x => x.data.rol === 'admin');
    rt(s.id).conectados = conectados;
    rt(s.id).tokensConectados = [...new Set(sockets.filter(x => x.data.rol === 'jugador').map(x => x.data.token))];
    for (const so of sockets) {
        const rol = so.data.rol;
        const vista = {
            sala: s.id,
            rol,
            juego: s.juego,
            marca: s.marca,
            cinta: s.cinta,
            reglas: s.reglas, autoReglas: s.autoReglas,
            conectados,
            adminConectado,
            ahora: Date.now(),
            muroCinta: juegos.muro.cinta(s.muro),
            ultimosJugadores: Object.values(s.jugadores).sort((a, b) => b.desde - a.desde).slice(0, 12).map(j => j.nombre),
        };
        if (rol === 'admin') { vista.stats = s.stats; vista.adminCode = s.adminCode; }
        if (rol === 'jugador') vista.yo = s.jugadores[so.data.token] || null;
        if (rol === 'pantalla') vista.adminCode = adminConectado ? null : s.adminCode;
        const ctx = { rol, token: so.data.token, sala: s };
        for (const [nombre, mod] of Object.entries(juegos)) vista[nombre] = mod.vista(s[nombre], ctx);
        so.emit('estado', vista);
    }
}

function contexto(s, socket) {
    const r = rt(s.id);
    return {
        sala: s,
        rol: socket.data.rol,
        token: socket.data.token,
        runtime: r,
        emitir: () => emitir(s),
        // Programa una acción diferida por nombre (reemplaza la anterior con el mismo nombre).
        programar(nombre, ms, fn) {
            clearTimeout(r.timers[nombre]);
            r.timers[nombre] = setTimeout(() => { delete r.timers[nombre]; fn(); emitir(s); }, ms);
        },
        cancelar(nombre) { clearTimeout(r.timers[nombre]); delete r.timers[nombre]; },
    };
}

const esColor = c => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c);
const texto = (t, max) => String(t == null ? '' : t).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

function accionSala(s, tipo, d, ctx) {
    if (tipo === 'cambiarJuego' && JUEGOS_VALIDOS.includes(d.juego)) {
        s.juego = d.juego;
        s.reglas = s.autoReglas && d.juego !== 'inicio';
        const mod = juegos[d.juego];
        if (mod && mod.alActivar) mod.alActivar(s[d.juego], ctx);
    } else if (tipo === 'marca') {
        const m = s.marca;
        if (d.titulo !== undefined) m.titulo = texto(d.titulo, 40);
        if (esColor(d.colorFondo)) m.colorFondo = d.colorFondo;
        if (esColor(d.colorAcento)) m.colorAcento = d.colorAcento;
        if (esColor(d.colorCajas)) m.colorCajas = d.colorCajas;
        if (FUENTES.includes(d.fuente)) m.fuente = d.fuente;
        if (d.logo === '') m.logo = '';
        else if (typeof d.logo === 'string' && /^data:image\/(png|jpeg|webp);base64,/.test(d.logo) && d.logo.length < 1.5e6) m.logo = d.logo;
    } else if (tipo === 'reglas') {
        s.reglas = !!d.mostrar;
    } else if (tipo === 'autoReglas') {
        s.autoReglas = !!d.activo;
    } else if (tipo === 'cinta') {
        s.cinta = !!d.activa;
    } else if (tipo === 'nuevoCodigo') {
        // Cambia el código del animador y desconecta a los demás controles.
        s.adminCode = String(crypto.randomInt(100000, 1000000));
        s.adminTokens = [ctx.token];
    } else if (tipo === 'borrarJugadores') {
        s.jugadores = {};
    }
}

// ---------- Conexiones ----------
io.on('connection', (socket) => {
    const salaDe = () => salas.get(socket.data.sala);
    const responder = (cb, datos) => { if (typeof cb === 'function') cb(datos); };

    socket.on('pantalla:entrar', (d = {}, cb) => {
        let s = salas.get(String(d.sala || '').toUpperCase());
        if (!s || s.pantallaToken !== d.token) s = nuevaSala();
        socket.data = { rol: 'pantalla', sala: s.id, token: s.pantallaToken };
        socket.join(s.id);
        responder(cb, { sala: s.id, token: s.pantallaToken });
        emitir(s);
    });

    socket.on('admin:entrar', (d = {}, cb) => {
        const s = salas.get(String(d.sala || '').toUpperCase().trim());
        if (!s) return responder(cb, { error: 'Esa sala no existe. Revisa el código en la pantalla.' });
        let t = d.token;
        if (!t || !s.adminTokens.includes(t)) {
            if (String(d.codigo || '').trim() !== s.adminCode) return responder(cb, { error: 'Código de animador incorrecto.' });
            t = token();
            s.adminTokens = [...s.adminTokens, t].slice(-5);
        }
        socket.data = { rol: 'admin', sala: s.id, token: t };
        socket.join(s.id);
        responder(cb, { ok: true, sala: s.id, token: t });
        emitir(s);
    });

    socket.on('jugador:entrar', (d = {}, cb) => {
        const s = salas.get(String(d.sala || '').toUpperCase().trim());
        if (!s) return responder(cb, { error: 'Esa sala no existe.' });
        const nombre = texto(d.nombre, 20);
        if (!nombre) return responder(cb, { error: 'Escribe tu nombre.' });
        let t = typeof d.token === 'string' && /^[0-9a-f]{32}$/.test(d.token) ? d.token : token();
        if (!s.jugadores[t]) {
            s.jugadores[t] = { pid: crypto.randomBytes(4).toString('hex'), nombre, mesa: texto(d.mesa, 10), desde: Date.now() };
            s.stats.jugadores++;
        } else {
            s.jugadores[t].nombre = nombre;
            s.jugadores[t].mesa = texto(d.mesa, 10);
        }
        socket.data = { rol: 'jugador', sala: s.id, token: t };
        socket.join(s.id);
        responder(cb, { ok: true, sala: s.id, token: t });
        emitir(s);
    });

    socket.on('accion', (d = {}, cb) => {
        const s = salaDe();
        if (!s) return responder(cb, { error: 'Sin sala' });
        const ctx = contexto(s, socket);
        const rol = socket.data.rol;
        const { juego, tipo } = d;
        const datos = d.datos || {};
        let res;
        if (juego === 'sala') {
            if (rol !== 'admin') return responder(cb, { error: 'Solo el animador' });
            accionSala(s, tipo, datos, ctx);
        } else if (juegos[juego]) {
            const mod = juegos[juego];
            const permitidas = mod.permisos[rol] || [];
            if (rol !== 'admin' && !permitidas.includes(tipo)) return responder(cb, { error: 'No permitido' });
            res = mod.accion(s[juego], tipo, datos, ctx);
            // Cuando el juego arranca, se cierran las reglas de la TV.
            if (rol !== 'jugador' && !['config', 'borrarRanking', 'aprobar', 'borrar', 'aprobarTodos', 'limpiar'].includes(tipo)) s.reglas = false;
        } else return responder(cb, { error: 'Juego desconocido' });
        responder(cb, res || { ok: true });
        emitir(s);
    });

    socket.on('disconnect', () => { const s = salaDe(); if (s) emitir(s); });
});

const PORT = process.env.PORT || 3001;
cargarSalas();
server.listen(PORT, () => console.log('La Junta corriendo en http://localhost:' + PORT));
