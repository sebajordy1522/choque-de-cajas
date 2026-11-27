// CHOQUE DE CAJAS: 5 niveles, 2 cajas por nivel. Una de ellas puede tener bomba.
// El resultado se decide en el servidor en el momento del disparo, según la dificultad elegida.
const PROB_BOMBA = { facil: 0.35, normal: 0.5, dificil: 0.65 };
const DURACION_DISPARO = 2800; // ms que dura la animación en la TV antes de avanzar
const FILAS = ['arriba', 'abajo'];

function crear() {
    return {
        premios: ['Shot Tequila', 'Piscola', 'Tabla Mixta', '2x1 Tragos', 'GRAN PREMIO VIP'],
        etiquetas: { arriba: 'ARRIBA', abajo: 'ABAJO' },
        dificultad: 'normal',
        primerNivelSeguro: true,
        jugador: '',
        fase: 1,
        estado: 'jugando', // jugando | disparando | perdio | gano | planto
        cajas: { arriba: [null, null, null, null, null], abajo: [null, null, null, null, null] },
        disparo: null, // { n, fila, fase, boom, t }
        premioGanado: null,
        contador: 0,
        historial: [], // { jugador, resultado, premio, t }
    };
}

function probabilidadGanar(c) {
    const niveles = c.primerNivelSeguro ? 4 : 5;
    return Math.pow(1 - PROB_BOMBA[c.dificultad], niveles);
}

function reiniciar(c, jugador) {
    Object.assign(c, {
        jugador: jugador !== undefined ? jugador : c.jugador,
        fase: 1, estado: 'jugando', disparo: null, premioGanado: null,
        cajas: { arriba: [null, null, null, null, null], abajo: [null, null, null, null, null] },
    });
}

function registrar(c, sala, resultado, premio) {
    c.historial.unshift({ jugador: c.jugador || 'Sin nombre', resultado, premio, t: Date.now() });
    c.historial = c.historial.slice(0, 30);
    sala.stats.partidasChoque++;
    if (premio) sala.stats.premiosChoque++;
}

function accion(c, tipo, d, ctx) {
    const texto = (t, max) => String(t == null ? '' : t).trim().slice(0, max);
    if (tipo === 'disparar') {
        if (c.estado !== 'jugando' || !FILAS.includes(d.fila)) return { error: 'Ahora no se puede disparar' };
        const seguro = c.fase === 1 && c.primerNivelSeguro;
        const boom = !seguro && Math.random() < PROB_BOMBA[c.dificultad];
        c.contador++;
        c.disparo = { n: c.contador, fila: d.fila, fase: c.fase, boom, t: Date.now() };
        c.cajas[d.fila][c.fase - 1] = boom ? 'boom' : 'ok';
        c.estado = 'disparando';
        ctx.programar('choque', DURACION_DISPARO, () => {
            if (boom) {
                c.estado = 'perdio';
                registrar(c, ctx.sala, 'perdió en nivel ' + c.fase, null);
            } else if (c.fase === 5) {
                c.estado = 'gano';
                c.premioGanado = c.premios[4];
                registrar(c, ctx.sala, 'ganó todo', c.premioGanado);
            } else {
                c.fase++;
                c.estado = 'jugando';
            }
        });
    } else if (tipo === 'plantarse') {
        if (c.estado !== 'jugando' || c.fase < 2) return { error: 'Todavía no hay premio para llevarse' };
        c.estado = 'planto';
        c.premioGanado = c.premios[c.fase - 2];
        registrar(c, ctx.sala, 'se plantó en nivel ' + (c.fase - 1), c.premioGanado);
    } else if (tipo === 'nueva') {
        ctx.cancelar('choque');
        reiniciar(c, texto(d.jugador, 24));
    } else if (tipo === 'jugador') {
        c.jugador = texto(d.jugador, 24);
    } else if (tipo === 'config') {
        if (Array.isArray(d.premios) && d.premios.length === 5) c.premios = d.premios.map(p => texto(p, 30) || '—');
        if (d.etiquetas) {
            c.etiquetas.arriba = texto(d.etiquetas.arriba, 16) || 'ARRIBA';
            c.etiquetas.abajo = texto(d.etiquetas.abajo, 16) || 'ABAJO';
        }
        if (PROB_BOMBA[d.dificultad] !== undefined) c.dificultad = d.dificultad;
        if (d.primerNivelSeguro !== undefined) c.primerNivelSeguro = !!d.primerNivelSeguro;
    }
}

function vista(c) {
    return {
        premios: c.premios, etiquetas: c.etiquetas, dificultad: c.dificultad, primerNivelSeguro: c.primerNivelSeguro,
        jugador: c.jugador, fase: c.fase, estado: c.estado, cajas: c.cajas, disparo: c.disparo,
        premioGanado: c.premioGanado, historial: c.historial.slice(0, 10),
        probGanar: probabilidadGanar(c), duracionDisparo: DURACION_DISPARO,
    };
}

function alCargar(c) {
    // Si el servidor se apagó en medio de un disparo, se resuelve como si hubiera terminado.
    if (c.estado === 'disparando' && c.disparo) {
        if (c.disparo.boom) c.estado = 'perdio';
        else if (c.fase === 5) { c.estado = 'gano'; c.premioGanado = c.premios[4]; }
        else { c.fase++; c.estado = 'jugando'; }
    }
}

module.exports = { crear, accion, vista, alCargar, permisos: {} };
