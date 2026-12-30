// Chimera · Laboratorio de criadero — diario: qué pasó y qué decidió el administrador, en frases cortas (módulo puro).
import * as M from './motor.js';

const lista = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs.at(-1));
const corta = (xs, k = 4) => (xs.length > k ? lista([...xs.slice(0, k), `${xs.length - k} más`]) : lista(xs));
const dec = (x) => x.toFixed(1).replace('.', ',').replace(',0', '');

/** Resume lo ocurrido desde el evento número `desde`: {carreras, frases:[{tipo, texto}]}. Lo más importante va primero. */
export function diario(s, desde = 0) {
  const ev = s.eventos.slice(desde), de = (t) => ev.filter((e) => e.tipo === t), nom = (id) => M.fuente(s, id)?.nombre ?? id, frases = [], di = (tipo, texto) => frases.push({ tipo, texto });
  const carreras = de('carrera').map((e) => { const r = s.carreras.find((x) => x.id === e.carrera); return { ...r, corrieron: r.formacion.map((id) => { const b = M.bestia(s, id); return { id, nombre: b.nombre, nivel: M.nivel(b), potencial: M.nivelPotencial(b), retirada: b.retiro != null, mejora: ((r.ganancia[id] || 0) + (r.reparto[id] || 0)) / 7 }; }) }; });
  for (const e of de('desbloqueo')) di('hito', `Superaste una carrera de nota ${e.nota}: se abren las legendarias.`);
  const om = de('omitida').length; if (om) di('aviso', om === 1 ? 'Una carrera no se pudo correr: faltaban bestias disponibles.' : `${om} carreras no se pudieron correr: faltaban bestias disponibles.`);
  for (const e of de('retiro')) di('hito', `${nom(e.bestia)} se retiró con ${M.bestia(s, e.bestia).victorias} victorias.`);
  for (const e of de('premio')) di('normal', `${dec(e.puntos)} puntos del retiro de ${nom(e.de)} fueron para ${nom(e.bestia)}.`);
  for (const e of de('adquisicion')) if (e.via !== 'inicio') di('hito', `${e.via === 'regalo' ? 'Llegó de regalo' : 'Llegó'} ${nom(e.bestia)}, de la especie ${s.config.especies[e.especie].nombre}.`);
  const nac = de('nacimiento'); if (nac.length > 2) di('hito', `Nacieron ${nac.length} crías: ${corta(nac.map((e) => nom(e.bestia)))}.`); else for (const e of nac) di('hito', `Nació ${nom(e.bestia)}, de ${M.bestia(s, e.bestia).padres.map(nom).join(' y ')}.`);
  const vuelve = de('regreso'); if (vuelve.length) di('normal', `${vuelve.length === 1 ? 'Volvió' : 'Volvieron'} del campamento ${corta(vuelve.map((e) => nom(e.bestia)))}.`);
  const va = de('campamento'); if (va.length) di('normal', `Envió a campamento a ${corta(va.map((e) => nom(e.bestia)))}.`);
  const cr = de('cruce').filter((e) => e.modo === 'asistida'); if (cr.length) di('normal', `Cruzó a ${corta(cr.map((e) => e.fuentes.map(nom).join(' con ')))}.`);
  for (const e of de('administrador')) di('normal', `Cambiaste de administrador: ${e.nombre}.`);
  const o = { aviso: 0, hito: 1, normal: 2 }; return { carreras, frases: frases.sort((a, b) => o[a.tipo] - o[b.tipo]) };
}
