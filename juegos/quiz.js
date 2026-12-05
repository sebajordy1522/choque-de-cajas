// Motor común para juegos de preguntas (Trivia y Verdadero/Falso).
// Cada cliente responde desde su celular; más rápido = más puntos, y las rachas dan bonus.

function mezclar(a) {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
}

/**
 * @param {object} cfg
 * @param {object} cfg.banco         { clave: { nombre, preguntas: [...] } }
 * @param {number} cfg.tiempo        segundos por pregunta por defecto
 * @param {function} cfg.parsear     texto de "Mis preguntas" -> lista de preguntas
 * @param {function} cfg.aPregunta   pregunta del banco -> { p, ops, c }
 * @param {string} cfg.stat          nombre del contador en sala.stats
 */
module.exports = function hacerQuiz(cfg) {
    const CATEGORIAS = {
        mezcla: 'Mezcla de todo',
        ...Object.fromEntries(Object.entries(cfg.banco).map(([k, v]) => [k, v.nombre])),
        personalizadas: 'Mis preguntas',
    };

    function crear() {
        return {
            categoria: 'mezcla', cantidad: 10, tiempo: cfg.tiempo, personalizadas: '',
            estado: 'espera', // espera | pregunta | revelar | final
            preguntas: [], indice: -1, inicioPregunta: 0,
            respuestas: {}, puntos: {}, ultimoPuntaje: {}, rachas: {},
        };
    }

    function pool(t) {
        if (t.categoria === 'personalizadas') return cfg.parsear(t.personalizadas);
        if (t.categoria === 'mezcla') return Object.values(cfg.banco).flatMap(c => c.preguntas);
        return (cfg.banco[t.categoria] || Object.values(cfg.banco)[0]).preguntas;
    }

    function lanzar(t, ctx) {
        t.estado = 'pregunta';
        t.respuestas = {};
        t.inicioPregunta = Date.now();
        ctx.programar(cfg.stat, t.tiempo * 1000 + 300, () => revelar(t, ctx));
    }

    function revelar(t, ctx) {
        if (t.estado !== 'pregunta') return;
        ctx.cancelar(cfg.stat);
        t.estado = 'revelar';
        const q = t.preguntas[t.indice];
        t.ultimoPuntaje = {};
        // Los que no respondieron pierden la racha.
        for (const tok of Object.keys(t.rachas)) if (!t.respuestas[tok]) t.rachas[tok] = 0;
        for (const [tok, r] of Object.entries(t.respuestas)) {
            let pts = 0;
            if (r.op === q.c) {
                t.rachas[tok] = (t.rachas[tok] || 0) + 1;
                pts = Math.round(500 + 500 * Math.max(0, 1 - r.ms / (t.tiempo * 1000)));
                if (t.rachas[tok] >= 2) pts += Math.min(500, (t.rachas[tok] - 1) * 100);
            } else t.rachas[tok] = 0;
            t.puntos[tok] = (t.puntos[tok] || 0) + pts;
            t.ultimoPuntaje[tok] = pts;
        }
    }

    function terminar(t, ctx) {
        ctx.cancelar(cfg.stat);
        if (t.estado === 'pregunta') revelar(t, ctx);
        t.estado = 'final';
        ctx.sala.stats[cfg.stat] = (ctx.sala.stats[cfg.stat] || 0) + 1;
    }

    function accion(t, tipo, d, ctx) {
        if (tipo === 'config') {
            if (CATEGORIAS[d.categoria]) t.categoria = d.categoria;
            if (d.cantidad) t.cantidad = Math.min(30, Math.max(3, parseInt(d.cantidad) || 10));
            if (d.tiempo) t.tiempo = Math.min(60, Math.max(5, parseInt(d.tiempo) || cfg.tiempo));
            if (d.personalizadas !== undefined) t.personalizadas = String(d.personalizadas).slice(0, 20000);
        } else if (tipo === 'iniciar') {
            const disponibles = pool(t);
            if (!disponibles.length) return { error: 'No hay preguntas. Escribe las tuyas con el formato indicado.' };
            t.preguntas = mezclar(disponibles).slice(0, t.cantidad).map(cfg.aPregunta);
            t.puntos = {}; t.ultimoPuntaje = {}; t.rachas = {}; t.indice = 0;
            lanzar(t, ctx);
        } else if (tipo === 'revelar') {
            revelar(t, ctx);
        } else if (tipo === 'siguiente') {
            if (t.estado === 'pregunta') revelar(t, ctx);
            if (t.indice + 1 < t.preguntas.length) { t.indice++; lanzar(t, ctx); }
            else terminar(t, ctx);
        } else if (tipo === 'terminar') {
            terminar(t, ctx);
        } else if (tipo === 'reiniciar') {
            ctx.cancelar(cfg.stat);
            Object.assign(t, { estado: 'espera', preguntas: [], indice: -1, puntos: {}, respuestas: {}, rachas: {} });
        } else if (tipo === 'responder') {
            if (t.estado !== 'pregunta' || !ctx.token) return { error: 'Tiempo terminado' };
            if (t.respuestas[ctx.token]) return { error: 'Ya respondiste' };
            const op = parseInt(d.op);
            const q = t.preguntas[t.indice];
            if (!(op >= 0 && op < q.ops.length)) return { error: 'Opción inválida' };
            const ms = Date.now() - t.inicioPregunta;
            if (ms > t.tiempo * 1000 + 500) return { error: 'Tiempo terminado' };
            t.respuestas[ctx.token] = { op, ms };
            if (Object.keys(t.respuestas).length >= (ctx.runtime.conectados || Infinity)) {
                ctx.programar(cfg.stat, 800, () => revelar(t, ctx));
            }
        }
    }

    function ranking(t, sala) {
        return Object.entries(t.puntos).map(([tok, puntos]) => {
            const j = sala.jugadores[tok] || {};
            return { pid: j.pid, nombre: j.nombre || '?', mesa: j.mesa || '', puntos, ultimo: t.ultimoPuntaje[tok] || 0, racha: t.rachas[tok] || 0 };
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
            if (t.estado === 'revelar') v.distribucion = q.ops.map((_, i) => Object.values(t.respuestas).filter(r => r.op === i).length);
        }
        const rk = ranking(t, ctx.sala);
        v.ranking = rk.slice(0, 10);
        if (ctx.rol === 'admin') v.personalizadas = t.personalizadas;
        if (ctx.rol === 'jugador') {
            const r = t.respuestas[ctx.token];
            v.miRespuesta = r ? r.op : null;
            v.misPuntos = t.puntos[ctx.token] || 0;
            v.miUltimo = t.ultimoPuntaje[ctx.token] || 0;
            v.miRacha = t.rachas[ctx.token] || 0;
            const pos = rk.findIndex(x => x.pid === (ctx.sala.jugadores[ctx.token] || {}).pid);
            v.miPosicion = pos >= 0 ? pos + 1 : null;
        }
        return v;
    }

    function alCargar(t) { if (t.estado === 'pregunta') t.estado = 'revelar'; }

    return { crear, accion, vista, alCargar, permisos: { jugador: ['responder'] } };
};

module.exports.mezclar = mezclar;
