// Guarda só o programa (telas), para abrir rápido e sem internet. Nunca guarda respostas do banco.
const CACHE = 'escritorio-v3'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('escritorio-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  e.respondWith(
    fetch(request)
      .then((r) => {
        if (r.ok) {
          const copia = r.clone()
          e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copia)))
        }
        return r
      })
      .catch(async () => (await caches.match(request)) ?? Response.error()),
  )
})

// Notificações: mostra o aviso que chega do servidor. O texto já vem pronto.
self.addEventListener('push', (e) => {
  let dados = {}
  try { dados = e.data ? e.data.json() : {} } catch { dados = { body: e.data ? e.data.text() : '' } }
  e.waitUntil(
    self.registration.showNotification(dados.title || 'Escritório', {
      body: dados.body || '', tag: dados.tag, icon: './icone-192.png', badge: './icone-192.png',
    }),
  )
})

// Tocar na notificação abre o aplicativo (ou traz para a frente, se já estiver aberto).
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      const aberta = janelas.find((j) => j.url.startsWith(self.registration.scope))
      return aberta ? aberta.focus() : self.clients.openWindow(self.registration.scope)
    }),
  )
})
