// Chimera · Laboratorio de criadero — asistente: qué se puede hacer hoy (módulo puro, solo lee el estado).
import * as M from './motor.js';
import * as G from './genetica.js';

const nn = (x, uno, varios) => `${x} ${x === 1 ? uno : varios}`;
const lista = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs.at(-1));
const corta = (xs, k = 4) => (xs.length > k ? lista([...xs.slice(0, k), `${xs.length - k} más`]) : lista(xs));
const dec = (x) => x.toFixed(1).replace('.', ',').replace(',0', '');
const cuando = (s, dia) => (dia <= s.dia ? 'hoy' : dia === s.dia + 1 ? `mañana (día ${dia})` : `el día ${dia} (en ${dia - s.dia} días)`);

/** Sugerencia de cruce de hoy: {a, b, exito, quedan} o null. Usa solo lo que ve el jugador. */
export function sugerirCruce(s) {
  const pol = s.config.p.politicaCria === 'ninguna' ? 'cuidada' : s.config.p.politicaCria, m = M.elegirPareja(s, pol) || M.elegirPareja(s, pol, false); if (!m) return null;
  const quedan = M.disponibles(s).filter((x) => x !== m.a && x !== m.b).length;
  return { a: m.a, b: m.b, exito: M.probabilidadCria(s, m.a, m.b), quedan };
}
/**
 * Consejos del día: [{id, tipo:'hacer'|'aviso'|'espera', texto, detalle, boton?, accion?}].
 * accion es {ir, ...} para abrir una pestaña ya preparada o {hacer} con una acción del motor.
 */
export function consejos(s) {
  const p = s.config.p, out = [], di = (id, tipo, texto, detalle = '', x = {}) => out.push({ id, tipo, texto, detalle, ...x });
  const vivas = s.bestias.filter((b) => b.retiro == null), libres = M.disponibles(s), n = p.formacion;

  if (libres.length >= 4) {
    const P = Object.entries(s.config.perfiles).map(([k, x]) => { const nota = G.media(M.elegirFormacion(s, k, 'mejores').map((b) => M.puntos(s, b, k))); return { k, nombre: x.nombre, nota, cat: M.categoriaQueSupera(s, nota) }; }).sort((a, b) => b.nota - a.nota), m = P[0], sig = s.config.categorias[m.cat];
    di('carrera', 'hacer', `Puedes correr: tienes ${nn(libres.length, 'bestia disponible', 'bestias disponibles')}.`, (m.cat ? `Tu mejor carrera hoy es ${m.nombre.toLowerCase()}: superas la categoría ${m.cat}.` : `Tu mejor carrera hoy es ${m.nombre.toLowerCase()}, pero todavía no superas la categoría 1.`) + (sig != null ? ` La ${m.cat + 1} pide nota ${dec(sig)} y la tuya es ${dec(m.nota)}.` : ''), { boton: 'Preparar carrera', accion: { ir: 'carrera', programa: m.k } });
  } else {
    const vuelven = vivas.filter((b) => !libres.includes(b)).map((b) => ({ b, dia: Math.max(b.madura, b.bloqueoHasta, M.campamentoDe(s, b)?.fin ?? 0) })).sort((a, b) => a.dia - b.dia), falta = 4 - libres.length;
    di('carrera', 'aviso', `Hoy no puedes correr: ${nn(libres.length, 'bestia disponible', 'bestias disponibles')} y hacen falta 4.`, vuelven.length >= falta ? `Podrás volver a correr ${cuando(s, vuelven[falta - 1].dia)}, cuando vuelva ${lista(vuelven.slice(0, falta).map((x) => x.b.nombre))}.` : 'Con las que tienes no alcanza: hacen falta bestias nuevas. Puedes sumarlas en Acceso genético.', vuelven.length >= falta ? {} : { boton: 'Sumar bestias', accion: { ir: 'acceso' } });
  }

  const crian = s.bestias.filter((b) => !M.noPuedeCriar(s, b)), enCurso = s.cruces.filter((c) => c.estado === 'gestacion'), plazas = p.asistidaPlazas - enCurso.filter((c) => c.modo === 'asistida').length;
  if (crian.length >= 2 && plazas > 0) {
    const g = sugerirCruce(s), cab = `Tienes ${crian.length} bestias listas para criar y ${nn(plazas, 'plaza libre', 'plazas libres')}.`;
    if (g) di('cria', 'hacer', cab, `Sugerencia: ${g.a.nombre} con ${g.b.nombre}, ${Math.round(g.exito * 100)} % de probabilidad de cría.` + (g.quedan < 4 ? ` Se bloquean ${p.asistidaBloqueo} días, y mientras tanto te quedan ${g.quedan} para correr.` : ''), { boton: 'Ver este cruce', accion: { ir: 'cria', fuentes: [g.a.id, g.b.id] } });
    else di('cria', 'aviso', cab, 'Ninguna pareja es compatible entre sí. Prueba con una especie de otra familia.', { boton: 'Sumar bestias', accion: { ir: 'acceso' } });
  } else if (crian.length >= 2 && p.asistidaPlazas > 0) di('cria', 'espera', `Tienes ${crian.length} bestias listas para criar, pero no hay plazas libres.`, `La próxima se libera ${cuando(s, Math.min(...enCurso.filter((c) => c.modo === 'asistida').map((c) => c.fin)))}.`);
  else if (p.asistidaPlazas > 0) di('cria', 'espera', crian.length ? 'Solo una bestia puede criar hoy.' : 'Ninguna bestia puede criar hoy.', 'En Reproducción está el motivo de cada una.', { boton: 'Ver motivos', accion: { ir: 'cria' } });

  if (s.recursos >= 0.05) {
    const caben = vivas.filter((b) => M.cabe(p, b) > 0.05);
    if (p.politicaRecursos === 'ninguno') di('puntos', caben.length ? 'hacer' : 'espera', `Has acumulado ${dec(s.recursos)} puntos por asignar a tus bestias.`, caben.length ? `Los aprovechan: ${corta(caben.map((b) => b.nombre))}.` : 'Todas llegaron a su máximo; quedan guardados para las próximas.', caben.length ? { boton: 'Asignar', accion: { ir: 'entrenar', bestia: caben.sort((a, b) => M.nivel(a) / M.nivelPotencial(a) - M.nivel(b) / M.nivelPotencial(b))[0].id } } : {});
    else di('puntos', 'espera', `Hay ${dec(s.recursos)} puntos guardados.`, 'Se reparten solos en la próxima carrera entre las que todavía puedan mejorar.');
  }

  if (s.premios.length) {
    const pr = s.premios[0], b = M.candidataPremio(s), tot = s.premios.reduce((a, x) => a + x.puntos, 0);
    di('premio', 'hacer', `${M.bestia(s, pr.de).nombre} se retiró y te dejó ${dec(pr.puntos)} puntos de entrenamiento.`, (b ? `Elige a quién dárselos. Sugerencia: ${b.nombre}, la de más potencial que todavía puede crecer.` : 'Elige a quién dárselos cuando tengas una bestia que todavía pueda crecer.') + (s.premios.length > 1 ? ` En total hay ${s.premios.length} retiros por repartir (${dec(tot)} puntos).` : ''), { boton: 'Elegir bestia', accion: { ir: 'entrenar', ...(b ? { bestia: b.id } : {}) } });
  }

  const c = M.candidataCampamento(s);
  if (c) di('campamento', 'hacer', `Hay ${nn(M.campPlazasLibres(s), 'plaza libre', 'plazas libres')} de campamento.`, M.estado(s, c) === 'juvenil' ? `${c.nombre} es juvenil: no puede correr hasta el día ${c.madura}, pero sí entrenar en campamento.` : M.campamentoRecupera(s, c, p.campDias) >= 0.05 * c.vida ? `${c.nombre} ha gastado el ${Math.round((100 * c.carga) / c.vida)} % de su vida deportiva: ${p.campDias} días le devuelven el ${Math.round((100 * M.campamentoRecupera(s, c, p.campDias)) / c.vida)} %, y no la necesitas para completar una formación.` : `${c.nombre} todavía puede crecer y no la necesitas para completar una formación.`, { boton: `Enviar a ${c.nombre} ${p.campDias} días`, accion: { hacer: { tipo: 'campamento', bestia: c.id, foco: 'general', dias: p.campDias } } });

  const cerca = vivas.filter((b) => s.dia >= b.madura && M.vidaRestante(b) / b.vida < 0.15);
  if (cerca.length === 1) di('retiro', 'aviso', `${cerca[0].nombre} está por retirarse.`, 'Le queda menos del 15 % de vida deportiva. Retirada ya no corre, pero puede criar.');
  if (cerca.length > 1) di('retiro', 'aviso', `${cerca.length} bestias están por retirarse.`, `Les queda menos del 15 % de vida deportiva: ${corta(cerca.map((b) => b.nombre))}. Retiradas ya no corren, pero pueden criar.`);

  const L = M.proximasLlegadas(s)[0];
  if (L) di('llegada', 'espera', `${L.via === 'regalo' ? 'El regalo' : 'La próxima compra'} llega ${cuando(s, L.dia)}.`, L.dia % 7 === 0 ? `Al empezar la semana ${M.semanaDe(L.dia)}.` : 'Su semana ya empezó, así que llega enseguida.');
  else if (vivas.length <= n) di('llegada', 'aviso', 'No hay bestias nuevas programadas.', 'Con solo las que tienes, te quedarás sin formación cuando se retiren. Suma una en Acceso genético o programa compras en Escenario.', { boton: 'Sumar bestias', accion: { ir: 'acceso' } });

  if (s.legendarias) { if (!s.bestias.some((b) => Object.keys(b.asc).some((e) => s.config.especies[e].rareza === 'excepcional'))) di('legendarias', 'aviso', 'Las legendarias están desbloqueadas.', 'La próxima llegada programada será una de ellas, o puedes sumarla ya en Acceso genético.', { boton: 'Ver legendarias', accion: { ir: 'acceso' } }); }
  else if (p.legendariasNota > 0 && libres.length >= 4) { const mejor = Math.max(...Object.keys(s.config.perfiles).map((k) => G.media(M.elegirFormacion(s, k, 'mejores').map((b) => M.puntos(s, b, k))))); if (mejor >= p.legendariasNota - 20) di('legendarias', mejor >= p.legendariasNota ? 'hacer' : 'espera', mejor >= p.legendariasNota ? 'Ya puedes desbloquear las legendarias.' : `Te acercas a las legendarias: nota ${dec(mejor)} de ${dec(p.legendariasNota)}.`, `Se desbloquean al superar una carrera de nota ${dec(p.legendariasNota)}.`); }

  if (enCurso.length) { const x = [...enCurso].sort((a, b) => a.fin - b.fin)[0]; di('gestacion', 'espera', enCurso.length === 1 ? 'Hay una gestación en curso.' : `Hay ${enCurso.length} gestaciones en curso.`, `La de ${x.fuentes.map((i) => M.fuente(s, i).nombre).join(' y ')} termina ${cuando(s, x.fin)}.`); }
  const orden = { hacer: 0, aviso: 1, espera: 2 }; return out.sort((a, b) => orden[a.tipo] - orden[b.tipo]);
}
/** Qué hace la rutina automática en este escenario al avanzar días. */
export function queHaceLaRutina(s) {
  const p = s.config.p, x = [p.sesionesSemana ? `corre ${nn(p.sesionesSemana, 'sesión', 'sesiones')} por semana` : null, p.politicaCria !== 'ninguna' && p.asistidaPlazas ? 'elige y cruza parejas' : null, p.campAuto ? 'envía a campamento' : null].filter(Boolean);
  return x.length ? lista(x) : 'no hace nada en este escenario';
}
