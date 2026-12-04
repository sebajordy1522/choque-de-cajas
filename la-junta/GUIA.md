# Guía para usar y modificar La Junta

## 1. Lo que necesitas (una sola vez)

1. Un computador (Windows o Mac) conectado al mismo WiFi que los celulares.
2. **Node.js**: descárgalo de https://nodejs.org (botón "LTS") e instálalo con todo "Siguiente".
3. **Un editor de código** para modificar archivos. Recomendado: **Visual Studio Code** (https://code.visualstudio.com), gratis.

## 2. Poner a andar el juego

1. Descomprime el ZIP `la-junta.zip` en una carpeta, por ejemplo en el Escritorio.
2. Abre una terminal **dentro de esa carpeta**:
   - **Windows**: abre la carpeta `la-junta`, escribe `cmd` en la barra de dirección de arriba y presiona Enter.
   - **Mac**: clic derecho en la carpeta → "Nuevo terminal en la carpeta".
   - **VS Code**: Archivo → Abrir carpeta → `la-junta`, y luego Terminal → Nueva terminal.
3. Instala lo necesario (solo la primera vez):
   ```
   npm install
   ```
4. Arranca el juego:
   ```
   npm start
   ```
   Tiene que aparecer: `La Junta corriendo en http://localhost:3001`.
5. En el navegador de ese computador abre **http://localhost:3001** (la landing) o directo **http://localhost:3001/pantalla.html** (la pantalla de juego). Conéctalo a la TV con HDMI y presiona "Pantalla completa" y "Activar sonido".
6. Con tu celular escanea el QR de la pantalla para el **control del anfitrión** e ingresa el código de 6 dígitos.
7. Los jugadores escanean el QR que aparece en la pantalla.

Para **apagarlo**: en la terminal presiona `Ctrl + C`.

### Si los celulares no se conectan
- Todos deben estar en el **mismo WiFi** que el computador.
- **Windows**: la primera vez puede salir un aviso del Firewall. Marca "Redes privadas" y presiona **Permitir acceso**.
- Algunos WiFi de locales o de invitados bloquean la conexión entre aparatos. Prueba con otra red o con el hotspot de tu celular.

## 3. Cómo modificarlo

Abre la carpeta `la-junta` en VS Code. Estos son los archivos para cada cambio:

| Quiero cambiar… | Archivo | Qué hacer después |
|---|---|---|
| Preguntas de la **Trivia** | `juegos/preguntas.js` | Reiniciar (Ctrl+C y `npm start`) |
| Afirmaciones de **Verdadero o Falso** | `juegos/vf.js` | Reiniciar |
| **Penitencias** (mazos familiar, amigos, local) | `juegos/penitencia.js` | Reiniciar |
| Premios de ejemplo de la **Ruleta** y sus pesos | `juegos/ruleta.js` (al inicio, `PRESETS`) | Reiniciar |
| Tiempo de frenado de la ruleta / auto-stop | `juegos/ruleta.js` (`FRENADO`, `AUTO_PARAR`) | Reiniciar |
| Premios y dificultad de **Cajas Explosivas** | `juegos/choque.js` | Reiniciar |
| Emojis del **Memorice** | `juegos/memorice.js` (`TEMAS`) | Reiniciar |
| Tiempo que se ven las cartas equivocadas | `juegos/memorice.js` (busca `1400`) | Reiniciar |
| Groserías bloqueadas del **Muro** | `juegos/muro.js` (`GROSERIAS`) | Reiniciar |
| **Reglas** que explica Junti | `public/js/reglas.js` | Recargar la página |
| La **mascota Junti** (dibujo) | `public/js/reglas.js` (`svgJunti`) | Recargar la página |
| Textos y diseño de la **landing** | `public/index.html` | Recargar la página |
| Lo que se ve en la **TV** | `public/pantalla.html` | Recargar la página |
| El **control del anfitrión** | `public/admin.html` | Recargar la página |
| La página de los **jugadores** | `public/jugar.html` | Recargar la página |
| Sonidos | `public/*.mp3` (reemplaza el archivo con el mismo nombre) | Recargar la página |

**Regla simple:**
- Archivos en `juegos/` o `server.js` → reinicia el servidor (`Ctrl + C` y luego `npm start`).
- Archivos en `public/` → solo recarga la página en el navegador (F5).

Sin tocar código, desde el control del anfitrión ya puedes cambiar: logo, colores, título, premios de la ruleta, rango de la rifa, tus propias preguntas y tus propias penitencias.

### Ejemplos rápidos

**Agregar una pregunta a la Trivia** (`juegos/preguntas.js`), dentro de la categoría que quieras:
```js
q('¿Cuál es el trago de la casa?', 'Mojito de maracuyá', 'Piscola', 'Michelada', 'Pisco sour'),
```
La primera respuesta es la correcta (en el juego se mezclan solas).

**Agregar una afirmación de V/F** (`juegos/vf.js`):
```js
v('El local abrió en 2015', true),
```

**Agregar una penitencia** (`juegos/penitencia.js`), dentro de `cartas: [ ... ]`:
```js
'Canta el himno de tu equipo',
```
Ojo con las comas al final de cada línea y con las comillas.

### Si algo se rompe
- Si la terminal muestra un error al hacer `npm start`, casi siempre es una coma o comilla que falta en el archivo que editaste. El error indica el archivo y la línea.
- Para **borrar todas las salas guardadas** y partir de cero: apaga el servidor y borra la carpeta `data`.
- Si no sale nada al editar `public/`: recarga con `Ctrl + F5`.

## 4. El código en GitHub

Todo está en tu repositorio `sebajordy1522/choque-de-cajas`, rama `claude/wonderful-ritchie-tbxg3u`, carpeta `la-junta/`.
- Descargar todo en ZIP: https://github.com/sebajordy1522/choque-de-cajas/archive/refs/heads/claude/wonderful-ritchie-tbxg3u.zip
- La versión anterior (bares) está en la raíz del mismo repo y no se tocó.
