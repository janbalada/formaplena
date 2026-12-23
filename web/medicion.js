// Medición con permiso · Método Tesón (8/12/2026; 9/12/2026: enlace «Cookies» del pie para cambiar de opinión)
// Google Analytics, y el píxel de Meta en las páginas que tienen WEB.metaPixel, solo se cargan
// si la persona pulsa «Aceptar» en el aviso. Si lo rechaza o no contesta, no se carga nada.
// MT_EVENTO('nombre', { ... }) apunta un paso importante (contacto, test…), solo si hay permiso.
// MT_COOKIES() vuelve a abrir el aviso: lo usa el enlace «Cookies» del pie (cualquier elemento con class="js-cookies").
// Si retira el permiso, se deja de medir en ese momento y se borran las cookies de medición.
// El aviso nombra siempre Google Analytics y Meta, en todas las páginas: si algún día se quita el píxel de Meta de la portada, hay que cambiar este texto.
// Con window.MT_SOLO_AVISO = true (página de privacidad) no se carga nada: solo se puede volver a abrir el aviso.
(function () {
  var GA_ID = 'G-3VRD1P5BSE';
  var META_ID = window.WEB && WEB.metaPixel ? String(WEB.metaPixel).replace(/\D/g, '') : '';
  var CLAVE = 'mt_medicion2'; // clave nueva: desde el 8/12 el aviso también nombra a Google Analytics
  var SOLO_AVISO = window.MT_SOLO_AVISO === true;
  var TXT = {
    es: { meta: 'Usamos cookies de Google Analytics y de Meta solo para contar las visitas y saber si nuestros anuncios funcionan. ¿Las aceptas?', ga: 'Usamos cookies de Google Analytics solo para contar las visitas. ¿Las aceptas?', si: 'Aceptar', no: 'Rechazar', mas: 'Política de privacidad' },
    ca: { meta: 'Fem servir galetes de Google Analytics i de Meta només per comptar les visites i saber si els nostres anuncis funcionen. Les acceptes?', ga: 'Fem servir galetes de Google Analytics només per comptar les visites. Les acceptes?', si: 'Acceptar', no: 'Rebutjar', mas: 'Política de privacitat' },
    en: { meta: 'We use Google Analytics and Meta cookies only to count visits and to know whether our ads work. Do you accept them?', ga: 'We use Google Analytics cookies only to count visits. Do you accept them?', si: 'Accept', no: 'Decline', mas: 'Privacy policy' }
  };
  var cargado = false, retirado = false;

  function cargar() {
    if (cargado) return;
    cargado = true;
    // Google Analytics
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(g);
    // Píxel de Meta (solo en las páginas que lo tienen)
    if (META_ID && !window.fbq) {
      var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(s);
      window.fbq('init', META_ID);
      window.fbq('track', 'PageView');
      document.addEventListener('click', function (ev) {
        if (retirado) return;
        var a = ev.target.closest && ev.target.closest('a');
        if (!a || !a.href) return;
        if (/test\.html|docs\.google\.com\/forms/.test(a.href)) window.fbq('track', 'Lead');
        else if (/wa\.me\//.test(a.href)) window.fbq('track', 'Contact');
      });
    }
  }

  // 17/12/2026 (SEO, fase 5): clics a WhatsApp, al test y al formulario como eventos de Analytics (solo con permiso de cookies)
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a');
    if (!a || !a.href) return;
    var ev2 = /wa\.me\//.test(a.href) ? 'clic_whatsapp' : (/docs\.google\.com\/forms|forms\.gle\//.test(a.href) ? 'clic_formulario' : (/test\.html/.test(a.href) && !/test\.html/.test(location.pathname) ? 'clic_test' : ''));
    if (ev2) window.MT_EVENTO(ev2, { pagina: location.pathname });
  });

  window.MT_EVENTO = function (nombre, datos) {
    try { if (cargado && !retirado && window.gtag) window.gtag('event', nombre, datos || {}); } catch (e) {}
  };

  // 09/12/2026: retirar el permiso deja de medir al momento y borra las cookies de Google Analytics y de Meta
  function retirar() {
    retirado = true;
    window['ga-disable-' + GA_ID] = true;
    try { if (window.fbq) window.fbq('consent', 'revoke'); } catch (e) {}
    var host = location.hostname, dominios = ['', host, '.' + host];
    document.cookie.split(';').forEach(function (c) {
      var nombre = c.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat|_fbp|_fbc)/.test(nombre)) return;
      dominios.forEach(function (d) { document.cookie = nombre + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
    });
  }
  function volverAPermitir() {
    retirado = false;
    window['ga-disable-' + GA_ID] = false;
    try { if (window.fbq) window.fbq('consent', 'grant'); } catch (e) {}
    if (!SOLO_AVISO) cargar();
  }

  function aviso(enfocar) {
    var viejo = document.getElementById('mt-aviso-cookies');
    if (viejo) viejo.remove();
    var x = TXT[document.documentElement.lang] || TXT.es;
    var c = document.createElement('div');
    c.id = 'mt-aviso-cookies';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-label', 'Cookies');
    c.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#1E1516;color:#FAF7F7;border:1px solid #3E2C2D;border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 14px/1.45 Inter,system-ui,sans-serif';
    // El permiso se guarda una vez para toda la web, así que el aviso nombra todo lo que la web puede cargar con él: Google Analytics y el píxel de Meta de la portada
    c.innerHTML = '<p style="margin:0 0 10px">' + x.meta + ' <a href="/web/privacidad.html" style="color:#F2C9CB">' + x.mas + '</a></p>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end">' +
      '<button type="button" data-m="no" style="font:inherit;font-weight:700;padding:9px 16px;border-radius:999px;border:1.5px solid #6E5F65;background:transparent;color:#FAF7F7;cursor:pointer">' + x.no + '</button>' +
      '<button type="button" data-m="si" style="font:inherit;font-weight:700;padding:9px 16px;border-radius:999px;border:0;background:#FAF7F7;color:#800E13;cursor:pointer">' + x.si + '</button></div>';
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      try { localStorage.setItem(CLAVE, b.dataset.m); } catch (e) {}
      c.remove();
      if (b.dataset.m === 'si') volverAPermitir(); else retirar();
    });
    document.body.appendChild(c);
    if (enfocar) { try { c.querySelector('button').focus(); } catch (e) {} }
  }
  // Enlace «Cookies» del pie: vuelve a abrir el aviso para cambiar de opinión
  window.MT_COOKIES = function () { aviso(true); };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.js-cookies');
    if (!b) return;
    ev.preventDefault();
    aviso(true);
  });

  if (SOLO_AVISO) return;
  var v = null;
  try { v = localStorage.getItem(CLAVE); } catch (e) {}
  if (v === 'si') { cargar(); return; }
  if (v === 'no') return;
  if (document.body) aviso(false); else document.addEventListener('DOMContentLoaded', function () { aviso(false); });
})();
