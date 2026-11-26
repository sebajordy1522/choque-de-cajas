// MURO: los clientes mandan mensajes desde su celular y aparecen en la TV.
// Con moderación activada, el animador aprueba cada mensaje antes de que salga en pantalla.
const ESPERA_MS = 8000; // tiempo mínimo entre mensajes de una misma persona
const MAX_TEXTO = 120;

// Filtro básico. No es perfecto: para noches delicadas, activa la moderación.
const GROSERIAS = ['conchetumare', 'conchetumadre', 'concha tu madre', 'culiao', 'culiado', 'hijo de puta', 'hdp', 'puta', 'puto', 'mierda',
    'maricon', 'maricón', 'zorra', 'perra', 'verga', 'pendejo', 'chucha', 'ctm', 'csm', 'qlo', 'ql'];
const reGroserias = new RegExp('(^|[^a-záéíóúñ])(' + GROSERIAS.map(g => g.replace(/ /g, '\\s+')).join('|') + ')(?=$|[^a-záéíóúñ])', 'gi');

function limpiar(txt) {
    return String(txt || '')
        .replace(/[\u0000-\u001f]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, MAX_TEXTO)
        .replace(/(https?:\/\/|www\.)\S+/gi, '[link]')
        .replace(reGroserias, (m, pre, g) => pre + g[0] + '*'.repeat(g.length - 1));
}

function crear() {
    return { mensajes: [], moderacion: false, contador: 0 };
}

function agregar(m, nombre, texto, aprobado, especial) {
    m.contador++;
    m.mensajes.push({ id: m.contador, nombre, texto, aprobado, especial: !!especial, t: Date.now() });
    if (m.mensajes.length > 80) m.mensajes = m.mensajes.slice(-80);
}

function accion(m, tipo, d, ctx) {
    if (tipo === 'enviar') {
        const texto = limpiar(d.texto);
        if (!texto) return { error: 'Escribe algo' };
        if (ctx.rol === 'admin') {
            agregar(m, '📢 ' + (ctx.sala.marca.titulo || 'El local'), texto, true, true);
            return { ok: true };
        }
        const jugador = ctx.sala.jugadores[ctx.token];
        if (!jugador) return { error: 'Primero escribe tu nombre' };
        const ultimo = ctx.runtime.ultimoMensaje[ctx.token] || 0;
        const falta = ESPERA_MS - (Date.now() - ultimo);
        if (falta > 0) return { error: `Espera ${Math.ceil(falta / 1000)} s para mandar otro` };
        ctx.runtime.ultimoMensaje[ctx.token] = Date.now();
        agregar(m, jugador.nombre + (jugador.mesa ? ' · Mesa ' + jugador.mesa : ''), texto, !m.moderacion);
        ctx.sala.stats.mensajes++;
        return { ok: true, pendiente: m.moderacion };
    } else if (tipo === 'aprobar') {
        const msg = m.mensajes.find(x => x.id === d.id);
        if (msg) msg.aprobado = true;
    } else if (tipo === 'aprobarTodos') {
        m.mensajes.forEach(x => { x.aprobado = true; });
    } else if (tipo === 'borrar') {
        m.mensajes = m.mensajes.filter(x => x.id !== d.id);
    } else if (tipo === 'limpiar') {
        m.mensajes = [];
    } else if (tipo === 'config') {
        if (d.moderacion !== undefined) m.moderacion = !!d.moderacion;
    }
}

function vista(m, ctx) {
    if (ctx.rol === 'admin') return { moderacion: m.moderacion, mensajes: m.mensajes.slice(-50).reverse() };
    return { moderacion: m.moderacion, mensajes: m.mensajes.filter(x => x.aprobado).slice(-30) };
}

function cinta(m) {
    return m.mensajes.filter(x => x.aprobado).slice(-15).map(x => ({ id: x.id, nombre: x.nombre, texto: x.texto }));
}

module.exports = { crear, accion, vista, cinta, permisos: { jugador: ['enviar'] } };
