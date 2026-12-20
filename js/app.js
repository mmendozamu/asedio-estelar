/* Capa de aplicación: modo sin conexión e instalación */
(() => {
  // Registrar el service worker (requiere https o localhost)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  // Botón "Instalar app" (Chrome, Edge y Android)
  const btn = document.getElementById('instalar');
  let aviso = null;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    aviso = e;
    btn.hidden = false;
  });
  btn.addEventListener('click', async () => {
    if (!aviso) return;
    btn.hidden = true;
    aviso.prompt();
    try { await aviso.userChoice; } catch (_) {}
    aviso = null;
  });
  addEventListener('appinstalled', () => { btn.hidden = true; aviso = null; });
})();
