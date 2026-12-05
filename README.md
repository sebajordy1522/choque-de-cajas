# La Junta 🎉

Juegos rápidos para juntarse **en casa, con amigos o en un local**. Una pantalla (TV, notebook o tablet) muestra el juego y cada persona juega desde su celular escaneando un QR, sin instalar nada.

## Juegos

| Juego | Qué es |
|---|---|
| ❓ **Trivia** | 4 opciones, cada uno responde desde su celular. Más rápido = más puntos, y las rachas dan bonus 🔥. Incluye categorías y preguntas propias. |
| 🎡 **Ruleta** | Gira sin parar hasta que alguien toca **STOP** (el anfitrión o, si se activa, el primer jugador). Modos: **premios** editables con probabilidad, **juego al azar** y **rifa** por rango de números (ej. 01–134, sin repetir). |
| 😈 **Penitencia** | Cartas con retos para alguien al azar. Mazos familiar, amigos, local o propios. |

Extras: **Junti**, la mascota que explica las reglas en la TV; landing page en `/`; se puede instalar como app en el celular.

## Cómo usarlo

```bash
npm install
npm start          # http://localhost:3001
```

- `/`: landing page.
- `/pantalla.html`: pantalla grande (crea la sala y muestra el QR).
- `/admin.html`: control del anfitrión (código de 6 dígitos que aparece en la pantalla).
- `/jugar.html?sala=XXXX`: jugadores.

La guía paso a paso para instalarlo y modificarlo está en [GUIA.md](GUIA.md).

## Estructura

- `server.js`: salas, permisos y envío de estado. Guarda en `data/salas.json`.
- `juegos/`: `trivia.js` (+ `quiz.js`, el motor de preguntas, y `preguntas.js`, el banco), `ruleta.js` y `penitencia.js`.
- `public/`: `pantalla.html` (TV), `admin.html` (anfitrión), `jugar.html` (jugadores), `index.html` (landing) y `js/reglas.js` (reglas y la mascota).
