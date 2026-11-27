// MEMORICE: encuentra los pares. Se juega tocando la TV o desde el control del animador.
const TEMAS = {
    tragos: ['🍺', '🍷', '🍸', '🍹', '🥃', '🍾', '🧉', '🍶', '🥂', '🍻', '🧊', '🍋'],
    comida: ['🍕', '🍔', '🌮', '🍟', '🌭', '🍗', '🥨', '🍣', '🍩', '🧀', '🥑', '🌶️'],
    animales: ['🐶', '🐱', '🦁', '🐸', '🐵', '🐼', '🦊', '🐷', '🐙', '🦄', '🐧', '🐢'],
    numeros: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
};
const TEMAS_NOMBRE = { tragos: '🍹 Tragos', comida: '🍕 Comida', animales: '🐶 Animales', numeros: '🔢 Números' };

function crear() {
    return {
        pares: 8, tema: 'tragos', modo: 1, nombres: ['Jugador 1', 'Jugador 2'],
        mazo: [], volteadas: [], encontradas: [], bloqueado: false,
        movimientos: 0, turno: 0, puntos: [0, 0],
        estado: 'espera', // espera | jugando | gano
        inicio: 0, fin: 0, ranking: [],
        contador: 0, ultimoPar: null, fallo: null, // para animar aciertos y errores en la TV
    };
}

function nueva(m) {
    const valores = TEMAS[m.tema].slice(0, m.pares);
    const mazo = [...valores, ...valores].map((v, i) => ({ id: i, v }));
    for (let i = mazo.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mazo[i], mazo[j]] = [mazo[j], mazo[i]]; }
    Object.assign(m, { mazo, volteadas: [], encontradas: [], bloqueado: false, ultimoPar: null, fallo: null, movimientos: 0, turno: 0, puntos: [0, 0], estado: 'jugando', inicio: 0, fin: 0 });
}

function accion(m, tipo, d, ctx) {
    if (tipo === 'config') {
        if (TEMAS[d.tema]) m.tema = d.tema;
        if (d.pares) m.pares = Math.min(12, Math.max(3, parseInt(d.pares) || 8));
        if (d.modo) m.modo = d.modo == 2 ? 2 : 1;
        if (Array.isArray(d.nombres)) m.nombres = [0, 1].map(i => String(d.nombres[i] || '').trim().slice(0, 20) || 'Jugador ' + (i + 1));
    } else if (tipo === 'nueva') {
        ctx.cancelar('memorice');
        nueva(m);
    } else if (tipo === 'voltear') {
        if (m.estado !== 'jugando' || m.bloqueado) return;
        const carta = m.mazo.find(c => c.id === d.id);
        if (!carta || m.volteadas.includes(carta.id) || m.encontradas.includes(carta.v)) return;
        if (!m.inicio) m.inicio = Date.now();
        m.volteadas.push(carta.id);
        if (m.volteadas.length < 2) return;
        m.movimientos++;
        const [a, b] = m.volteadas.map(id => m.mazo.find(c => c.id === id));
        if (a.v === b.v) {
            m.encontradas.push(a.v);
            m.volteadas = [];
            m.contador = (m.contador || 0) + 1;
            m.ultimoPar = { n: m.contador, ids: [a.id, b.id] };
            m.puntos[m.turno]++;
            if (m.encontradas.length === m.pares) {
                m.estado = 'gano';
                m.fin = Date.now();
                ctx.sala.stats.partidasMemorice++;
                if (m.modo === 1) {
                    m.ranking.push({ nombre: m.nombres[0], mov: m.movimientos, seg: Math.round((m.fin - m.inicio) / 1000), pares: m.pares });
                    m.ranking.sort((x, y) => x.mov - y.mov || x.seg - y.seg);
                    m.ranking = m.ranking.slice(0, 10);
                }
            }
        } else {
            m.bloqueado = true;
            m.contador = (m.contador || 0) + 1;
            m.fallo = { n: m.contador, ids: [a.id, b.id] };
            ctx.programar("memorice", 1400, () => {
                m.volteadas = [];
                m.bloqueado = false;
                if (m.modo === 2) m.turno = 1 - m.turno;
            });
        }
    } else if (tipo === 'borrarRanking') {
        m.ranking = [];
    }
}

function vista(m) {
    return {
        pares: m.pares, tema: m.tema, temas: TEMAS_NOMBRE, modo: m.modo, nombres: m.nombres,
        mazo: m.mazo.map(c => {
            const encontrada = m.encontradas.includes(c.v);
            const visible = encontrada || m.volteadas.includes(c.id);
            return { id: c.id, v: visible ? c.v : null, encontrada };
        }),
        movimientos: m.movimientos, turno: m.turno, puntos: m.puntos, estado: m.estado,
        segundos: m.inicio ? Math.round(((m.fin || Date.now()) - m.inicio) / 1000) : 0,
        corriendo: m.estado === 'jugando' && !!m.inicio,
        ranking: m.ranking,
        bloqueado: m.bloqueado, ultimoPar: m.ultimoPar, fallo: m.fallo,
    };
}

function alCargar(m) { m.volteadas = []; m.bloqueado = false; }
function alActivar(m) { if (m.estado === 'espera') nueva(m); }

module.exports = { crear, accion, vista, alCargar, alActivar, permisos: { pantalla: ['voltear'] } };
