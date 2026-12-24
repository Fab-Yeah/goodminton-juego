/*
 * El service worker: guarda el juego en el móvil para que se pueda jugar sin
 * conexión y no se descargue cada vez. Es una plantilla: al compilar,
 * vite.config.ts le pone la lista de archivos y su versión, en FILES y VERSION,
 * y lo escribe como sw.js en la carpeta del juego. La versión publicada la
 * escribe publicar/publicar.mjs.
 *
 * - Al instalarse guarda los archivos que se juegan siempre. Lo que ya tenía
 *   guardado de una versión anterior, con el mismo contenido, no lo descarga.
 * - Sirve desde lo guardado; lo que no tiene, lo descarga y lo guarda.
 * - Una versión nueva espera a que la pida actualizar.html ("activar"), a la que
 *   lleva el botón Actualizar: así no cambia nada a mitad de partida.
 * - En la versión publicada casi todo va cifrado con la contraseña. Se guarda
 *   cifrado y se descifra al servirlo, con la clave que deja la pantalla de
 *   entrada en el navegador (IndexedDB). Sin clave, no sirve nada cifrado.
 */

const VERSION = 'f13f7ac0';
/** [ruta, resumen del contenido, si se guarda al instalar, si va cifrado] */
const FILES = [["actualizar.html","7fd695df8f3a",true,false],["assets/index-DSkFjw2G.js","bdd36aa9b8b3",true,true],["assets/index-qDzN2IXu.css","3ec3fdc33a89",true,true],["clave.json","2eead7d827b1",true,false],["iconos/icono-180.png","3027be8d344d",true,false],["iconos/icono-192.png","8cf0a3862ad3",true,false],["iconos/icono-512.png","48df3ff3e031",true,false],["index.html","012f19b6c5a1",true,false],["juego.html","85c7acae3001",true,true],["manifest.webmanifest","797818e9ec1c",true,false],["monigote/espalda-2.webp","370ad0c33f55",false,true],["monigote/espalda.webp","f6088fa62f09",false,true],["monigote/frente-2.webp","32e6cddc36a4",false,true],["monigote/frente.webp","7366d38e42b7",false,true],["monigote/monigote.json","b7db74afb220",false,true],["monigote/volante.webp","2f80d2c5f67b",false,true],["personaje/azul-1/espalda-2.webp","433d3398011d",true,true],["personaje/azul-1/espalda.webp","749b503e9f19",true,true],["personaje/azul-1/monigote.json","3cf47e84e475",true,true],["personaje/azul-2/espalda-2.webp","2f276e9c941a",true,true],["personaje/azul-2/espalda.webp","e60a1bf1f67e",true,true],["personaje/azul-2/monigote.json","163c515af916",true,true],["personaje/naranja-1/frente-2.webp","9e511424696c",true,true],["personaje/naranja-1/frente.webp","83ba34df11e4",true,true],["personaje/naranja-1/monigote.json","90b6f61c7fd2",true,true],["personaje/naranja-2/frente-2.webp","5d04f6e51f86",true,true],["personaje/naranja-2/frente.webp","19a29048eee0",true,true],["personaje/naranja-2/monigote.json","23ee085a5fdd",true,true],["personaje/volante.webp","09739d4a066b",true,true],["sonidos/golpe-1.wav","c969c725d2d6",true,true],["sonidos/golpe-2.wav","0c7ff57ce123",true,true],["sonidos/golpe-3.wav","f8ff78476509",true,true],["sonidos/golpe-4.wav","7dbd1d1235cd",true,true],["sonidos/golpe-5.wav","2a8bb5bfc492",true,true],["sonidos/golpe-fuerte-1.wav","5729b9931691",true,true],["sonidos/golpe-fuerte-2.wav","5d8e5180974f",true,true],["sonidos/golpe-fuerte-3.wav","c548e4c416f2",true,true],["sonidos/golpe-fuerte-4.wav","5f5d6fa8c934",true,true],["sonidos/golpe-suave-1.wav","cc5d529de075",true,true],["sonidos/golpe-suave-2.wav","1bed1322ecba",true,true],["sonidos/raqueta-1.wav","88b37accd0a6",true,true],["sonidos/raqueta-2.wav","01a2eb0416e0",true,true],["sonidos/raqueta-3.wav","04413d42075f",true,true],["sonidos/raqueta-4.wav","be8956f3d6a2",true,true],["sonidos/raqueta-5.wav","4116eae23f04",true,true],["sonidos/raqueta-6.wav","4bbae47870a2",true,true],["sonidos/raqueta-fallo-1.wav","7e5adc794bf4",true,true],["sonidos/raqueta-fallo-2.wav","7dcb8ba071b2",true,true],["sonidos/raqueta-fallo-3.wav","af3d01f6fd3a",true,true],["sonidos/raqueta-fuerte-1.wav","4883cc8239e3",true,true],["sonidos/raqueta-fuerte-2.wav","5fce8b99831e",true,true],["sonidos/raqueta-fuerte-3.wav","1353ad3bdccf",true,true],["sonidos/raqueta-fuerte-4.wav","2b7dd16ca205",true,true],["sonidos/raqueta-suave-1.wav","ded98667bc11",true,true],["sonidos/raqueta-suave-2.wav","30937115f90c",true,true],["sonidos/raqueta-suave-3.wav","2339233cbcfb",true,true],["sonidos/raqueta-suave-4.wav","71beb1cd35f3",true,true],["sonidos/sonidos.json","98825593b155",true,true],["sonidos/suelo-1.wav","b5bc86a5f851",true,true],["sonidos/suelo-2.wav","3ff4564e760d",true,true],["sonidos/suelo-fuerte-1.wav","78c2a1f094d0",true,true],["sonidos/suelo-fuerte-2.wav","2481cc7d5604",true,true],["sonidos/toque-1.wav","d9c92c2beed9",true,true],["sonidos/toque-2.wav","72a6c347b6e6",true,true],["sonidos/zapatilla-01.wav","29e2423f2b3d",true,true],["sonidos/zapatilla-02.wav","b2f8145e6605",true,true],["sonidos/zapatilla-03.wav","66c5712fd0a0",true,true],["sonidos/zapatilla-04.wav","6a1742ec71c8",true,true],["sonidos/zapatilla-05.wav","e823b4eb76c2",true,true],["sonidos/zapatilla-06.wav","3741a511c829",true,true],["sonidos/zapatilla-07.wav","45e117df3238",true,true],["sonidos/zapatilla-08.wav","3b7f28d2b841",true,true],["sonidos/zapatilla-09.wav","5ed83032ba76",true,true],["sonidos/zapatilla-10.wav","a2f3dd5d0df2",true,true],["sonidos/zapatilla-11.wav","37c626a33a2f",true,true],["sonidos/zapatilla-12.wav","512e1b74d0aa",true,true],["sonidos/zapatilla-13.wav","fe8c7d0e260f",true,true],["sonidos/zapatilla-14.wav","17c59bc4a922",true,true],["sonidos/zapatilla-15.wav","e1d7ca73754e",true,true]];

const PREFIX = 'goodminton-';
const CACHE = PREFIX + VERSION;
const SCOPE = self.registration.scope;
const PAGE = new URL('index.html', SCOPE).href;

/** Cada archivo, por su dirección sin parámetros. */
const byUrl = new Map(
  FILES.map(([path, hash, early, sealed]) => [new URL(path, SCOPE).href, { path, hash, early, sealed }]),
);

/** Con qué se guarda cada archivo: su dirección y su resumen. Si cambia el contenido, cambia la clave. */
const keyOf = ({ path, hash }) => new URL(`${path}?v=${hash}`, SCOPE).href;

const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json',
  webp: 'image/webp',
  png: 'image/png',
  wav: 'audio/wav',
};
const typeOf = (path) => TYPES[path.split('.').pop()] ?? 'application/octet-stream';

/** La clave que ha dejado la pantalla de entrada, o null. */
function storedKey() {
  return new Promise((resolve) => {
    const open = indexedDB.open('goodminton', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('clave');
    open.onerror = () => resolve(null);
    open.onsuccess = () => {
      const read = open.result.transaction('clave').objectStore('clave').get('clave');
      read.onsuccess = () => resolve(read.result ?? null);
      read.onerror = () => resolve(null);
    };
  });
}

let key = null;

/** Descifra un archivo: 12 bytes de vector inicial y, después, el contenido cifrado con AES-GCM. */
async function unseal(response, file) {
  const data = await response.arrayBuffer();
  // Si la clave de memoria no vale (otra contraseña), se vuelve a leer la guardada.
  for (const fresh of [false, true]) {
    if (fresh || !key) key = await storedKey();
    if (!key) break;
    try {
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12));
      return new Response(plain, { headers: { 'Content-Type': typeOf(file.path) } });
    } catch {
      key = null;
    }
  }
  return new Response('Hace falta la contraseña.', { status: 401, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        [...byUrl.values()].map(async (file) => {
          const key = keyOf(file);
          const kept = await caches.match(key);
          if (kept) return cache.put(key, kept);
          if (!file.early) return undefined;
          // "no-cache": pregunta al servidor, pero si la página acaba de bajarlo, no lo baja otra vez.
          const response = await fetch(new URL(file.path, SCOPE), { cache: 'no-cache' });
          if (!response.ok) throw new Error(`No se ha podido guardar ${file.path}: ${response.status}`);
          return cache.put(key, response);
        }),
      );
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
      }
      // La primera vez, la página que lo ha instalado pasa a usarlo sin recargar.
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'activar') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const exact = byUrl.get(url.origin + url.pathname);
  // Una página que no está en la lista (la raíz, con o sin ?demo...) es la de entrada.
  const file = request.mode === 'navigate' ? (exact ?? byUrl.get(PAGE)) : exact;
  if (!file) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const key = keyOf(file);
      let response = await cache.match(key);
      if (!response) {
        response = await fetch(new URL(file.path, SCOPE));
        if (response.ok) await cache.put(key, response.clone());
      }
      return file.sealed && response.ok ? unseal(response, file) : response;
    })(),
  );
});
