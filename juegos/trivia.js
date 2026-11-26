// TRIVIA: el animador lanza preguntas en la TV y los clientes responden desde su celular.
// Más puntos mientras más rápido respondas bien.
const BANCO = require('./preguntas');

const CATEGORIAS = { mezcla: 'Mezcla de todo', ...Object.fromEntries(Object.entries(BANCO).map(([k, v]) => [k, v.nombre])), personalizadas: 'Mis preguntas' };

function crear() {
    return {
        categoria: 'mezcla', cantidad: 10, tiempo: 20, personalizadas: '',
        estado: 'espera', // espera | pregunta | revelar | final
        preguntas: [], indice: -1, inicioPregunta: 0,
        respuestas: {}, puntos: {}, ultimoPuntaje: {},
    };
}

function mezclar(a) {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
}

// Formato: una pregunta por línea → "Pregunta | respuesta correcta | incorrecta | incorrecta | incorrecta"
function parsearPersonalizadas(txt) {
    return String(txt || '').split('\n').map(l => l.split('|').map(x => x.trim()).filter(Boolean))
        .filter(p => p.length >= 3).map(p => ({ p: p[0].slice(0, 160), ok: p[1].slice(0, 60), malas: p.slice(2, 5).map(x => x.slice(0, 60)) }));
}

function pool(t) {
    if (t.categoria === 'personalizadas') return parsearPersonalizadas(t.personalizadas);
    if (t.categoria === 'mezcla') return Object.values(BANCO).flatMap(c => c.preguntas);
    return (BANCO[t.categoria] || BANCO.general).preguntas;
}

function lanzar(t, ctx) {
    t.estado = 'pregunta';
    t.respuestas = {};
    t.inicioPregunta = Date.now();
    ctx.programar('trivia', t.tiempo * 1000 + 300, () => revelar(t, ctx));
}

function revelar(t, ctx) {
    if (t.estado !== 'pregunta') return;
    ctx.cancelar('trivia');
    t.estado = 'revelar';
    const q = t.preguntas[t.indice];
    t.ultimoPuntaje = {};
    for (const [tok, r] of Object.entries(t.respuestas)) {
        let pts = 0;
        if (r.op === q.c) pts = Math.round(500 + 500 * Math.max(0, 1 - r.ms / (t.tiempo * 1000)));
        t.puntos[tok] = (t.puntos[tok] || 0) + pts;
        t.ultimoPuntaje[tok] = pts;
    }
}

function accion(t, tipo, d, ctx) {
    if (tipo === 'config') {
        if (CATEGORIAS[d.categoria]) t.categoria = d.categoria;
        if (d.cantidad) t.cantidad = Math.min(30, Math.max(3, parseInt(d.cantidad) || 10));
        if (d.tiempo) t.tiempo = Math.min(60, Math.max(8, parseInt(d.tiempo) || 20));
        if (d.personalizadas !== undefined) t.personalizadas = String(d.personalizadas).slice(0, 20000);
    } else if (tipo === 'iniciar') {
        const disponibles = pool(t);
        if (disponibles.length < 1) return { error: 'No hay preguntas. Escribe las tuyas con el formato indicado.' };
        t.preguntas = mezclar(disponibles).slice(0, t.cantidad).map(q => {
            const ops = mezclar([q.ok, ...q.malas]);
            return { p: q.p, ops, c: ops.indexOf(q.ok) };
        });
        t.puntos = {}; t.ultimoPuntaje = {}; t.indice = 0;
        lanzar(t, ctx);
    } else if (tipo === 'revelar') {
        revelar(t, ctx);
    } else if (tipo === 'siguiente') {
        if (t.estado === 'pregunta') revelar(t, ctx);
        if (t.indice + 1 < t.preguntas.length) { t.indice++; lanzar(t, ctx); }
        else { t.estado = 'final'; ctx.sala.stats.partidasTrivia++; }
    } else if (tipo === 'terminar') {
        ctx.cancelar('trivia');
        if (t.estado === 'pregunta') revelar(t, ctx);
        t.estado = 'final';
        ctx.sala.stats.partidasTrivia++;
    } else if (tipo === 'reiniciar') {
        ctx.cancelar('trivia');
        t.estado = 'espera'; t.preguntas = []; t.indice = -1; t.puntos = {}; t.respuestas = {};
    } else if (tipo === 'responder') {
        if (t.estado !== 'pregunta' || !ctx.token) return { error: 'Tiempo terminado' };
        if (t.respuestas[ctx.token]) return { error: 'Ya respondiste' };
        const op = parseInt(d.op);
        const q = t.preguntas[t.indice];
        if (!(op >= 0 && op < q.ops.length)) return { error: 'Opción inválida' };
        const ms = Date.now() - t.inicioPregunta;
        if (ms > t.tiempo * 1000 + 500) return { error: 'Tiempo terminado' };
        t.respuestas[ctx.token] = { op, ms };
        // Si ya respondieron todos los conectados, se revela antes.
        if (Object.keys(t.respuestas).length >= (ctx.runtime.conectados || Infinity)) {
            ctx.programar('trivia', 800, () => revelar(t, ctx));
        }
    }
}

function ranking(t, sala) {
    return Object.entries(t.puntos).map(([tok, puntos]) => {
        const j = sala.jugadores[tok] || {};
        return { pid: j.pid, nombre: j.nombre || '?', mesa: j.mesa || '', puntos, ultimo: t.ultimoPuntaje[tok] || 0 };
    }).sort((a, b) => b.puntos - a.puntos);
}

function vista(t, ctx) {
    const v = {
        estado: t.estado, categoria: t.categoria, categorias: CATEGORIAS, cantidad: t.cantidad, tiempo: t.tiempo,
        indice: t.indice, total: t.preguntas.length, respondieron: Object.keys(t.respuestas).length,
    };
    const q = t.preguntas[t.indice];
    if (q && (t.estado === 'pregunta' || t.estado === 'revelar')) {
        v.pregunta = { texto: q.p, ops: q.ops };
        v.restanteMs = t.estado === 'pregunta' ? Math.max(0, t.inicioPregunta + t.tiempo * 1000 - Date.now()) : 0;
        if (t.estado === 'revelar' || ctx.rol === 'admin') v.correcta = q.c;
        if (t.estado === 'revelar') {
            v.distribucion = q.ops.map((_, i) => Object.values(t.respuestas).filter(r => r.op === i).length);
        }
    }
    const rk = ranking(t, ctx.sala);
    v.ranking = rk.slice(0, 10);
    if (ctx.rol === 'admin') v.personalizadas = t.personalizadas;
    if (ctx.rol === 'jugador') {
        const r = t.respuestas[ctx.token];
        v.miRespuesta = r ? r.op : null;
        v.misPuntos = t.puntos[ctx.token] || 0;
        v.miUltimo = t.ultimoPuntaje[ctx.token] || 0;
        const pos = rk.findIndex(x => x.pid === (ctx.sala.jugadores[ctx.token] || {}).pid);
        v.miPosicion = pos >= 0 ? pos + 1 : null;
    }
    return v;
}

function alCargar(t) {
    if (t.estado === 'pregunta') t.estado = 'revelar';
}

module.exports = { crear, accion, vista, alCargar, permisos: { jugador: ['responder'] } };
