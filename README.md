# Asedio Estelar — app instalable (PWA)

**Jugar e instalar:** https://mmendozamu.github.io/asedio-estelar/

Juego arcade retro convertido en aplicación web progresiva: se instala en el celular y el PC
desde el navegador, abre a pantalla completa y funciona sin conexión.

## Estructura
- `index.html` — página de la app
- `css/estilos.css` — estilos (fuentes locales, sin depender de Google)
- `js/juego.js` — motor del juego
- `js/app.js` — instalación y registro del modo sin conexión
- `sw.js` — service worker (guarda la app para jugar offline)
- `manifest.webmanifest` — nombre, íconos y modo de pantalla de la app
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
Después de cambiar archivos, sube la versión en `sw.js` (`asedio-estelar-v1` → `v2`) para que
los usuarios reciban la nueva versión.
