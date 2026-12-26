// Biblioteca de grabaciones en IndexedDB (una sesión de 60 min a 10 Hz pesa unos 4 MB:
// no cabe con holgura en localStorage). Solo señales derivadas; nunca vídeo.
export const FORMATO_GRABACION = 'chimera-racelab-grabacion-v1';
const DB = 'chimera-racelab', STORE = 'grabaciones';

function abrir() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
  });
}
async function tx(modo, fn) {
  const db = await abrir();
  return new Promise((ok, mal) => {
    const t = db.transaction(STORE, modo), s = t.objectStore(STORE);
    const r = fn(s);
    t.oncomplete = () => ok(r?.result); t.onerror = () => mal(t.error);
  });
}
export const guardarGrabacion = (g) => tx('readwrite', (s) => s.put(g));
export const leerGrabacion = (id) => tx('readonly', (s) => s.get(id));
export const borrarGrabacion = (id) => tx('readwrite', (s) => s.delete(id));
export async function listarGrabaciones() {
  const todas = await tx('readonly', (s) => s.getAll());
  return (todas || []).map(({ muestras, ...meta }) => ({ ...meta, n: muestras.length })).sort((a, b) => (a.creada < b.creada ? 1 : -1));
}

/** Valida una grabación importada. Devuelve lista de errores. */
export function validarGrabacion(g) {
  const E = [];
  if (!g || g.format !== FORMATO_GRABACION) E.push(`El archivo no es una grabación ${FORMATO_GRABACION}.`);
  if (!g?.id) E.push('Falta el identificador.');
  if (!Array.isArray(g?.muestras) || !g.muestras.length) E.push('No tiene muestras.');
  else {
    let prev = -Infinity;
    for (const [i, m] of g.muestras.entries()) {
      if (!Number.isFinite(m.t_ms) || m.t_ms < prev) { E.push(`Muestra ${i}: tiempo inválido o fuera de orden.`); break; }
      prev = m.t_ms;
    }
  }
  return E;
}
