# Organización de proyectos (dj jordy)

Inventario armado con las capturas del 5 de diciembre de 2026. **No se ha borrado ni cambiado nada** en Vercel, Netlify ni GitHub.

## 1. Inventario

### Netlify (equipo dj jordy)
⚠️ **Sin créditos:** los sitios siguen en línea, pero no se pueden publicar cambios hasta el próximo ciclo de facturación (o pagando un plan). La fecha exacta está en Netlify → **Usage & billing**.

| Proyecto | Qué es | Subido con | Fecha |
|---|---|---|---|
| jugospub | Trivia (4 opciones de colores) | Netlify Drop (sin Git) | 19 nov |
| omnistream-91fd55 | OmniStream (app de streaming, no es juego) | CLI | 19 nov |
| muro-local | Muro de mensajes | Netlify Drop | 16 nov |
| muro-votacion | Votación ("Concurso de disfraces") | Netlify Drop | 16 nov |
| memourmeneta | Memorice | Netlify Drop | 16 nov |

### Vercel (dj jordy, plan Hobby). Ninguno está conectado a GitHub.
| Proyecto | Qué es | Fecha |
|---|---|---|
| juegos-estelar | **Arcade Restobar & Club**: Trivia, V/F, Segundero, Ruleta, Cajas, Memorice, Penitencias, puntaje por mesa, control DJ (MQTT público) | **22 nov** |
| arcade-restobar-club | Arcade Restobar & Club (versión anterior) | 1 nov |
| muro-social-interactivo | Muro social | 1 nov |
| concurso-interactivo-vivo | Concurso / votación en vivo | 1 nov |
| omnistream2 | OmniStream | 2 nov |

### GitHub (sebajordy1522)
| Repositorio | Qué es | Última actualización |
|---|---|---|
| choque-de-cajas | `main`: Choque de Cajas original · rama `claude/wonderful-ritchie-tbxg3u`: La Junta (Trivia, Ruleta con STOP, Penitencia) | 5 dic |
| memourmeneta | Memorice (un archivo) | 20 sep |
| OmniStreamXD | OmniStream (Electron + Android) | 24 oct |
| reels-studio | Otro proyecto (no es de juegos) | 26 nov |

## 2. Familias y última copia (por fecha, falta confirmar que funcionan)

| Familia | Copias | Última (candidata a quedarse) | Copias a archivar después |
|---|---|---|---|
| 🎮 **Juegos Pub** (paquete de juegos) | arcade-restobar-club, juegos-estelar, jugospub, La Junta | **juegos-estelar** (22 nov) + La Junta (GitHub) | arcade-restobar-club; jugospub, si la trivia ya está dentro del Arcade |
| 💬 Muro | muro-social-interactivo (Vercel), muro-local (Netlify) | **muro-local** (16 nov) | muro-social-interactivo |
| 🗳️ Concurso / votación | concurso-interactivo-vivo (Vercel), muro-votacion (Netlify) | **muro-votacion** (16 nov) | concurso-interactivo-vivo |
| 🧠 Memorice | memourmeneta (GitHub, 20 sep), memourmeneta (Netlify, 16 nov) | **Netlify** (16 nov) | versión de GitHub, una vez guardada la nueva |
| 📺 OmniStream | OmniStreamXD (GitHub), omnistream2 (Vercel), omnistream-91fd55 (Netlify) | **omnistream-91fd55** (19 nov) | omnistream2 |
| 🎬 reels-studio | reels-studio | se queda | — |

## 3. Riesgo importante

Casi todo está subido **sin Git** (Netlify Drop o Vercel sin repositorio). El código de esas versiones **solo existe en Netlify o Vercel**: si se borra el proyecto, se pierde. Por eso el orden es:

1. **Respaldar** la última copia de cada app en GitHub.
2. **Confirmar** que cada una funciona.
3. **Publicar** desde GitHub: Vercel queda conectado al repo y cada cambio se publica solo.
4. Recién entonces **archivar o borrar** las copias viejas, con tu aprobación, una por una.

## 4. Propuesta de orden final
- Un repositorio **`juegos-pub`** con una carpeta por app (`juegos-pub/`, `muro/`, `votacion/`, `memorice/`), cada una con la última versión.
- **Juegos Pub** = el paquete de juegos (nombre nuevo de la trivia y de La Junta / Arcade).
- OmniStream y reels-studio quedan aparte porque no son juegos.
- Todo publicado en **Vercel conectado a GitHub**, para no depender de los créditos de Netlify.
