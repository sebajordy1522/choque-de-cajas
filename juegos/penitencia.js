// PENITENCIA: saca una carta al azar con un reto, para un jugador al azar (o el que elijas).
// Mazos para cada ocasión: familia, amigos y local. También se pueden escribir retos propios.
const MAZOS = {
    familiar: {
        nombre: '👨‍👩‍👧 Familiar (sin alcohol)',
        cartas: [
            'Imita a un animal hasta que alguien adivine cuál es',
            'Cuenta un chiste. Si nadie se ríe, cuentas otro',
            'Habla como robot hasta tu próximo turno',
            'Baila 15 segundos tu mejor paso',
            'Canta el coro de una canción que todos conozcan',
            'Di un trabalenguas sin equivocarte',
            'Haz la mímica de una película hasta que la adivinen',
            'Di 3 cosas lindas de la persona a tu derecha',
            'Imita a alguien de la mesa (con cariño)',
            'Habla con acento extranjero por 2 minutos',
            'Haz 10 sentadillas',
            'Cuenta tu momento más vergonzoso',
            'Inventa un rap de 4 líneas sobre el anfitrión',
            'No puedes decir "sí" ni "no" hasta tu próximo turno',
            'Quédate como estatua 30 segundos sin reírte',
        ],
    },
    amigos: {
        nombre: '🍻 Amigos',
        cartas: [
            'Toma un sorbo de tu trago',
            'Elige a alguien para que tome contigo',
            'Manda un audio cantando al último chat de tu WhatsApp',
            'Muestra la última foto de tu galería',
            'Haz un brindis épico de 20 segundos',
            'Cuenta tu peor cita',
            'Baila la canción que elija el grupo',
            'Responde con la verdad una pregunta del grupo',
            'Habla en tercera persona hasta tu próximo turno',
            'Haz tu mejor imitación de un famoso',
            'Intercambia un accesorio con la persona a tu izquierda',
            'Di quién de la mesa sobreviviría menos a un apocalipsis zombie',
            'El grupo elige tu foto de perfil por 1 hora',
            'Llama a alguien y cántale cumpleaños feliz (aunque no esté de cumpleaños)',
            'Cuenta un secreto que nadie de la mesa sepa',
        ],
    },
    local: {
        nombre: '🎤 En el local',
        cartas: [
            'Brinda con la mesa de al lado',
            'Canta 15 segundos al micrófono del animador',
            'Grita el nombre del local lo más fuerte que puedas',
            'Pide tu próximo trago con acento extranjero',
            'Sácate una selfie con 3 personas de otras mesas',
            'Haz que toda tu mesa haga la ola',
            'Cuenta un chiste al micrófono',
            'Baila 20 segundos frente a la pantalla',
            'Elige a alguien de otra mesa para el próximo juego',
            'Presenta el próximo juego como animador de TV',
            'Haz un comercial de 15 segundos del trago de la casa',
            'Choca las manos con 5 desconocidos',
        ],
    },
};

function crear() {
    return { mazo: 'amigos', personalizadas: '', usadas: [], actual: null, contador: 0, historial: [] };
}

function cartas(p) {
    if (p.mazo === 'personalizadas') return String(p.personalizadas || '').split('\n').map(x => x.trim().slice(0, 140)).filter(Boolean);
    return (MAZOS[p.mazo] || MAZOS.amigos).cartas;
}

function accion(p, tipo, d, ctx) {
    if (tipo === 'config') {
        if (MAZOS[d.mazo] || d.mazo === 'personalizadas') { if (p.mazo !== d.mazo) p.usadas = []; p.mazo = d.mazo; }
        if (d.personalizadas !== undefined) p.personalizadas = String(d.personalizadas).slice(0, 10000);
    } else if (tipo === 'sacar') {
        const lista = cartas(p);
        if (!lista.length) return { error: 'El mazo está vacío. Escribe tus penitencias.' };
        let libres = lista.map((_, i) => i).filter(i => !p.usadas.includes(i));
        if (!libres.length) { p.usadas = []; libres = lista.map((_, i) => i); }
        const i = libres[Math.floor(Math.random() * libres.length)];
        p.usadas.push(i);
        // Para quién: el nombre que mande el animador, o un jugador conectado al azar.
        let para = String(d.para || '').trim().slice(0, 24);
        if (!para && d.alAzar !== false) {
            const conectados = (ctx.runtime.tokensConectados || []).map(t => ctx.sala.jugadores[t]).filter(Boolean);
            if (conectados.length) para = conectados[Math.floor(Math.random() * conectados.length)].nombre;
        }
        p.contador++;
        p.actual = { n: p.contador, texto: lista[i], para, t: Date.now() };
        p.historial.unshift({ texto: lista[i], para, t: Date.now() });
        p.historial = p.historial.slice(0, 20);
        ctx.sala.stats.penitencias = (ctx.sala.stats.penitencias || 0) + 1;
    }
}

function vista(p, ctx) {
    const v = { mazo: p.mazo, mazos: Object.fromEntries(Object.entries(MAZOS).map(([k, m]) => [k, m.nombre])), actual: p.actual, historial: p.historial.slice(0, 8) };
    if (ctx.rol === 'admin') v.personalizadas = p.personalizadas;
    return v;
}

module.exports = { crear, accion, vista, permisos: {} };
