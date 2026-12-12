/**
 * MIRA · Envío de la copia del consentimiento por correo.
 * Se instala en script.google.com con la cuenta encuesta.mira@gmail.com y se publica como "Aplicación web".
 * - No guarda el correo del participante: lo usa para enviar y luego borra de forma permanente
 *   la copia que Gmail deja en "Enviados".
 * - Protecciones contra abuso: solo acepta el formato de código MIRA, el texto debe contener ese código,
 *   se quitan enlaces e imágenes, máximo 1 envío por dirección cada hora y 90 por día.
 * Requiere activar el servicio avanzado "Gmail API" (Servicios + → Gmail API).
 */
const MAX_POR_DIA = 90;

function doPost(e) {
  let out = { ok: false };
  try {
    const d = JSON.parse(e.postData.contents);
    const to = String(d.to || '').trim();
    if (to.length > 120 || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to)) throw 'correo';
    const code = String(d.code || '');
    if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) throw 'codigo';

    const cache = CacheService.getScriptCache();
    const key = 'to_' + Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, to.toLowerCase()));
    if (cache.get(key)) throw 'repetido';
    const props = PropertiesService.getScriptProperties();
    const day = 'n_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd');
    const n = Number(props.getProperty(day) || 0);
    if (n >= MAX_POR_DIA) throw 'limite';

    let html = String(d.html || '').slice(0, 60000);
    if (html.indexOf(code) < 0) throw 'contenido';
    html = html
      .replace(/<(script|style|iframe|object|embed|form)[\s\S]*?<\/\1>/gi, '')
      .replace(/<\/?(a|img|input|link|meta|base|svg|video|audio|source)\b[^>]*>/gi, '')
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/https?:\/\/[^\s<]+/gi, '');
    const subject = String(d.subject || 'Consentimiento informado · MIRA').replace(/[\r\n]+/g, ' ').slice(0, 120);

    GmailApp.sendEmail(to, subject, 'Copia de su consentimiento informado · Código: ' + code,
      { htmlBody: html, name: 'Proyecto MIRA' });
    cache.put(key, '1', 3600);
    props.setProperty(day, String(n + 1));
    out = { ok: true };

    // Borrar de forma permanente la copia que queda en "Enviados".
    try {
      Utilities.sleep(2000);
      GmailApp.search('in:sent newer_than:1d "' + code + '"', 0, 5).forEach(t =>
        t.getMessages().forEach(m => {
          if (m.getTo().indexOf(to) >= 0) Gmail.Users.Messages.remove('me', m.getId());
        }));
    } catch (err) { console.warn('No se pudo borrar la copia enviada'); }
  } catch (err) {
    out = { ok: false, error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
