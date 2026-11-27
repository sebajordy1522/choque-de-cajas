// SEGUNDERO: todos detienen un cronómetro en su celular intentando clavar el tiempo exacto.
// El cronómetro se ve al principio y después se esconde: hay que contar "a ciegas".
// El tiempo se mide en el propio celular (así la señal del WiFi no afecta a nadie).

function crear() {
    return {
        modo: 'aleatorio', // aleatorio | fijo
        objetivoFijo: 5000, ocultarMs: 1500,
        estado: 'espera', // espera | corriendo | resultados
        ronda: 0, objetivo: 0, inicio: 0,
        intentos: {}, // token -> ms
        puntos: {},
    };
}

const PUNTOS = [5, 3, 2, 1];

function cerrar(s, ctx) {
    if (s.estado !== 'corriendo') return;
    ctx.cancelar('segundero');
    s.estado = 'resultados';
    const orden = Object.entries(s.intentos).sort((a, b) => Math.abs(a[1] - s.objetivo) - Math.abs(b[1] - s.objetivo));
    orden.forEach(([tok], i) => { s.puntos[tok] = (s.puntos[tok] || 0) + (PUNTOS[i] || 0); });
    ctx.sala.stats.rondasSegundero = (ctx.sala.stats.rondasSegundero || 0) + 1;
}

function accion(s, tipo, d, ctx) {
    if (tipo === 'config') {
        if (d.modo === 'fijo' || d.modo === 'aleatorio') s.modo = d.modo;
        if (d.objetivoFijo) s.objetivoFijo = Math.min(30000, Math.max(2000, Math.round(parseFloat(d.objetivoFijo) * 1000) || 5000));
        if (d.ocultarMs !== undefined) s.ocultarMs = Math.min(5000, Math.max(0, Math.round(parseFloat(d.ocultarMs) * 1000) || 0));
    } else if (tipo === 'iniciar') {
        ctx.cancelar('segundero');
        s.ronda++;
        // Objetivo aleatorio entre 3,00 y 10,00 s (en décimas para que sea "redondo")
        s.objetivo = s.modo === 'fijo' ? s.objetivoFijo : (30 + Math.floor(Math.random() * 71)) * 100;
        s.inicio = Date.now();
        s.intentos = {};
        s.estado = 'corriendo';
        ctx.programar('segundero', s.objetivo + 8000, () => cerrar(s, ctx));
    } else if (tipo === 'parar') {
        if (s.estado !== 'corriendo' || !ctx.token) return { error: 'La ronda no está activa' };
        if (s.intentos[ctx.token] !== undefined) return { error: 'Ya paraste' };
        const ms = Math.round(Number(d.ms));
        if (!(ms > 0 && ms < 60000)) return { error: 'Tiempo inválido' };
        s.intentos[ctx.token] = ms;
        if (Object.keys(s.intentos).length >= (ctx.runtime.conectados || Infinity)) ctx.programar('segundero', 600, () => cerrar(s, ctx));
    } else if (tipo === 'cerrar') {
        cerrar(s, ctx);
    } else if (tipo === 'reiniciar') {
        ctx.cancelar('segundero');
        Object.assign(s, { estado: 'espera', ronda: 0, intentos: {}, puntos: {} });
    }
}

function vista(s, ctx) {
    const nombre = tok => (ctx.sala.jugadores[tok] || {}).nombre || '?';
    const pid = tok => (ctx.sala.jugadores[tok] || {}).pid;
    const v = {
        modo: s.modo, objetivoFijo: s.objetivoFijo, ocultarMs: s.ocultarMs,
        estado: s.estado, ronda: s.ronda, objetivo: s.objetivo,
        transcurridoMs: s.estado === 'corriendo' ? Date.now() - s.inicio : 0,
        pararon: Object.keys(s.intentos).length,
        total: Object.entries(s.puntos).map(([t, p]) => ({ pid: pid(t), nombre: nombre(t), puntos: p })).sort((a, b) => b.puntos - a.puntos).slice(0, 10),
    };
    if (s.estado === 'resultados') {
        v.resultados = Object.entries(s.intentos)
            .map(([t, ms]) => ({ pid: pid(t), nombre: nombre(t), ms, dif: ms - s.objetivo }))
            .sort((a, b) => Math.abs(a.dif) - Math.abs(b.dif));
    }
    if (ctx.rol === 'jugador') {
        v.miIntento = s.intentos[ctx.token] !== undefined ? s.intentos[ctx.token] : null;
        v.misPuntos = s.puntos[ctx.token] || 0;
    }
    return v;
}

function alCargar(s) { if (s.estado === 'corriendo') s.estado = 'espera'; }

module.exports = { crear, accion, vista, alCargar, permisos: { jugador: ['parar'] } };
