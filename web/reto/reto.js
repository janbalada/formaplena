(function () {
  var CLAVE = document.body.getAttribute('data-clave'), NS = 'http://www.w3.org/2000/svg', hechos = [];
  function lee(k, def) { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } }
  function guarda(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  hechos = lee(CLAVE, []); if (!Array.isArray(hechos)) hechos = [];
  var $ = function (id) { return document.getElementById(id); };
  var dias = [].slice.call(document.querySelectorAll('.dia'));

  // La subida: 7 etapas repartidas por el camino
  var ruta = $('ruta'), hecha = $('hecha'), largo = ruta.getTotalLength(), etapas = [];
  hecha.style.strokeDasharray = largo;
  dias.forEach(function (li, i) {
    var q = (i + .55) / 7.6, p = ruta.getPointAtLength(largo * q);
    var a = document.createElementNS(NS, 'a'); a.setAttribute('href', '#d' + (i + 1)); a.setAttribute('class', 'etapa'); a.setAttribute('aria-label', 'Ir al día ' + (i + 1));
    a.innerHTML = '<circle cx="' + p.x + '" cy="' + p.y + '" r="23" fill="transparent"/><circle class="m" cx="' + p.x + '" cy="' + p.y + '" r="14" stroke-width="3"/><text x="' + p.x + '" y="' + (p.y + 5.2) + '">' + (i + 1) + '</text>';
    $('etapas').appendChild(a); etapas.push({ a: a, p: p, q: q });
    $('puntos').appendChild(document.createElement('i'));

    var t = document.createElementNS(NS, 'svg'); t.setAttribute('class', 'tramo'); t.setAttribute('viewBox', '0 0 600 84'); t.setAttribute('preserveAspectRatio', 'none'); t.setAttribute('aria-hidden', 'true');
    t.innerHTML = '<path vector-effect="non-scaling-stroke" d="M190 6C190 46 410 38 410 78"/>'; li.appendChild(t);

    var b = document.createElement('button'); b.type = 'button'; b.className = 'marcar';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg><span></span>';
    b.addEventListener('click', function () { var k = hechos.indexOf(i + 1); if (k < 0) hechos.push(i + 1); else hechos.splice(k, 1); guarda(CLAVE, hechos); pintar(); });
    li.querySelector('.ficha').appendChild(b);
  });

  function pintar() {
    var n = 0, hasta = 0;
    dias.forEach(function (li, i) {
      var si = hechos.indexOf(i + 1) >= 0, b = li.querySelector('.marcar'), m = etapas[i].a.querySelector('.m');
      if (si) { n++; hasta = i + 1; }
      li.classList.toggle('hecho', si); $('puntos').children[i].classList.toggle('si', si);
      b.setAttribute('aria-pressed', si); b.querySelector('span').textContent = si ? 'Día ' + (i + 1) + ' hecho' : 'Ya lo he hecho';
      m.setAttribute('fill', si ? '#F3D98F' : '#3A0810'); m.setAttribute('stroke', si ? '#7A4E12' : '#F0C9B8');
      etapas[i].a.querySelector('text').setAttribute('fill', si ? '#3A2405' : '#FFF3E4');
    });
    var q = n === 7 ? 1 : hasta ? etapas[hasta - 1].q : 0, yo = ruta.getPointAtLength(largo * (n === 7 ? .985 : hasta ? q : .012));
    hecha.style.strokeDashoffset = largo * (1 - q); hecha.style.opacity = hasta ? 1 : 0;
    $('yo').style.transform = 'translate(' + (n === 7 ? 262 : yo.x) + 'px,' + (n === 7 ? 281 : yo.y - (hasta ? 13 : 1)) + 'px)'; $('yo').style.color = n === 7 ? '#3A0810' : '';
    $('sol').style.opacity = .5 + n * .07; $('rayos').style.opacity = .12 + n * .035;
    $('cuenta').textContent = n === 0 ? 'Si un día no puedes, sigues al siguiente.' : n === 7 ? '7 de 7. Solo queda tu llamada con Jan.' : n + ' de 7. Sigue a tu ritmo.';
  }

  // En pantallas anchas la escena se ve entera en vez de ampliada
  var escena = document.querySelector('.escena');
  function encaja() { escena.setAttribute('preserveAspectRatio', 'xMidYMax ' + (escena.clientWidth > escena.clientHeight * .75 ? 'meet' : 'slice')); }
  encaja(); window.addEventListener('resize', encaja);

  // Huellas
  var h = ''; for (var i = 0; i < 12; i++) h += '<ellipse cx="' + (14 + i * 26) + '" cy="' + (i % 2 ? 25 : 10) + '" rx="9" ry="4.600" opacity="' + (.25 + i * .068).toFixed(2) + '"/><circle cx="' + (27 + i * 26) + '" cy="' + (i % 2 ? 25 : 10) + '" r="3" opacity="' + (.25 + i * .068).toFixed(2) + '"/>';
  [].forEach.call(document.querySelectorAll('.huellas'), function (s) { s.innerHTML = '<g fill="#E7C66B">' + h + '</g>'; });

  // Lo que escribe la persona
  var notas = lee(CLAVE + '-notas', {});
  [].forEach.call(document.querySelectorAll('textarea'), function (c) { c.value = notas[c.id] || ''; c.addEventListener('input', function () { notas[c.id] = c.value; guarda(CLAVE + '-notas', notas); }); });

  pintar();
})();

// Ejercicios animados: cada uno son dos posturas (a y b) y el movimiento va de una a otra.
// c: cuerpo · p: otra pierna · br: brazos · h: cabeza · fijo: lo que no se mueve · carga: mochila [x, y, dx, dy]
(function () {
  var EJ = {
    'Sentadilla': { c: ['59,24 57,50 60,71 58,90 67,90', '64,46 45,66 67,69 58,90 67,90'], br: ['59,26 69,35 80,32', '64,48 76,52 89,48'], h: [61, 11, 70, 34] },
    'Flexiones': { c: ['13,90 18,82 39,73 58,65 84,54', '13,90 18,84 39,82 59,80 87,77'], br: ['84,56 86,73 87,90', '87,78 73,71 87,90'], h: [98, 47, 102, 74] },
    'Remo con mochila': { c: ['76,40 46,54 59,72 51,90 60,90'], br: ['76,42 78,58 77,74', '76,42 59,41 71,54'], h: [90, 33], carga: [69, 74, -6, -20] },
    'Puente de glúteo': { c: ['29,85 58,86 79,66 87,90 96,90', '29,86 55,70 82,63 87,90 96,90'], br: ['30,88 42,90 54,90'], h: [15, 84] },
    'Zancada atrás': { p: ['56,48 46,71 30,86 33,90', '55,66 46,87 26,82 24,89'], c: ['58,24 56,48 73,67 76,90 85,90', '57,42 55,66 77,67 76,90 85,90'], br: ['58,26 68,36 60,47', '57,44 67,54 59,65'], h: [60, 11, 59, 29] },
    'Empuje con mochila': { c: ['57,42 56,64 60,77 57,90 66,90'], h: [58, 29], br: ['57,44 67,52 74,39', '57,44 69,32 68,16'], carga: [66, 23, -6, -23] },
    'Plancha': { c: ['13,90 18,83 39,78 59,73 86,67', '13,90 18,83 39,77 59,71 86,67'], br: ['86,69 85,90 99,90'], h: [99, 60] },
    'Sentarse y levantarse': { fijo: '<path d="M24 42v50M24 74h26v18" fill="none" stroke="#8A5557" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>', c: ['59,24 57,50 62,71 62,90 71,90', '46,41 41,67 64,68 62,90 71,90'], br: ['59,26 69,35 80,32', '47,43 58,50 70,46'], h: [61, 11, 50, 28] },
    'Flexiones en la pared': { fijo: '<path d="M101 8v86" stroke="#8A5557" stroke-width="4.500" stroke-linecap="round"/>', c: ['67,32 55,56 47,74 38,90 47,90', '79,37 62,59 50,75 38,90 47,90'], br: ['67,34 81,42 96,35', '79,39 82,53 96,38'], h: [73, 20, 88, 26] },
    'Marcha en el sitio': { p: ['60,52 62,72 58,90 67,90', '60,52 79,60 75,78 84,80'], c: ['60,27 60,52 61,72 58,90 67,90'], br: ['60,29 71,40 78,30', '60,29 50,42 60,52'], h: [62, 14] }
  };
  var T = ' dur="3s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.15;.5;.62;1" keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1" values="';
  function anima(attr, a, b) { return b == null || a === b ? '' : '<animate attributeName="' + attr + '"' + T + [a, a, b, b, a].join(';') + '"/>'; }
  function linea(v, clase) { return v ? '<polyline class="' + clase + '" points="' + v[0] + '">' + anima('points', v[0], v[1]) + '</polyline>' : ''; }
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('svg[data-ej]'), function (s) {
    var n = s.getAttribute('data-ej'), e = EJ[n]; if (!e) return;
    s.setAttribute('viewBox', '0 0 120 100'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', n);
    var m = e.carga ? '<g><animateTransform attributeName="transform" type="translate"' + T + '0 0;0 0;' + e.carga[2] + ' ' + e.carga[3] + ';' + e.carga[2] + ' ' + e.carga[3] + ';0 0"/><rect x="' + e.carga[0] + '" y="' + e.carga[1] + '" width="17" height="19" rx="6" fill="#9C2A30"/><path d="M' + (e.carga[0] + 3) + ' ' + (e.carga[1] + 10) + 'h11" stroke="#E7C66B" stroke-width="2.500" stroke-linecap="round"/></g>' : '';
    s.innerHTML = '<path class="su" d="M10 95h100"/>' + (e.fijo || '') + linea(e.p, 'c p') + linea(e.c, 'c') + '<circle class="cab2" cx="' + e.h[0] + '" cy="' + e.h[1] + '" r="8">' + anima('cx', e.h[0], e.h[2]) + anima('cy', e.h[1], e.h[3]) + '</circle>' + m + linea(e.br, 'c br');
    if (quieto) { s.setCurrentTime(1.6); s.pauseAnimations(); }
  });
})();
