// RULETA: tres modos
//  - premios: gira por premios (tragos, descuentos, penitencias…). El tamaño de cada sector es su probabilidad real.
//  - juegos:  elige al azar el próximo juego.
//  - rifa:    saca un número de un rango (ej. 01 al 134) sin repetir.
// Al GIRAR la ruleta da vueltas sin parar; el resultado se sortea recién cuando alguien aprieta STOP.
const FRENADO = 4500;      // ms que tarda en frenar después del STOP
const AUTO_PARAR = 30000;  // si nadie la para, frena sola


const PRESETS = {
    local: [['🥃 Shot gratis', 1], ['🍻 2x1 en tragos', 1], ['🍟 Papas fritas', 1], ['😈 Penitencia', 2], ['🔁 Otra vuelta', 2], ['💸 10% de descuento', 1], ['😅 Sigue participando', 3]],
    casa: [['🎵 Elige la música', 1], ['😈 Penitencia', 2], ['🥂 Brindis general', 1], ['🧽 Te salvas de lavar', 1], ['👉 Elige quién toma', 1], ['🔁 Otra vuelta', 1], ['👑 Eres el rey/reina por 10 min', 1]],
};

const JUEGOS = { trivia: '❓ Trivia', vf: '✅ Verdadero o Falso', memorice: '🧠 Memorice', choque: '💣 Cajas Explosivas', segundero: '⏱️ Segundero', penitencia: '😈 Penitencia', muro: '💬 Muro' };

const desdePreset = (p) => PRESETS[p].map(([t, peso]) => ({ t, peso }));

function crear() {
    return {
        modo: 'premios',
        premios: desdePreset('local'),
        juegos: ['trivia', 'vf', 'memorice', 'choque', 'segundero', 'penitencia'],
        rifa: { desde: 1, hasta: 100, sacados: [], titulo: 'RIFA' },
        giro: null, // { n, modo, fase: 'libre'|'frenando', indice, valor, desvio, quien, t, tFreno }
        girando: false, contador: 0, historial: [],
        paranJugadores: false, // si es true, el primer jugador que toque STOP en su celular la para
    };
}

function elegirPonderado(lista) {
    const total = lista.reduce((a, x) => a + x.peso, 0);
    let r = Math.random() * total;
    for (let i = 0; i < lista.length; i++) { r -= lista[i].peso; if (r < 0) return i; }
    return lista.length - 1;
}

function accion(r, tipo, d, ctx) {
    const texto = (t, max) => String(t == null ? '' : t).trim().slice(0, max);
    if (tipo === 'config') {
        if (['premios', 'juegos', 'rifa'].includes(d.modo)) r.modo = d.modo;
        if (Array.isArray(d.premios)) {
            const p = d.premios.map(x => ({ t: texto(x.t, 30), peso: Math.min(10, Math.max(1, parseInt(x.peso) || 1)) })).filter(x => x.t).slice(0, 16);
            if (p.length >= 2) r.premios = p;
        }
        if (d.preset && PRESETS[d.preset]) r.premios = desdePreset(d.preset);
        if (d.paranJugadores !== undefined) r.paranJugadores = !!d.paranJugadores;
        if (Array.isArray(d.juegos)) {
            const j = d.juegos.filter(x => JUEGOS[x]);
            if (j.length >= 2) r.juegos = j;
        }
        if (d.rifa) {
            const desde = parseInt(d.rifa.desde), hasta = parseInt(d.rifa.hasta);
            if (desde >= 0 && hasta > desde && hasta - desde <= 100000) {
                if (desde !== r.rifa.desde || hasta !== r.rifa.hasta) r.rifa.sacados = [];
                r.rifa.desde = desde; r.rifa.hasta = hasta;
            }
            if (d.rifa.titulo !== undefined) r.rifa.titulo = texto(d.rifa.titulo, 40) || 'RIFA';
        }
    } else if (tipo === 'girar') {
        if (r.girando) return { error: 'La ruleta ya está girando' };
        if (r.modo === 'rifa' && r.rifa.hasta - r.rifa.desde + 1 - r.rifa.sacados.length <= 0) return { error: 'Ya salieron todos los números. Reinicia la rifa.' };
        r.contador++;
        r.giro = { n: r.contador, modo: r.modo, fase: 'libre', t: Date.now() };
        r.girando = true;
        ctx.sala.stats.girosRuleta = (ctx.sala.stats.girosRuleta || 0) + 1;
        ctx.programar('ruleta', AUTO_PARAR, () => frenar(r, ctx, ''));
    } else if (tipo === 'parar') {
        if (!r.girando || !r.giro || r.giro.fase !== 'libre') return { error: ctx.rol === 'jugador' ? '¡Alguien la paró primero!' : 'La ruleta no está girando' };
        if (ctx.rol === 'jugador' && !r.paranJugadores) return { error: 'Solo el anfitrión puede parar la ruleta' };
        const quien = ctx.rol === 'jugador' ? ((ctx.sala.jugadores[ctx.token] || {}).nombre || '') : '';
        frenar(r, ctx, quien);
    } else if (tipo === 'reiniciarRifa') {
        r.rifa.sacados = [];
    }
}

// Sortea el resultado en el momento del STOP y deja que la ruleta frene hasta él.
function frenar(r, ctx, quien) {
    if (!r.girando || r.giro.fase !== 'libre') return;
    let indice = 0, valor;
    if (r.modo === 'premios') {
        indice = elegirPonderado(r.premios);
        valor = r.premios[indice].t;
    } else if (r.modo === 'juegos') {
        indice = Math.floor(Math.random() * r.juegos.length);
        valor = r.juegos[indice];
    } else {
        const { desde, hasta, sacados } = r.rifa;
        // Se elige el k-ésimo número libre: funciona bien aunque el rango sea grande.
        let k = Math.floor(Math.random() * (hasta - desde + 1 - sacados.length));
        const usados = new Set(sacados);
        for (let n = desde; n <= hasta; n++) { if (usados.has(n)) continue; if (k-- === 0) { valor = n; break; } }
        r.rifa.sacados.push(valor);
    }
    // Ángulo dentro del sector, para que no caiga siempre justo al medio.
    Object.assign(r.giro, { fase: 'frenando', indice, valor, desvio: 0.15 + Math.random() * 0.7, quien, tFreno: Date.now() });
    ctx.programar('ruleta', FRENADO, () => {
        r.girando = false;
        const etiqueta = r.modo === 'juegos' ? JUEGOS[valor] : r.modo === 'rifa' ? formatoRifa(r, valor) : valor;
        r.historial.unshift({ modo: r.modo, valor: etiqueta, quien, t: Date.now() });
        r.historial = r.historial.slice(0, 20);
    });
}

function formatoRifa(r, n) {
    const dig = Math.max(2, String(r.rifa.hasta).length);
    return String(n).padStart(dig, '0');
}

function vista(r) {
    return {
        modo: r.modo, premios: r.premios, juegos: r.juegos, nombresJuegos: JUEGOS, presets: Object.keys(PRESETS),
        rifa: { desde: r.rifa.desde, hasta: r.rifa.hasta, titulo: r.rifa.titulo, sacados: r.rifa.sacados.slice(-30).map(n => formatoRifa(r, n)), cantidadSacados: r.rifa.sacados.length, digitos: Math.max(2, String(r.rifa.hasta).length) },
        giro: r.giro, girando: r.girando, frenado: FRENADO, paranJugadores: r.paranJugadores, historial: r.historial.slice(0, 10),
        resultado: r.giro && !r.girando && r.giro.valor !== undefined ? (r.giro.modo === 'juegos' ? r.giro.valor : r.giro.modo === 'rifa' ? formatoRifa(r, r.giro.valor) : r.giro.valor) : null,
    };
}

function alCargar(r) {
    // Si el servidor se reinició con la ruleta en el aire, se descarta ese giro.
    if (r.girando && r.giro && r.giro.fase === 'libre') r.giro = null;
    r.girando = false;
}

module.exports = { crear, accion, vista, alCargar, permisos: { jugador: ['parar'], pantalla: ['parar'] }, JUEGOS };
