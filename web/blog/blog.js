// Blog «Ciencia con Tesón»: filtros por objetivo, vídeo al tocar y «leído al 75 %». Sin librerías.
(function () {
  // Artículos con fecha: la tarjeta sale sola a partir de «data-desde»; antes, no está en la lista
  document.querySelectorAll('.tarjeta[data-desde]').forEach(function (t) {
    if (Date.now() >= Date.parse(t.dataset.desde)) t.hidden = false; else t.remove();
  });
  var botones = document.querySelectorAll('.filtros button');
  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      botones.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var quiero = b.dataset.o, n = 0;
      document.querySelectorAll('.lista [data-o]').forEach(function (t) {
        var ver = !quiero || (' ' + t.dataset.o + ' ').indexOf(' ' + quiero + ' ') >= 0;
        t.hidden = !ver; if (ver) n++;
      });
      document.querySelectorAll('.bloque[data-lista]').forEach(function (s) { s.hidden = !s.querySelector('[data-o]:not([hidden])'); });
      var v = document.querySelector('.js-vacio'); if (v) v.hidden = n > 0;
    });
  });
  // YouTube solo se carga al tocar, en su modo con menos cookies (decisión K)
  document.querySelectorAll('.video[data-yt]').forEach(function (v) {
    v.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.dataset.yt) + '?autoplay=1';
      f.allow = 'autoplay; encrypted-media'; f.allowFullscreen = true; f.title = v.dataset.titulo || 'YouTube';
      f.style.cssText = 'width:100%;aspect-ratio:16/9;border:0;border-radius:18px;margin-top:28px';
      v.replaceWith(f);
    });
  });
  var c = document.querySelector('.cuerpo'), hecho = false;
  if (c) addEventListener('scroll', function () {
    if (hecho) return;
    var r = c.getBoundingClientRect();
    if (innerHeight - r.top > r.height * 0.75) { hecho = true; if (window.MT_EVENTO) MT_EVENTO('leido_75', { pagina: location.pathname }); }
  }, { passive: true });
})();
