// Medición con permiso · Método Tesón (8/12/2026)
// Google Analytics, y el píxel de Meta en las páginas que tienen WEB.metaPixel, solo se cargan
// si la persona pulsa «Aceptar» en el aviso. Si lo rechaza o no contesta, no se carga nada.
// MT_EVENTO('nombre', { ... }) apunta un paso importante (contacto, test…), solo si hay permiso.
(function () {
  var GA_ID = 'G-3VRD1P5BSE';
  var META_ID = window.WEB && WEB.metaPixel ? String(WEB.metaPixel).replace(/\D/g, '') : '';
  var CLAVE = 'mt_medicion2'; // clave nueva: desde el 8/12 el aviso también nombra a Google Analytics
  var TXT = {
    es: { meta: 'Usamos cookies de Google Analytics y de Meta solo para contar las visitas y saber si nuestros anuncios funcionan. ¿Las aceptas?', ga: 'Usamos cookies de Google Analytics solo para contar las visitas. ¿Las aceptas?', si: 'Aceptar', no: 'Rechazar', mas: 'Más información' },
    ca: { meta: 'Fem servir galetes de Google Analytics i de Meta només per comptar les visites i saber si els nostres anuncis funcionen. Les acceptes?', ga: 'Fem servir galetes de Google Analytics només per comptar les visites. Les acceptes?', si: 'Acceptar', no: 'Rebutjar', mas: 'Més informació' },
    en: { meta: 'We use Google Analytics and Meta cookies only to count visits and to know whether our ads work. Do you accept them?', ga: 'We use Google Analytics cookies only to count visits. Do you accept them?', si: 'Accept', no: 'Decline', mas: 'More information' }
  };
  var cargado = false;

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
        var a = ev.target.closest && ev.target.closest('a');
        if (!a || !a.href) return;
        if (/test\.html|docs\.google\.com\/forms/.test(a.href)) window.fbq('track', 'Lead');
        else if (/wa\.me\//.test(a.href)) window.fbq('track', 'Contact');
      });
    }
  }

  window.MT_EVENTO = function (nombre, datos) {
    try { if (cargado && window.gtag) window.gtag('event', nombre, datos || {}); } catch (e) {}
  };

  var v = null;
  try { v = localStorage.getItem(CLAVE); } catch (e) {}
  if (v === 'si') { cargar(); return; }
  if (v === 'no') return;

  function aviso() {
    var x = TXT[document.documentElement.lang] || TXT.es;
    var c = document.createElement('div');
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-label', 'Cookies');
    c.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#1E1516;color:#FAF7F7;border:1px solid #3E2C2D;border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 14px/1.45 Inter,system-ui,sans-serif';
    c.innerHTML = '<p style="margin:0 0 10px">' + (META_ID ? x.meta : x.ga) + ' <a href="privacidad.html" style="color:#F2C9CB">' + x.mas + '</a></p>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end">' +
      '<button type="button" data-m="no" style="font:inherit;font-weight:700;padding:9px 16px;border-radius:999px;border:1.5px solid #6E5F65;background:transparent;color:#FAF7F7;cursor:pointer">' + x.no + '</button>' +
      '<button type="button" data-m="si" style="font:inherit;font-weight:700;padding:9px 16px;border-radius:999px;border:0;background:#FAF7F7;color:#800E13;cursor:pointer">' + x.si + '</button></div>';
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      try { localStorage.setItem(CLAVE, b.dataset.m); } catch (e) {}
      c.remove();
      if (b.dataset.m === 'si') cargar();
    });
    document.body.appendChild(c);
  }
  if (document.body) aviso(); else document.addEventListener('DOMContentLoaded', aviso);
})();
