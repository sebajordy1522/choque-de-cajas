# La Junta 🎉 (versión nueva)

Juegos rápidos para juntarse **en casa, con amigos o en un local**. Una pantalla (TV, notebook o tablet) muestra el juego y cada persona juega desde su celular escaneando un QR, sin instalar nada.

> La versión anterior (bares) sigue intacta en la raíz del repositorio. Esta carpeta es independiente.

## Juegos

| Juego | Qué es |
|---|---|
| ❓ Trivia | 4 opciones, responde desde el celular. Más rápido = más puntos, rachas con bonus 🔥 |
| ✅ Verdadero o Falso | Rondas de 10 segundos. Mismo sistema de puntos y rachas |
| 🧠 Memorice | Encuentra los pares. Animación al acertar ("¡PAR!") y al fallar (las cartas tiemblan en rojo y quedan visibles 1,4 s) |
| 💣 Cajas Explosivas | 5 niveles, 2 cajas, una puede tener bomba. Pistola que apunta y dispara |
| ⏱️ Segundero | Todos detienen su reloj intentando clavar un tiempo (ej. 7,00 s). El reloj se esconde a los 1,5 s |
| 🎡 Ruleta | Modos: **premios** (editables, con probabilidad), **juego al azar** y **rifa** (rango de números, ej. 01–134, sin repetir) |
| 😈 Penitencia | Cartas con retos para alguien al azar. Mazos familiar, amigos, local o propios |
| 💬 Muro | Mensajes desde el celular a la pantalla, con filtro y moderación |

Extras:
- **Junti**, la mascota, explica las reglas de cada juego en la TV al cambiar de juego (se puede desactivar). Las reglas también están en el celular de cada jugador.
- Conexiones entre juegos: penitencia para el que perdió en Cajas Explosivas o para el último del Segundero, y la ruleta puede elegir el próximo juego.
- Landing page (`/`) y se puede instalar como app en el celular (PWA).

## Cómo usarlo

```bash
cd la-junta
npm install
npm start          # http://localhost:3001
```

- `/`: landing page.
- `/pantalla.html`: pantalla grande (crea la sala y muestra el QR).
- `/admin.html`: control del anfitrión (código de 6 dígitos que aparece en la pantalla).
- `/jugar.html?sala=XXXX`: jugadores.

## Estructura

- `server.js`: salas, permisos y envío de estado. Guarda en `data/salas.json`.
- `juegos/`: un archivo por juego (`crear`, `accion`, `vista`, `permisos`). `quiz.js` es el motor común de Trivia y V/F.
- `public/js/reglas.js`: textos de las reglas y la mascota Junti.
