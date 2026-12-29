# Asedio Estelar

Un juego arcade a la antigua: cinco filas de naves, cuatro búnkeres y poca paciencia. Se instala en el celular o el computador desde el navegador, abre a pantalla completa y funciona sin conexión.

**[Jugar ahora](https://mmendozamu.github.io/asedio-estelar/)**

<img src="img/partida.gif" width="480" alt="Partida de Asedio Estelar en movimiento: la nave verde dispara a cinco filas de naves de colores y se cubre tras cuatro búnkeres naranjos">

[Ver el video y mis otros proyectos](https://mmendozamu.github.io/proyectos/#asedio-estelar)

## Cómo se juega

| Acción | Teclado | Celular |
|---|---|---|
| Mover | `←` `→` o `A` `D` | Botones ◀ ▶ |
| Disparar y empezar | `Espacio` | FUEGO |
| Pausa | `P` | PAUSA |
| Sonido | `M` | SONIDO |

Solo puedes tener un disparo en pantalla a la vez. Los búnkeres te cubren, pero se desgastan con cada impacto, y la flota acelera a medida que la vas reduciendo. Al llegar a los 1.500 puntos ganas una vida extra.

## Estructura
- `index.html` — página de la app
- `css/estilos.css` — estilos (fuentes locales, sin depender de Google)
- `js/juego.js` — motor del juego
- `js/app.js` — instalación y registro del modo sin conexión
- `sw.js` — service worker (guarda la app para jugar offline)
- `manifest.webmanifest` — nombre, íconos y modo de pantalla de la app
- `img/` — captura para el README y para compartir el enlace
- `icons/` — íconos (incluye versión "maskable" para Android)
- `fonts/` — Press Start 2P y Space Grotesk (licencia SIL OFL)

## Probar en el PC
    python3 -m http.server 8080
Abrir http://localhost:8080

## Publicar gratis (necesario para instalarla)
La instalación exige HTTPS. Opciones gratuitas:
1. **GitHub Pages**: subir esta carpeta a un repositorio > Settings > Pages > rama main, carpeta raíz.
2. **Netlify Drop**: arrastrar la carpeta a app.netlify.com/drop.
3. **Cloudflare Pages**: conectar el repositorio.

## Instalar
- **Android (Chrome)**: abrir la URL > botón "INSTALAR APP" o menú ⋮ > "Instalar app".
- **iPhone (Safari)**: Compartir > "Agregar a pantalla de inicio".
- **PC (Chrome/Edge)**: ícono de instalar en la barra de direcciones o botón "INSTALAR APP".

## Publicar en Google Play (opcional)
Con la URL publicada, entrar a pwabuilder.com (gratis), generar el paquete Android y subirlo a
Play Console (pago único de USD 25 por la cuenta de desarrollador).

## Actualizar la app
Después de cambiar archivos, sube la versión en `sw.js` (por ejemplo, de `asedio-estelar-v2` a `asedio-estelar-v3`) para que
los usuarios reciban la nueva versión.

## Autor

Marcelo Mendoza, Región del Biobío, Chile. [LinkedIn](https://www.linkedin.com/in/mendozamarcelo)
