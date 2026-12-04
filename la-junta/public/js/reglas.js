// Reglas de cada juego y "Junti", la mascota que las explica en la TV.
const REGLAS = {
    inicio: { nombre: 'Bienvenida', emoji: '🎉', corta: 'Escanea el QR y únete', pasos: ['Escanea el código QR con tu celular.', 'Escribe tu nombre (y tu mesa, si estás en un local).', '¡Listo! Tu celular será tu control en cada juego.'] },
    trivia: { nombre: 'Trivia', emoji: '❓', corta: 'Responde rápido y suma puntos', pasos: ['Aparece una pregunta en la pantalla con 4 respuestas.', 'Toca en tu celular el color de la respuesta correcta.', 'Más rápido = más puntos. ¡Las rachas dan bonus! 🔥'] },
    vf: { nombre: 'Verdadero o Falso', emoji: '✅', corta: '10 segundos para decidir', pasos: ['Aparece una afirmación en la pantalla.', 'Toca VERDADERO o FALSO en tu celular.', 'Solo tienes 10 segundos. Encadena aciertos para el bonus 🔥'] },
    memorice: { nombre: 'Memorice', emoji: '🧠', corta: 'Encuentra los pares', pasos: ['Da vuelta dos cartas por turno.', 'Si son iguales, el par es tuyo. Si no, se vuelven a tapar: ¡memorízalas!', 'Gana quien encuentre más pares (o termine en menos movimientos).'] },
    choque: { nombre: 'Cajas Explosivas', emoji: '💣', corta: 'Elige bien o ¡BOOM!', pasos: ['En cada nivel hay dos cajas. Una puede tener una bomba 💣.', 'Elige arriba o abajo. Si te salvas, subes de nivel y de premio.', '¿Te arriesgas o te plantas con el premio que llevas?'] },
    segundero: { nombre: 'Segundero', emoji: '⏱️', corta: 'Para el reloj en el segundo exacto', pasos: ['La pantalla muestra un tiempo objetivo, por ejemplo 7,00 s.', 'Tu cronómetro arranca y a los pocos segundos se esconde.', 'Toca PARAR cuando creas que llegaste. ¡El más cercano gana!'] },
    ruleta: { nombre: 'Ruleta', emoji: '🎡', corta: 'Que decida la suerte', pasos: ['El anfitrión hace girar la ruleta… ¡y no para!', 'Cuando alguien toca STOP, frena de a poco y cae en un premio, una penitencia o el próximo juego.', 'En modo rifa sale un número: ¡revisa tu boleto!'] },
    penitencia: { nombre: 'Penitencia', emoji: '😈', corta: 'Cumple el reto', pasos: ['Sale una carta con un reto para alguien del grupo.', 'El elegido tiene que cumplirlo… ¡sin excusas!', 'Si no lo hace, el grupo decide un castigo peor 😏'] },
    muro: { nombre: 'Muro', emoji: '💬', corta: 'Tus mensajes en la pantalla', pasos: ['Escribe un saludo, una dedicatoria o lo que quieras.', 'Tu mensaje aparece en la pantalla grande.', 'Sé buena onda: los mensajes groseros se bloquean.'] },
};

// Mascota en SVG (no necesita imágenes externas).
function svgJunti(tam = 140) {
    return `<svg class="junti" width="${tam}" height="${tam}" viewBox="0 0 120 120" aria-hidden="true">
        <path d="M44 22 L60 -2 L76 22 Z" fill="#ff4d6d" stroke="#000" stroke-width="3"/>
        <circle cx="60" cy="-2" r="6" fill="#ffd43b" stroke="#000" stroke-width="2"/>
        <path d="M50 22 L54 12 M60 22 L60 8 M70 22 L66 12" stroke="#fff" stroke-width="3"/>
        <circle cx="60" cy="66" r="46" fill="var(--acento, #f5b301)" stroke="#000" stroke-width="4"/>
        <ellipse cx="44" cy="58" rx="9" ry="12" fill="#fff" stroke="#000" stroke-width="3"/>
        <ellipse cx="76" cy="58" rx="9" ry="12" fill="#fff" stroke="#000" stroke-width="3"/>
        <circle class="pupila" cx="46" cy="61" r="5" fill="#000"/>
        <circle class="pupila" cx="78" cy="61" r="5" fill="#000"/>
        <circle cx="32" cy="80" r="7" fill="#ff8fa3" opacity=".6"/>
        <circle cx="88" cy="80" r="7" fill="#ff8fa3" opacity=".6"/>
        <ellipse class="boca" cx="60" cy="86" rx="13" ry="8" fill="#5c0f1c" stroke="#000" stroke-width="3"/>
    </svg>`;
}
