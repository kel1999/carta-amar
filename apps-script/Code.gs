/**
 * Carta Amar Rooftop: guarda el estado del "Modo local".
 * - GET  -> devuelve { platos, dia, local } (público, lo lee la carta).
 * - POST -> cambia el estado; exige la clave guardada en Propiedades del script (CLAVE).
 * La primera vez, la clave se crea desde el Modo local de la carta.
 * Para cambiarla: Configuración del proyecto > Propiedades del script > CLAVE.
 */
var KEY = 'estado';

function leer_() {
  var raw = PropertiesService.getScriptProperties().getProperty(KEY);
  var s = raw ? JSON.parse(raw) : {};
  s.platos = s.platos || {};
  s.dia = s.dia || { nota: '', pausado: false };
  s.local = s.local || {};
  return s;
}

function salida_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return salida_(leer_());
}

function doPost(e) {
  var b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return salida_({ error: 'datos' }); }
  var props = PropertiesService.getScriptProperties();
  var clave = props.getProperty('CLAVE');
  if (!clave) {
    // Primera vez: la primera clave que se ingresa en el Modo local queda como clave del local.
    var nueva = String(b.clave || '');
    if (b.accion !== 'crear' || nueva.length < 6) return salida_({ error: 'sinclave' });
    props.setProperty('CLAVE', nueva);
    clave = nueva;
  }
  if (String(b.clave || '') !== clave) {
    Utilities.sleep(800);
    return salida_({ error: 'clave' });
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var s = leer_();
    if (b.accion === 'plato' && b.id) {
      var id = String(b.id).slice(0, 80);
      var est = ['disponible', 'agotado', 'oculto'].indexOf(b.estado) >= 0 ? b.estado : 'disponible';
      var p = Number(b.precio);
      var item = { estado: est };
      if (p > 0 && p < 10000) item.precio = Math.round(p * 100) / 100;
      if (est === 'disponible' && item.precio === undefined) delete s.platos[id];
      else s.platos[id] = item;
    } else if (b.accion === 'dia') {
      s.dia = { nota: String(b.nota || '').slice(0, 400), pausado: !!b.pausado };
      var t = Number(b.taper);
      if (t >= 0 && t < 100) s.local.taper = Math.round(t * 100) / 100;
    }
    s.actualizado = new Date().toISOString();
    PropertiesService.getScriptProperties().setProperty(KEY, JSON.stringify(s));
    return salida_(s);
  } finally {
    lock.releaseLock();
  }
}
