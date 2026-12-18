// Método Tesón · guarda la pasarela de la app en el móvil para que abra rápido y también sin conexión.
// Solo se ocupa de la puerta de la app (index, icono y manifest). La web pública (web/) no pasa por aquí.
// También recibe los avisos en el móvil (🔔): al llegar uno, pide el texto al servidor y lo muestra.
var CACHE = 'fp-puerta-v5'; // 17/12/2026: icono «La cima» (antes v4)
// Servidor de la app (para pedir el texto de cada aviso)
var SERVIDOR = 'https://script.google.com/macros/s/AKfycbxoK5CtWp-VxVcLKB381XKj5cmmEpdNoK5os1zFFQd_FFPTUeZmptooGCfGiAjuO016xg/exec';
var BASICOS = ['./', './index.html', './manifest.webmanifest', './icons/favicon-32.png', './icons/apple-touch-icon.png', './icons/icono-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BASICOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return /^fp-puerta-/.test(k) && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function conTiempo(p, ms) {
  return new Promise(function (ok, ko) {
    var t = setTimeout(function () { ko(new Error('lento')); }, ms);
    p.then(function (r) { clearTimeout(t); ok(r); }, function (e) { clearTimeout(t); ko(e); });
  });
}

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  var base = new URL('./', self.location).pathname;
  if (u.pathname.indexOf(base + 'web/') === 0 || u.pathname.indexOf(base + 'coach/') === 0) return;
  if (e.request.mode === 'navigate') {
    // Con red: la versión nueva (y se guarda). Sin red o muy lenta: la guardada.
    var red = fetch(e.request).then(function (r) {
      if (r && r.ok) { var c = r.clone(); caches.open(CACHE).then(function (x) { x.put('./index.html', c); }); }
      return r;
    });
    e.respondWith(conTiempo(red, 3000).catch(function () {
      return caches.match('./index.html').then(function (r) { return r || red; });
    }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
});

// ---------- 🔔 Avisos en el móvil ----------
function avisosPendientes() {
  return caches.open('fp-ajustes').then(function (c) { return Promise.all([c.match('token'), c.match('servidor')]); })
    .then(function (r) { return r[0] ? Promise.all([r[0].text(), r[1] ? r[1].text() : SERVIDOR]) : null; })
    .then(function (v) {
      if (!v || !v[0]) return [];
      return fetch(v[1] || SERVIDOR, { method: 'POST', credentials: 'omit', redirect: 'follow', body: JSON.stringify({ fn: 'pushPendientes', args: [v[0]] }) })
        .then(function (r) { return r.json(); }).then(function (j) { return j && j.ok && j.r ? j.r : []; });
    }).catch(function () { return []; });
}
self.addEventListener('push', function (e) {
  e.waitUntil(avisosPendientes().then(function (lista) {
    if (!lista.length) lista = [{ id: 'fp', titulo: 'Método Tesón', texto: 'Tienes un aviso nuevo en tu app.' }];
    return Promise.all(lista.slice(-3).map(function (a) {
      return self.registration.showNotification(a.titulo || 'Método Tesón', {
        body: a.texto || '', icon: 'icons/icono-192.png', badge: 'icons/favicon-32.png', tag: a.abrir === 'chat' ? 'chat' : (a.id || 'fp'), renotify: true, data: { abrir: a.abrir || '' }
      });
    }));
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  // 18/12/2026: la notificación de «Jan te ha escrito» abre el chat (con la app abierta, se lo dice; cerrada, la abre ahí).
  var chat = !!(e.notification.data && e.notification.data.abrir === 'chat');
  // Avisos de Jan («te ha escrito», «espera tu respuesta»): abren su panel.
  var panel = !!(e.notification.data && e.notification.data.abrir === 'panel');
  var base = new URL('./', self.location).pathname;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ws) {
    if (panel) {
      var pw = ws.filter(function (w) { return 'focus' in w && new URL(w.url).pathname.indexOf(base + 'coach/') === 0; })[0];
      return pw ? pw.focus() : self.clients.openWindow('./coach/');
    }
    ws = ws.filter(function (w) { var p = new URL(w.url).pathname; return 'focus' in w && (p === base || p === base + 'index.html'); });
    if (!ws.length) return self.clients.openWindow(chat ? './?chat=1' : './');
    if (chat) ws[0].postMessage({ tipo: 'ir-chat' });
    return ws[0].focus();
  }));
});
