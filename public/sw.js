// Service worker mínimo: permite instalar La Junta como app en el celular.
// No guarda nada en caché: los juegos necesitan conexión en vivo con la sala.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => { /* usa la red normalmente */ });
