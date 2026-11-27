// VERDADERO O FALSO: rondas rapidísimas de 10 segundos.
const hacerQuiz = require('./quiz');

const v = (p, verdad) => ({ p, v: verdad });
const BANCO = {
    curiosidades: {
        nombre: 'Curiosidades',
        preguntas: [
            v('Los pulpos tienen tres corazones', true),
            v('La Gran Muralla China se ve a simple vista desde la Luna', false),
            v('El tomate es, botánicamente, una fruta', true),
            v('Los murciélagos son ciegos', false),
            v('El Sol es una estrella', true),
            v('Las jirafas tienen la misma cantidad de vértebras en el cuello que los humanos', true),
            v('Los tiburones son mamíferos', false),
            v('La miel puede durar miles de años sin echarse a perder', true),
            v('Los avestruces esconden la cabeza en la tierra cuando tienen miedo', false),
            v('Los humanos usamos solo el 10% del cerebro', false),
            v('La luz del Sol tarda unos 8 minutos en llegar a la Tierra', true),
            v('Los koalas son osos', false),
            v('El diamante está hecho de carbono', true),
            v('La sandía tiene más de 90% de agua', true),
            v('Los perros ven solo en blanco y negro', false),
            v('Los camellos guardan agua en sus jorobas', false),
            v('Un rayo nunca cae dos veces en el mismo lugar', false),
            v('La Torre Eiffel es un poco más alta en verano', true),
            v('El chicle tragado tarda 7 años en digerirse', false),
            v('El océano Atlántico es el más grande del mundo', false),
            v('El corazón humano tiene cuatro cavidades', true),
            v('Australia es más ancha que la Luna', true),
        ],
    },
    fiesta: {
        nombre: 'Fiesta y cultura pop',
        preguntas: [
            v('El tequila se hace con cactus', false),
            v('El vodka solo puede hacerse con papas', false),
            v('El ron se elabora a partir de la caña de azúcar o sus derivados', true),
            v('Un espumante solo puede llamarse "Champagne" si viene de esa región de Francia', true),
            v('La cerveza es una de las bebidas alcohólicas más antiguas del mundo', true),
            v('Michael Jordan jugó béisbol profesional', true),
            v('Lionel Messi nació en Rosario, Argentina', true),
            v('Los Juegos Olímpicos modernos comenzaron en 1896', true),
            v('Un partido de tenis puede terminar en empate', false),
            v('"Titanic" ganó el Óscar a Mejor Película', true),
            v('Shrek es un troll', false),
            v('Los Beatles eran de Liverpool', true),
        ],
    },
};

// "Afirmación | V" o "Afirmación | F"
function parsear(txt) {
    return String(txt || '').split('\n').map(l => l.split('|').map(x => x.trim()))
        .filter(p => p.length >= 2 && p[0] && /^[vf]/i.test(p[1]))
        .map(p => ({ p: p[0].slice(0, 160), v: /^v/i.test(p[1]) }));
}

function aPregunta(q) {
    return { p: q.p, ops: ['Verdadero', 'Falso'], c: q.v ? 0 : 1 };
}

module.exports = hacerQuiz({ banco: BANCO, tiempo: 10, parsear, aPregunta, stat: 'partidasVF' });
