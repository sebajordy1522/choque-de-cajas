// TRIVIA: 4 opciones, responde desde el celular.
const hacerQuiz = require('./quiz');
const { mezclar } = hacerQuiz;
const BANCO = require('./preguntas');

// "Pregunta | respuesta correcta | incorrecta | incorrecta | incorrecta"
function parsear(txt) {
    return String(txt || '').split('\n').map(l => l.split('|').map(x => x.trim()).filter(Boolean))
        .filter(p => p.length >= 3).map(p => ({ p: p[0].slice(0, 160), ok: p[1].slice(0, 60), malas: p.slice(2, 5).map(x => x.slice(0, 60)) }));
}

function aPregunta(q) {
    const ops = mezclar([q.ok, ...q.malas]);
    return { p: q.p, ops, c: ops.indexOf(q.ok) };
}

module.exports = hacerQuiz({ banco: BANCO, tiempo: 20, parsear, aPregunta, stat: 'partidasTrivia' });
