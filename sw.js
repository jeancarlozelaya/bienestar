// ==================== SERVICE WORKER · GESTIÓN Y BIENESTAR + CCG ====================
const CACHE_NAME = 'pb-gb-ccg-v1.2.3';
const APP_VERSION = '1.2.3';

const CORE_ASSETS = [
    './',
    './index.html',
    './permisos.html',
    './buzon.html',
    './encuesta.html',
    './carnet.html',
    './participacion.html',
    './cumpleanos.html',
    './manifest.json',
    './cumplea%C3%B1os.mp3',
    './img/Icono.png',
    './img/pwa/icon-192.png',
    './img/pwa/icon-512.png',
    './img/pwa/icon-512-maskable.png',
    './css/gestion-bienestar.css',
    './css/ccg-theme.css',
    './js/config-bienestar.js',
    './js/mensajes-motivacionales.js',
    './js/db-bienestar.js',
    './js/bienestar-firebase.js',
    './js/gestion-bienestar.js',
    './js/ccg-shell.js',

    // Menús CCG
    './ccg/index.html',
    './ccg/residuos.html',
    './ccg/encargadas.html',
    './ccg/rutinas.html',
    './ccg/primeros-pasos.html',

    // Módulos CCG con soporte offline prioritario (de sw-index.js)
    './ccg/control-llaves.html',
    './ccg/grupos-whatsapp.html',
    './ccg/rutinas-limpieza.html',
    './ccg/desglose-rutinas.html',
    './ccg/liberacion-responsabilidad.html',
    './ccg/peps-insumos.html',
    './ccg/registro-residuos.html',
    './ccg/reporte-fallas.html',
    './ccg/requisiciones-bodega.html',
    './ccg/gestion-equipos.html',
    './ccg/soluciones-quimicas.html',
    './ccg/revision-bitacoras.html',

    // Resto de módulos CCG (interfaz disponible sin conexión)
    './ccg/trazabilidad-residuos.html',
    './ccg/consulta-requisiciones.html',
    './ccg/datos-equipos.html',
    './ccg/inventario-insumos.html',
    './ccg/actualizacion-datos.html',
    './ccg/material-apoyo.html'
];

const CDN_ASSETS = [
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap',
    'https://cdn.jsdelivr.net/npm/sweetalert2@11.14.5/dist/sweetalert2.all.min.js',
    'https://cdn.jsdelivr.net/npm/sweetalert2@11',
    'https://cdn.jsdelivr.net/npm/canvas-confetti@1.5.1/dist/confetti.browser.min.js',
    'https://unpkg.com/dexie/dist/dexie.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    'https://code.jquery.com/jquery-3.6.0.min.js',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js'
];

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
        event.ports[0].postMessage({ type: 'VERSION_INFO', version: APP_VERSION });
    }
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                const all = [...CORE_ASSETS, ...CDN_ASSETS];
                return Promise.allSettled(
                    all.map((url) => cache.add(url).catch(() => null))
                );
            })
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            ))
            .then(() => self.clients.claim())
    );
});

function shouldBypassCache(urlObj) {
    const host = urlObj.hostname;
    // Nunca interceptar APIs dinámicas (Google Apps Script, Firebase/Firestore, GitHub API)
    if (
        host.includes('script.google.com') ||
        host.includes('script.googleusercontent.com') ||
        host.includes('firestore.googleapis.com') ||
        host.includes('firebaseio.com') ||
        host.includes('identitytoolkit.googleapis.com') ||
        host.includes('securetoken.googleapis.com') ||
        host.includes('api.github.com') ||
        urlObj.pathname.endsWith('/sw.js')
    ) {
        return true;
    }
    return false;
}

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    let urlObj;
    try {
        urlObj = new URL(event.request.url);
    } catch (e) {
        return;
    }

    if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') return;
    if (shouldBypassCache(urlObj)) return;

    const isSameOrigin = urlObj.origin === self.location.origin;

    // Recursos locales (HTML/CSS/JS/imágenes/audio): Network-first con respaldo en caché (soporte offline real)
    if (isSameOrigin) {
        event.respondWith(
            fetch(event.request)
                .then((networkRes) => {
                    if (networkRes && networkRes.status === 200) {
                        const clone = networkRes.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
                    }
                    return networkRes;
                })
                .catch(() => {
                    return caches.match(event.request, { ignoreSearch: true }).then((cached) => {
                        if (cached) return cached;
                        if (event.request.mode === 'navigate') {
                            return caches.match('./index.html');
                        }
                        return new Response('', { status: 503, statusText: 'Offline' });
                    });
                })
        );
        return;
    }

    // Librerías CDN y fuentes: Cache-first con actualización en red
    event.respondWith(
        caches.match(event.request).then((cached) => {
            if (cached) return cached;
            return fetch(event.request)
                .then((networkRes) => {
                    if (networkRes && (networkRes.status === 200 || networkRes.type === 'opaque')) {
                        const clone = networkRes.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
                    }
                    return networkRes;
                })
                .catch(() => new Response('', { status: 503, statusText: 'Offline' }));
        })
    );
});
