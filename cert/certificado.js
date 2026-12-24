// Dibuja el certificado en PDF (A4 apaisado) en el navegador.
async function certificadoPDF(d) {
  const { PDFDocument, rgb } = PDFLib, pdf = await PDFDocument.create(); pdf.registerFontkit(fontkit);
  const leer = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return r.arrayBuffer(); };
  const [A, B] = await Promise.all([leer('/cert/serif.ttf'), leer('/cert/sans.ttf')]);
  const se = await pdf.embedFont(A, { subset: true }), sa = await pdf.embedFont(B, { subset: true });
  const W = 842, H = 595, p = pdf.addPage([W, H]), v = rgb(.07, .2, .17), g = rgb(.28, .38, .35), X = 66;
  const t = (s, x, y, size, font = sa, color = v) => p.drawText(s, { x, y, size, font, color });
  p.drawRectangle({ x: 5, y: 5, width: W - 10, height: H - 10, borderColor: rgb(.06, .36, .29), borderWidth: 10 });
  t('Certificado de formación', X, 500, 32, se); t('en higiene alimentaria y alérgenos', X, 462, 32, se);
  t('Se certifica que', X, 412, 14);
  let k = 34; while (k > 12 && se.widthOfTextAtSize(d.n, k) > W - 2 * X) k -= 1;
  t(d.n, X, 366, k, se); p.drawLine({ start: { x: X, y: 352 }, end: { x: W - X, y: 352 }, thickness: 1, color: v });
  ['ha superado el examen del curso de manipulador de alimentos: ha contestado bien', 'las 10 preguntas. Contenidos: peligros en los alimentos, higiene personal,', 'temperaturas, contaminación cruzada y limpieza, los 14 alérgenos, recepción,', 'almacenamiento y trazabilidad, y APPCC.'].forEach((s, i) => t(s, X, 324 - i * 21, 14));
  t('Operadora Digital', X, 176, 15, se); t('Fecha: ' + d.f, X, 152, 13); t('Código: ' + d.c, X, 132, 13);
  t('Formación no reglada en higiene alimentaria, según el capítulo XII del anexo II del Reglamento (CE) 852/2004.', X, 74, 8.5, sa, g);
  t('No es un título oficial ni homologado. La empresa alimentaria es la responsable de la formación de su personal.', X, 61, 8.5, sa, g);
  const u = location.origin + '/comprobar.html?c=' + d.c, q = qrcode(0, 'M'); q.addData(u); q.make();
  const n = q.getModuleCount(), T = 104, m = T / n, x0 = W - X - T, y0 = 100;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p.drawRectangle({ x: x0 + c * m, y: y0 + T - (r + 1) * m, width: m + .15, height: m + .15, color: v });
  t('Comprobar', x0, 86, 9, sa, g);
  if (d.prueba) t('PRUEBA · SIN VALOR', 520, 545, 20, sa, rgb(.64, .23, .13));
  pdf.setTitle('Certificado de formación en higiene alimentaria · ' + d.c); pdf.setAuthor('Operadora Digital'); pdf.setLanguage('es-ES');
  return new Blob([await pdf.save()], { type: 'application/pdf' });
}
