function ejecutarTemporal() {
  const BORRAR = true; // false = solo mirar
  const CLAVES = ['C261128174814', 'C261128204916', 'I26112817455168', 'PRUEBA Marta Ruiz', 'PRUEBA Idioma EN', 'janbaladacaudetd+prueba@gmail.com', 'prueba.idioma@example.com', '6a00e7e170114d3b8a09f80ff6c7d238', '99bcb8dfa635456cb8b9517511903517'];
  const PROTEGIDO = /joan balada/i, log = [];
  const limpiar = function (ss) {
    ss.getSheets().forEach(function (h) {
      const n = h.getLastRow(), c = Math.min(6, h.getLastColumn()); if (n < 2 || c < 1) return;
      const v = h.getRange(2, 1, n - 1, c).getDisplayValues(), filas = [];
      v.forEach(function (f, i) { if (f.join(' ').match(PROTEGIDO)) return; if (f.some(function (x) { return CLAVES.indexOf(String(x).trim()) >= 0; })) filas.push(i + 2); });
      if (filas.length) { log.push(ss.getName() + ' › ' + h.getName() + ': ' + filas.length); if (BORRAR) filas.reverse().forEach(function (r) { h.deleteRow(r); }); }
    });
  };
  const reg = SpreadsheetApp.openById(REGISTRO_ID);
  const form = FormApp.openById(FORM_ID), destId = form.getDestinationId();
  // Respuestas del formulario de alta
  form.getResponses().forEach(function (r) {
    const txt = r.getItemResponses().map(function (x) { return String(x.getResponse()); }).join(' | ');
    if (/PRUEBA Marta Ruiz|PRUEBA Idioma EN|janbaladacaudetd\+prueba@gmail\.com|prueba\.idioma@example\.com/.test(txt) && !PROTEGIDO.test(txt)) { log.push('Respuesta formulario ' + r.getId().slice(0, 8)); if (BORRAR) form.deleteResponse(r.getId()); }
  });
  limpiar(reg);
  if (destId && destId !== REGISTRO_ID) limpiar(SpreadsheetApp.openById(destId));
  // Documentos (ficha, rutina, dieta…)
  ['PRUEBA Marta Ruiz', 'PRUEBA Idioma EN'].forEach(function (nom) {
    const it = DriveApp.searchFiles('title contains "' + nom + '" and trashed = false');
    while (it.hasNext()) { const f = it.next(); log.push('Doc: ' + f.getName()); if (BORRAR) f.setTrashed(true); }
  });
  Logger.log('BORRADO ' + (BORRAR ? '(hecho) ' : '(simulación) ') + JSON.stringify(log));
}
