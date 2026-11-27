# Juegos para bares 🍻

Plataforma de juegos para la pantalla de un bar o restobar. La TV muestra el juego, el animador lo controla desde su celular y los clientes participan escaneando un QR.

| Juego | Cómo se juega |
|---|---|
| 💥 **Choque de Cajas** | 5 niveles con premios. En cada nivel se dispara a una de dos cajas: una puede tener bomba. Puedes plantarte y llevarte el premio del nivel alcanzado. |
| ❓ **Trivia** | Las preguntas salen en la TV y los clientes responden desde su celular. Más rápido = más puntos. Incluye categorías (tragos, cultura general, música, deportes, cine, geografía) y preguntas propias del local. |
| 🧠 **Memorice** | Encontrar los pares, 1 o 2 jugadores. Se juega tocando la TV o desde el control del animador. |
| 💬 **Muro** | Los clientes mandan mensajes que aparecen en la TV, con filtro de groserías y moderación opcional. Los mensajes también pueden pasar en una cinta durante los otros juegos. |

## Cómo usarlo

```bash
npm install
npm start
```

1. En el computador conectado a la TV, abre `http://localhost:3000` (pantalla de la TV) y presiona **Pantalla completa** y **Activar sonido**.
2. La TV muestra un QR y dos códigos: **sala** y **código del animador**. Escanéalo con tu celular para abrir el control.
3. Los clientes escanean el QR que aparece en la TV, escriben su nombre y quedan dentro.

El computador y los celulares tienen que estar en la misma red WiFi. Si el servidor está publicado en internet, funciona desde cualquier red.

## Páginas

- `/pantalla.html`: la TV.
- `/admin.html`: control del animador (protegido con el código de 6 dígitos).
- `/jugar.html?sala=XXXX`: página de los clientes (QR).

## Detalles técnicos

- El servidor (`server.js`) guarda el estado de cada sala en `data/salas.json`. Si se recarga la TV o se reinicia el servidor, la partida y la configuración siguen ahí.
- Los resultados se deciden en el servidor: en Choque de Cajas la bomba se sortea en el momento del disparo, según la dificultad elegida.
- Cada juego vive en `juegos/` y exporta `crear`, `accion`, `vista` y `permisos`. Para agregar un juego nuevo, crea su archivo, regístralo en `server.js` y agrega su vista en `pantalla.html`.
- El banco de preguntas de la Trivia está en `juegos/preguntas.js`.

## Versión nueva: La Junta

En la carpeta [`la-junta/`](la-junta/) está la nueva versión para casa, amigos y locales: 8 juegos, landing page, reglas con mascota y app instalable. Esta versión de la raíz sigue funcionando igual.
