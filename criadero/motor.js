// Chimera · Laboratorio de criadero — reloj, estados y acciones (módulo puro, sin DOM).
// Todo cambio pasa por hacer(s, acción): la lista de acciones + configuración + semilla reproduce el resultado exacto.
import * as K from './catalogo.js';
import * as G from './genetica.js';
const { ATRIBUTOS } = K;
export const FORMATO = 'chimera-criadero-resultado-v1';
const clamp = G.clamp;

/* ---------------- Consultas ---------------- */
export const bestia = (s, id) => s.bestias.find((b) => b.id === id);
export const muestra = (s, id) => s.muestras.find((m) => m.id === id);
export const fuente = (s, id) => (String(id)[0] === 'M' ? muestra(s, id) : bestia(s, id));
export const vidaRestante = (b) => Math.max(0, b.vida - b.carga);
export const campamentoDe = (s, b) => s.campamentos.find((c) => c.bestia === b.id && !c.hecho);
export const procesoDe = (s, id) => s.cruces.find((c) => c.estado === 'gestacion' && c.fuentes.includes(id));
/** Estado de disponibilidad, derivado de fechas y carga. La gestación en curso se informa aparte. */
export function estado(s, b) {
  if (b.retiro != null) return 'retirada';
  if (campamentoDe(s, b)) return 'campamento';
  if (s.dia < b.madura) return 'juvenil';
  if (s.dia < b.bloqueoHasta) return 'bloqueada';
  return 'disponible';
}
export const ESTADOS = { disponible: 'Disponible', bloqueada: 'Bloqueada por cría', juvenil: 'Juvenil', campamento: 'En campamento', retirada: 'Retirada' };
/** Por qué una bestia no puede correr hoy, con la fecha en que se libera, o null. */
export function noDisponible(s, b) {
  const e = estado(s, b);
  return { juvenil: `es juvenil y madura el día ${b.madura}`, campamento: `está en campamento hasta el día ${campamentoDe(s, b)?.fin}`, bloqueada: `está bloqueada por cría hasta el día ${b.bloqueoHasta}`, retirada: 'está retirada de las carreras' }[e] || null;
}
/** Semana y día en curso, contando desde 1 (el día 12 es la semana 2, día 6). */
export const semanaDe = (dia) => Math.floor(dia / 7) + 1;
export const disponibles = (s) => s.bestias.filter((b) => estado(s, b) === 'disponible');
export const nivel = (b) => G.media(ATRIBUTOS.map((k) => b.actual[k]));
export const nivelPotencial = (b) => G.media(ATRIBUTOS.map((k) => b.potencial[k]));
/** Nivel más alto que permite la escala: con todo al techo, la compensación entre opuestos resta. Con los valores actuales, 91,4 y no 100. */
export const techoEscala = (p) => p.techo - (G.OPUESTOS_N * (p.correlacion / 100) * Math.max(0, p.techo - p.correlacionDesde)) / ATRIBUTOS.length;
/** Madurez del juego (0–1): nivel medio de las mejores bestias, tantas como lleva una formación, frente al techo de la escala. */
export const madurez = (s) => { const n = s.config.p.formacion, v = s.bestias.filter((b) => b.retiro == null).map(nivel).sort((a, b) => b - a).slice(0, n); return v.reduce((a, x) => a + x, 0) / n / techoEscala(s.config.p); };
export const familiaDe = (s, b) => { const f = new Set(Object.keys(b.asc).map((e) => s.config.especies[e].familia)); return f.size === 1 ? [...f][0] : 'mixta'; };
export const nombreAsc = (s, asc) => Object.entries(asc).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([e, w]) => (w === 1 ? '' : Math.round(w * 100) + ' % ') + s.config.especies[e].nombre).join(' + ');
export const bonoExp = (p, b) => 1 + (p.experienciaMax / 100) * (1 - Math.exp(-b.experiencia / p.experienciaRitmo));
export function pesosDe(s, perfil) { return perfil === 'global' ? Object.fromEntries(ATRIBUTOS.map((k) => [k, 1])) : s.config.perfiles[perfil].peso; }
export function ponderar(vals, peso) { let a = 0, t = 0; for (const k in peso) { a += peso[k] * vals[k]; t += peso[k]; } return a / t; }
/** Puntuación de una bestia en un perfil de carrera: atributos actuales ponderados × experiencia. */
export const puntos = (s, b, perfil) => ponderar(b.actual, pesosDe(s, perfil)) * bonoExp(s.config.p, b);
/** Centro del rango visible: lo que el jugador puede estimar, sin mirar el valor real. */
export const estimado = (b) => Object.fromEntries(ATRIBUTOS.map((k) => [k, (b.visible[k][0] + b.visible[k][1]) / 2]));
const mapaDe = (s) => new Map([...s.bestias, ...s.muestras].map((x) => [x.id, x]));
export const parentescoEn = (s, a, b) => G.parentesco(mapaDe(s), a, b);

/* ---------------- Estado inicial ---------------- */
const rngDe = (s, clave) => G.azar(s.config.semilla, clave);
function evento(s, tipo, datos = {}) { s.eventos.push({ dia: s.dia, tipo, ...datos }); }
const NOMBRES = ['Alba', 'Bruma', 'Cobre', 'Duna', 'Eco', 'Fresno', 'Gala', 'Hiedra', 'Iris', 'Jade', 'Kiro', 'Liquen', 'Musgo', 'Niebla', 'Ocre', 'Pino', 'Quilla', 'Roca', 'Sauce', 'Trueno', 'Umbra', 'Vega', 'Yesca', 'Zarza', 'Brisa', 'Ceniza', 'Delta', 'Farol', 'Granizo', 'Helecho', 'Lince', 'Marea', 'Nogal', 'Ónix', 'Pluma', 'Raíz', 'Sílex', 'Tundra', 'Viento', 'Ámbar'];
const nombre = (n) => { const v = Math.floor((n - 1) / NOMBRES.length); return NOMBRES[(n - 1) % NOMBRES.length] + (v ? ' ' + (v + 1) : ''); };
function rangoVisible(p, pot, rng) { return Object.fromEntries(ATRIBUTOS.map((k) => { const lo = pot[k] - rng() * p.rangoVisible; return [k, [clamp(lo, 0, 100), clamp(lo + p.rangoVisible, 0, 100)]]; })); }
function vidaDe(cfg, asc) {
  const p = cfg.p; if (p.vidaUnica > 0) return p.vidaUnica;
  const v = Object.entries(asc).map(([e, w]) => [cfg.especies[e].vida * p.factorVida, w]);
  return p.vidaHibrida === 'menor' ? Math.min(...v.map((x) => x[0])) : p.vidaHibrida === 'mayor' ? Math.max(...v.map((x) => x[0])) : v.reduce((a, [x, w]) => a + x * w, 0);
}
const maduracionDe = (cfg, asc) => Math.round(cfg.p.factorMaduracion * Object.entries(asc).reduce((a, [e, w]) => a + cfg.especies[e].maduracion * w, 0));
function nuevaBestia(s, o, desarrollo) {
  const n = ++s.contador, p = s.config.p, id = 'B' + n;
  const b = { id, n, nombre: nombre(n), ...o, actual: Object.fromEntries(ATRIBUTOS.map((k) => [k, (o.potencial[k] * desarrollo) / 100])), visible: rangoVisible(p, o.potencial, rngDe(s, id + '|visible')),
    avanzadoUsado: 0, experiencia: 0, carga: 0, vida: vidaDe(s.config, o.asc), recuperado: 0, bloqueoHasta: 0, baseDesde: s.dia, descansoHasta: 0, retiro: null, victorias: 0 };
  if (desarrollo > p.umbralGeneral) b.avanzadoUsado = ATRIBUTOS.reduce((a, k) => a + Math.max(0, b.actual[k] - (b.potencial[k] * p.umbralGeneral) / 100), 0);
  s.bestias.push(b); return b;
}
/** Potencial medio que debe tener la próxima adquirida para superar a todas las anteriores (0 = sin regla). */
export function metaAdquisicion(s, especie) {
  const p = s.config.p, prev = s.mejorAdquirida; if (!(p.mejoraAdquisicion > 0) || !prev) return 0;
  const tope = s.config.especies[especie].rareza === 'excepcional' ? 100 : p.topeAdquisicion;
  return prev + Math.max(0.1, ((tope - prev) * p.mejoraAdquisicion) / 100);
}
function ejemplar(s, especie, clave, meta = 0) {
  const e = s.config.especies[especie], rng = rngDe(s, clave), asc = { [especie]: 1 }, { genoma: g, extra } = G.mejorarGenoma(s.config, G.genomaDeEspecie(e, s.config.p, rng), asc, meta);
  return { asc, genoma: g, extra, estabilidad: clamp(e.estabilidad + rng.normal() * s.config.p.estabVariacion, 0, 100), potencial: G.limitar(s.config, G.potencialDe(g), asc, extra).potencial, padres: null, F: 0, gen: 0 };
}
function adquirir(s, especie, via) {
  const e = s.config.especies[especie], b = nuevaBestia(s, { ...ejemplar(s, especie, 'ejemplar|' + (s.contador + 1) + '|' + especie, via === 'inicio' ? 0 : metaAdquisicion(s, especie)), origen: 'adquirida', nacio: s.dia, madura: 0 }, s.config.p.actualAdquirida);
  b.madura = s.config.p.llegaMadura ? s.dia : s.dia + maduracionDe(s.config, b.asc);
  s.mejorAdquirida = Math.max(s.mejorAdquirida, nivelPotencial(b));
  if (via !== 'inicio' && via !== 'regalo') s.costeNominal += K.COSTE_NOMINAL[e.rareza];
  evento(s, 'adquisicion', { bestia: b.id, especie, via }); return b;
}
export function crear(config) {
  const err = K.validarConfig(config); if (err.length) { const e = new Error(err.map((x) => x.mensaje).join(' ')); e.errores = err; throw e; }
  const s = { modelo: K.MODELO, config: K.clonar(config), configInicial: K.clonar(config), dia: 0, contador: 0, bestias: [], muestras: [], cruces: [], campamentos: [], carreras: [], recursos: 0, costeNominal: 0, omitidas: 0, bloqueados: 0, usoPlazas: { asistida: 0, natural: 0, campamento: 0 }, eventos: [], acciones: [], semanas: [], individuos: [], ultimoIntento: -999, regaloDado: 0, mejorAdquirida: 0, legendarias: false, premios: [], seguimiento: true };
  const p = s.config.p, rng = rngDe(s, 'inicio'), ok = Object.values(s.config.especies).filter((e) => e.rareza === 'comun' || (p.rarezaInicial === 'poco' && e.rareza === 'poco')).map((e) => e.id);
  for (let bolsa = []; s.bestias.length < p.poblacionInicial;) { if (!bolsa.length) bolsa = [...ok]; adquirir(s, bolsa.splice(Math.floor(rng() * bolsa.length), 1)[0], 'inicio'); }
  llegadas(s); foto(s); return s;
}

/* ---------------- Desarrollo ---------------- */
export const presupuesto = (p, b) => (p.presupuestoAvanzado / 100) * (1 - p.umbralGeneral / 100) * ATRIBUTOS.reduce((a, k) => a + b.potencial[k], 0);
/** Cuánto puede subir todavía un atributo, por el potencial y por el presupuesto avanzado que queda. */
export function margen(p, b, k) {
  const u = (b.potencial[k] * p.umbralGeneral) / 100, libre = Math.max(0, u - b.actual[k]), alto = b.potencial[k] - Math.max(u, b.actual[k]);
  return Math.max(0, libre) + Math.max(0, Math.min(alto, presupuesto(p, b) - b.avanzadoUsado));
}
/** Cuántos puntos caben todavía en total. */
export function cabe(p, b) {
  const libre = ATRIBUTOS.reduce((a, k) => a + Math.max(0, (b.potencial[k] * p.umbralGeneral) / 100 - b.actual[k]), 0);
  return libre + Math.max(0, presupuesto(p, b) - b.avanzadoUsado);
}
/** Suma puntos sin pasar del potencial; sobre el umbral gasta presupuesto común. Devuelve lo ganado. */
export function desarrollar(p, b, k, pts) {
  const g = Math.min(Math.max(0, pts), margen(p, b, k)); if (!(g > 0)) return 0;
  const u = (b.potencial[k] * p.umbralGeneral) / 100, antes = Math.max(0, b.actual[k] - u);
  b.actual[k] = Math.min(b.potencial[k], b.actual[k] + g); b.avanzadoUsado += Math.max(0, b.actual[k] - u) - antes;
  return g;
}

/* ---------------- Reproducción ---------------- */
const ocupadas = (s, modo) => s.cruces.filter((c) => c.estado === 'gestacion' && c.modo === modo).length;
/** Por qué una fuente no puede criar ahora, o null. */
export function noPuedeCriar(s, x) {
  if (!x) return 'Falta elegir una fuente.';
  if (x.id[0] === 'M') return x.estado === 'disponible' ? null : `La muestra ${x.id} está ${x.estado}.`;
  const e = estado(s, x);
  if (e === 'juvenil') return `${x.nombre} es juvenil y madura el día ${x.madura}.`;
  if (e === 'campamento') return `${x.nombre} está en campamento hasta el día ${campamentoDe(s, x).fin}.`;
  const pr = procesoDe(s, x.id); if (pr) return `${x.nombre} ya está en una gestación hasta el día ${pr.fin}.`;
  if (e === 'bloqueada') return `${x.nombre} está bloqueada por cría hasta el día ${x.bloqueoHasta}.`;
  if (s.dia < x.descansoHasta) return `${x.nombre} descansa de criar hasta el día ${x.descansoHasta}.`;
  return null;
}
export function motivoCruce(s, a, b) {
  const p = s.config.p;
  const m = noPuedeCriar(s, a) || noPuedeCriar(s, b); if (m) return m;
  if (a.id === b.id) return 'Elige dos fuentes distintas.';
  if (a.id[0] === 'M' && b.id[0] === 'M' && !p.dosMuestras) return 'El cruce de dos muestras no está aprobado (opción experimental apagada).';
  if (ocupadas(s, 'asistida') >= p.asistidaPlazas) return 'No hay plazas de crianza asistida libres.';
  if (G.compatibilidad(s.config, a, b) <= 0) return 'Estas especies no son compatibles.';
  return null;
}
export const probabilidadCria = (s, a, b, asistida = true) => G.compatibilidad(s.config, a, b, asistida) * G.viabilidad(s.config.p, Math.min(a.estabilidad, b.estabilidad));
function iniciarCruce(s, modo, a, b, alter) {
  const p = s.config.p, id = 'C' + (s.cruces.length + 1), as = modo === 'asistida', dur = as ? p.asistidaDuracion : p.naturalDuracion, rng = rngDe(s, id + '|bloqueo');
  const vivas = [a, b].filter((x) => x.id[0] === 'B'), bloq = as ? vivas : [vivas[rng() < 0.5 ? 0 : 1]], hasta = s.dia + (as ? p.asistidaBloqueo : p.naturalBloqueo);
  const c = { id, modo, fuentes: [a.id, b.id], inicio: s.dia, fin: s.dia + dur, bloqueadas: bloq.map((x) => x.id), liberacion: hasta, F: parentescoEn(s, a, b), compatibilidad: G.compatibilidad(s.config, a, b, as), viabilidad: G.viabilidad(p, Math.min(a.estabilidad, b.estabilidad)), alter: alter || null, estado: 'gestacion', riesgo: null, resultado: null, cria: null, sorteos: {} };
  for (const x of bloq) x.bloqueoHasta = hasta;
  for (const x of [a, b]) if (x.id[0] === 'M') x.estado = p.consumoMuestra === 'intento' ? 'consumida' : 'reservada';
  s.cruces.push(c); evento(s, 'cruce', { cruce: id, modo, fuentes: c.fuentes }); return c;
}
function resolverCruce(s, c) {
  const p = s.config.p, [a, b] = c.fuentes.map((id) => fuente(s, id)), rng = rngDe(s, c.id + '|resultado');
  const rExito = rng(), rRiesgo = rng() * 100, rCaso = rng() * 100, prob = c.compatibilidad * c.viabilidad;
  if (c.riesgo == null) {
    const hay = rRiesgo < (c.modo === 'asistida' ? p.riesgoAsistida : p.riesgoNatural);
    c.riesgo = !hay ? 'no' : rCaso < p.riesgoPerdida ? 'perdida' : rCaso < p.riesgoPerdida + p.riesgoRetardo ? 'retraso' : rCaso < p.riesgoPerdida + p.riesgoRetardo + p.riesgoDanio ? 'danio' : 'sin-consecuencia';
    c.sorteos = { exito: rExito, probabilidad: prob, riesgo: rRiesgo, caso: rCaso };
    if (c.riesgo === 'retraso' && rExito < prob && p.riesgoDias > 0) { c.fin += p.riesgoDias; evento(s, 'retraso', { cruce: c.id, dias: p.riesgoDias }); return; }
  }
  const ok = rExito < prob && c.riesgo !== 'perdida';
  c.estado = 'terminado'; c.resultado = ok ? 'nacimiento' : rExito >= prob ? 'inviable' : 'perdida'; c.finReal = s.dia;
  for (const x of [a, b]) {
    if (x.id[0] === 'B') x.descansoHasta = s.dia + p.cooldown;
    else if (x.estado === 'reservada') x.estado = ok ? 'consumida' : 'disponible';
  }
  if (!ok) { evento(s, 'fallo', { cruce: c.id, causa: c.resultado }); return; }
  const danio = c.riesgo === 'danio' ? G.sortearDanio(rngDe(s, c.id + '|danio'), 1, p.danioMin, p.danioMax) : null;
  const r = G.concebir(s.config, a, b, c.F, { rng: (k) => rngDe(s, c.id + '|' + k), alter: c.alter, danioRiesgo: danio });
  // vigor de cría (hipótesis): la descendencia recorta parte de la distancia entre sus progenitores y el tope
  if (p.mejoraCria > 0) { const pm = (nivelPotencial(a) + nivelPotencial(b)) / 2, sube = Math.max(0, (p.topeAdquisicion - pm) * p.mejoraCria) / 100, m = G.mejorarGenoma(s.config, r.genoma, r.asc, nivelPotencial(r) + sube, r.extra); if (sube > 0) { r.genoma = m.genoma; r.extra = m.extra; r.potencial = G.limitar(s.config, G.potencialDe(m.genoma), r.asc, m.extra).potencial; } }
  const { genoma, asc, extra, estabilidad, potencial, ...reg } = r;
  const cria = nuevaBestia(s, { genoma, asc, extra, estabilidad, potencial, padres: [a.id, b.id], F: c.F, gen: Math.max(a.gen, b.gen) + 1, origen: 'nacida', modo: c.modo, nacio: s.dia, madura: s.dia + maduracionDe(s.config, asc), registro: { ...reg, danioRiesgo: danio } }, p.actualCria);
  c.cria = cria.id; evento(s, 'nacimiento', { cruce: c.id, bestia: cria.id, modo: c.modo });
}
/** Pronóstico de un cruce: rangos probables con el modelo actual. No gasta sorteos ni cambia el estado. */
export function pronostico(s, a, b, alter = null, n = 400) {
  const F = parentescoEn(s, a, b), v = Object.fromEntries(ATRIBUTOS.map((k) => [k, []])), est = []; let supera = 0;
  for (let i = 0; i < n; i++) {
    const r = G.concebir(s.config, a, b, F, { rng: (k) => G.azar(990001 + i, 'pron|' + k), alter });
    for (const k of ATRIBUTOS) v[k].push(r.potencial[k]); est.push(r.estabilidad);
    if (ATRIBUTOS.some((k) => r.potencial[k] > Math.max(a.potencial[k], b.potencial[k]) + 0.5)) supera++;
  }
  const q = (xs) => { xs.sort((x, y) => x - y); return { p10: xs[Math.floor(n * 0.1)], media: G.media(xs), p90: xs[Math.floor(n * 0.9)] }; };
  return { F, compatibilidad: G.compatibilidad(s.config, a, b), viabilidad: G.viabilidad(s.config.p, Math.min(a.estabilidad, b.estabilidad)), exito: probabilidadCria(s, a, b), danioParentesco: clamp(s.config.p.consanguinidad * F, 0, 1), atr: Object.fromEntries(ATRIBUTOS.map((k) => [k, q(v[k])])), estabilidad: q(est), supera: supera / n, asc: G.mezclarAsc(a.asc, b.asc) };
}

/* ---------------- Carrera ---------------- */
export function elegirFormacion(s, perfil, politica = s.config.p.politicaFormacion, n = s.config.p.formacion) {
  const d = disponibles(s), por = (f) => [...d].sort((a, b) => f(b) - f(a) || a.n - b.n), mej = por((b) => puntos(s, b, perfil)), avance = (b) => nivel(b) / nivelPotencial(b);
  // promesas: las de mejor potencial visible que aún no terminan el desarrollo general
  const verde = (b) => (avance(b) < s.config.p.umbralGeneral / 100 - 0.02 ? 1000 : 0) + ponderar(estimado(b), pesosDe(s, s.config.p.objetivo)) + s.config.p.constancia * avance(b);
  if (politica === 'fijas') { const ult = s.carreras.at(-1)?.formacion || [], m = d.filter((b) => ult.includes(b.id)).slice(0, n); return [...m, ...mej.filter((b) => !m.includes(b)).slice(0, n - m.length)]; }
  if (politica === 'rotar') return por((b) => vidaRestante(b) / b.vida).slice(0, n);
  if (politica === 'desarrollo') return por(verde).slice(0, n);
  if (politica === 'mixta') { const m = mej.slice(0, Math.ceil(n / 2)); return [...m, ...por(verde).filter((b) => !m.includes(b)).slice(0, n - m.length)]; }
  return mej.slice(0, n);
}
function retirar(s, b, causa) {
  const p = s.config.p; b.retiro = s.dia; evento(s, 'retiro', { bestia: b.id, causa });
  if (p.premioRetiro > 0 && b.carga >= (b.vida * p.premioVida) / 100 - 1e-9) s.premios.push({ de: b.id, puntos: p.premioRetiro, dia: s.dia });
}
/** Entrena a una bestia con un premio de retiro; lo que no le quepa queda para otra. Orden: primero su desarrollo general, luego la carrera en que más promete. */
function darPremio(s, id) {
  const p = s.config.p, b = bestia(s, id), pr = s.premios[0]; if (!pr) throw new Error('No hay puntos de retiro por entregar.');
  if (!b || b.retiro != null) throw new Error('Una bestia retirada ya no entrena.'); if (cabe(p, b) < 0.05) throw new Error(`${b.nombre} ya llegó a su máximo. Elige otra.`);
  const g = repartirEn(s, [b], pr.puntos); pr.puntos -= g; if (pr.puntos < 0.05) s.premios.shift(); evento(s, 'premio', { bestia: id, de: pr.de, puntos: g }); return g;
}
/** A quién convienen más los puntos de retiro: la de más potencial visible entre las que todavía pueden crecer. */
export const candidataPremio = (s) => s.bestias.filter((b) => b.retiro == null && cabe(s.config.p, b) >= Math.min(8, s.premios[0]?.puntos ?? 8)).sort((a, b) => G.media(Object.values(estimado(b))) - G.media(Object.values(estimado(a))) || a.n - b.n)[0] || null;
/** Categoría más alta cuya nota alcanza (0 = ninguna). */
export const categoriaQueSupera = (s, nota) => s.config.categorias.filter((x) => nota >= x).length;
function correr(s, { programa, duracion, competicion, formacion, ejecucion = 100, categoria = s.config.p.categoria, racelab = null }) {
  const p = s.config.p, P = s.config.programas[programa];
  if (!P) throw new Error('Programa desconocido.');
  if (!(duracion > 0 && duracion <= 600) || !(ejecucion >= 0)) throw new Error('Duración o ejecución inválida.');
  if (!Number.isInteger(categoria) || !(categoria >= 0 && categoria <= 6)) throw new Error('La categoría va de 1 a 6 (0 = automática).');
  const ids = [...new Set(formacion)], eq = ids.map((id) => bestia(s, id));
  if (eq.length < 4 || eq.length > 6) throw new Error('La formación lleva de 4 a 6 bestias.');
  for (const b of eq) if (!b || estado(s, b) !== 'disponible') throw new Error(`${b ? b.nombre : 'Una bestia'} no está disponible.`);
  const ej = Math.min(1, ejecucion / 100), dosis = duracion / p.duracionEstandar, carga = P.intensidad * dosis * (competicion ? 1 : p.cargaLibre / 100);
  const nota = G.media(eq.map((b) => puntos(s, b, programa))) * (0.7 + 0.3 * ej); if (categoria === 0) categoria = Math.max(1, categoriaQueSupera(s, nota));
  const exige = s.config.categorias[categoria - 1], gana = competicion ? nota >= exige : null;
  const ganancia = {};
  for (const b of eq) {
    let g = 0; for (const k of ATRIBUTOS) g += desarrollar(p, b, k, p.gananciaSesion * (P.peso[k] ?? p.gananciaOtros) * dosis * ej * (b.potencial[k] / 50));
    ganancia[b.id] = g; if (competicion) { b.experiencia += dosis * ej; if (gana) b.victorias++; }
    b.carga = Math.min(b.vida, b.carga + carga); b.baseDesde = s.dia;
    if (b.carga >= b.vida - 1e-9) { retirar(s, b, 'carga'); }
  }
  if (gana && !s.legendarias && p.legendariasNota > 0 && exige >= p.legendariasNota) { s.legendarias = true; evento(s, 'desbloqueo', { categoria, nota: exige }); }
  s.recursos += p.recursosSesion * dosis * ej; const reparto = repartir(s, eq, P);
  const r = { id: 'R' + (s.carreras.length + 1), dia: s.dia, programa, duracion, competicion: !!competicion, categoria: competicion ? categoria : null, formacion: ids, ejecucion, nota, exige: competicion ? exige : null, gana, carga, ganancia, reparto, ...(racelab ? { racelab } : {}) };
  s.carreras.push(r); evento(s, 'carrera', { carrera: r.id, programa, competicion: r.competicion, gana }); return r;
}

/* ---------------- Reloj ---------------- */
const PATRON = { 0: [], 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 2, 4, 6], 5: [0, 1, 3, 4, 6], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
const inactivas = (p) => p.semanasInactivas.split(',').map((x) => parseInt(x, 10)).filter(Number.isInteger);
/** Sesión que toca en un día según el horario automático, o null. */
export function sesionDelDia(cfg, dia) {
  const p = cfg.p, sem = Math.floor(dia / 7), antes = Math.floor(sem * p.sesionesSemana + 1e-9), ns = Math.floor((sem + 1) * p.sesionesSemana + 1e-9) - antes, i = PATRON[ns].indexOf(dia % 7);
  if (i < 0 || inactivas(p).includes(sem + 1)) return null;
  const progs = Object.keys(cfg.programas), larga = p.largaCada > 0 && (sem + 1) % p.largaCada === 0 && i === ns - 1;
  return { programa: p.programaAuto === 'mixto' ? progs[(antes + i) % progs.length] : p.programaAuto, duracion: larga ? p.duracionLarga : p.duracionEstandar, competicion: i < p.competicionesSemana };
}
/** Días que hay que avanzar para que se corra la próxima sesión del calendario; null si no hay ninguna en 90 días. */
export function diasHastaCarrera(s) { if (s.dia === 0 && !s.arranque && !s.carreras.length && sesionDelDia(s.config, 0)) return 1; for (let d = 1; d <= 90; d++) if (sesionDelDia(s.config, s.dia + d)) return d; return null; }
function autoCarrera(s) {
  const x = sesionDelDia(s.config, s.dia); if (!x) return;
  const f = elegirFormacion(s, x.programa); // si faltan bestias para el tamaño pedido se corre con las que haya, mínimo 4
  if (f.length < 4) { s.omitidas++; evento(s, 'omitida', { disponibles: f.length }); return; }
  correr(s, { ...x, formacion: f.map((b) => b.id), ejecucion: s.config.p.ejecucion });
}
/** Perfil de carrera en el que una bestia promete más, según lo que ve el jugador. */
export const vocacion = (s, b) => Object.keys(s.config.perfiles).map((k) => [k, ponderar(estimado(b), pesosDe(s, k))]).sort((x, y) => y[1] - x[1])[0][0];
/** Reparte x puntos por igual entre varias bestias: primero el desarrollo general (antes lo del programa) y después cada una en su mejor carrera. Devuelve lo usado. */
function repartirEn(s, van, x, peso = null, dio = {}) {
  const p = s.config.p, general = (b, k) => Math.max(0, (b.potencial[k] * p.umbralGeneral) / 100 - b.actual[k]); let queda = x;
  const dosis = (casos, tope) => { for (let v = 0; v < 20 && queda > 1e-9; v++) { const d = casos.filter(([b, k]) => tope(b, k) > 1e-9), t = d.reduce((a, c) => a + c[2], 0), hay = queda; if (!d.length) return; for (const [b, k, w] of d) { const g = desarrollar(p, b, k, Math.min((hay * w) / t, tope(b, k), queda)); queda = Math.max(0, queda - g); if (g > 0) dio[b.id] = (dio[b.id] || 0) + g; } } };
  if (peso) dosis(van.flatMap((b) => Object.keys(peso).map((k) => [b, k, peso[k]])), general);
  dosis(van.flatMap((b) => ATRIBUTOS.map((k) => [b, k, 1])), general);
  dosis(van.flatMap((b) => Object.entries(s.config.perfiles[vocacion(s, b)].peso).map(([k, w]) => [b, k, w])), (b, k) => margen(p, b, k));
  return x - queda;
}
/** Reparte solos los puntos de entrenamiento al terminar una carrera. Devuelve lo que recibió cada bestia. */
function repartir(s, eq, P) {
  const p = s.config.p, dio = {}; if (p.politicaRecursos === 'ninguno') return dio;
  const dar = (b, k, x) => { const g = desarrollar(p, b, k, Math.min(x, s.recursos)); s.recursos = Math.max(0, s.recursos - g); if (g > 0) dio[b.id] = (dio[b.id] || 0) + g; };
  const vivas = s.bestias.filter((b) => ['disponible', 'bloqueada'].includes(estado(s, b))), avance = (b) => nivel(b) / nivelPotencial(b);
  if (p.politicaRecursos === 'formacion') s.recursos = Math.max(0, s.recursos - repartirEn(s, eq.filter((b) => b.retiro == null), s.recursos, P.peso, dio));
  const peso = pesosDe(s, p.objetivo), futuro = (b) => ponderar(estimado(b), peso) * (0.5 + 0.5 * vidaRestante(b) / b.vida);
  const orden = p.politicaRecursos === 'mejor' ? vivas.sort((a, b) => futuro(b) - futuro(a) || a.n - b.n) : vivas.sort((a, b) => avance(a) - avance(b) || a.n - b.n);
  for (const b of orden) for (const k of [...ATRIBUTOS].sort((x, y) => (peso[y] || 0) - (peso[x] || 0))) { if (s.recursos <= 1e-9) return dio; dar(b, k, s.recursos); }
  return dio;
}
function catalogoAbierto(s, tipo) {
  const p = s.config.p;
  return Object.values(s.config.especies).filter((e) => e.rareza === 'comun' || e.rareza === 'poco' || (e.rareza === 'rara' && p.mercadoRaras) || (e.rareza === 'excepcional' && (s.legendarias || (p.mercadoExcepcionales && (tipo === 'muestra' || p.infraCrianza)))));
}
/** Motivo por el que no se puede adquirir (tipo 'ejemplar' o 'muestra'), o null. */
export function motivoAdquirir(s, especie, tipo) {
  const e = s.config.especies[especie], p = s.config.p; if (!e) return 'Especie desconocida.';
  if (tipo === 'muestra' && !p.infraInvestigacion) return 'Falta la infraestructura de investigación genética.';
  if (e.rareza === 'rara' && !p.mercadoRaras) return 'El mercado de raras está cerrado.';
  if (e.rareza === 'excepcional' && !s.legendarias) { if (!p.mercadoExcepcionales) return `Las legendarias se desbloquean al superar una carrera de nota ${p.legendariasNota}.`; if (tipo === 'ejemplar' && !p.infraCrianza) return 'Falta la infraestructura de crianza avanzada.'; }
  if (tipo === 'muestra' && s.muestras.filter((m) => m.estado !== 'consumida').length >= p.capacidadMuestras) return 'No queda espacio para muestras.';
  return null;
}
/** Cómo valora cada política de compra a una especie; sin entrada = al azar. */
const VALOR_COMPRA = { objetivo: (s, e) => ponderar(Object.fromEntries(ATRIBUTOS.map((k) => [k, G.media(e.rangos[k])])), pesosDe(s, s.config.p.objetivo)), longeva: (s, e) => e.vida, estable: (s, e) => e.estabilidad };
/** Regalo y compras programadas. No dependen de la rutina automática: también llegan al avanzar día a día. */
function llegadas(s) {
  const p = s.config.p, sem = semanaDe(s.dia);
  const una = (via) => { const cat = catalogoAbierto(s, 'ejemplar'), tengo = new Set(s.bestias.flatMap((b) => Object.keys(b.asc))), sin = cat.filter((e) => !tengo.has(e.id)), leg = sin.filter((e) => e.rareza === 'excepcional' && s.legendarias), nuevas = leg.length ? leg : sin, ops = nuevas.length ? nuevas : cat, val = VALOR_COMPRA[p.politicaCompra], tope = val && Math.max(...ops.map((e) => val(s, e))); adquirir(s, rngDe(s, `compra|${sem}|${via}`).elige(val ? ops.filter((e) => val(s, e) === tope) : ops).id, via); };
  // si el regalo se programa para una semana que ya empezó, llega al día siguiente
  if (p.regaloSemana > 0 && sem >= p.regaloSemana && s.regaloDado !== p.regaloSemana) { s.regaloDado = p.regaloSemana; una('regalo'); }
  if (s.dia % 7 === 0 && p.compraCada > 0 && sem % p.compraCada === 0) una('compra');
}
/** Próximas llegadas programadas, por fecha: [{dia, via}]. */
export function proximasLlegadas(s) {
  const p = s.config.p, r = [];
  if (p.regaloSemana > 0 && s.regaloDado !== p.regaloSemana) r.push({ via: 'regalo', dia: Math.max(s.dia + 1, (p.regaloSemana - 1) * 7) });
  if (p.compraCada > 0) { let w = semanaDe(s.dia) + 1; while (w % p.compraCada) w++; r.push({ via: 'compra', dia: (w - 1) * 7 }); }
  return r.sort((a, b) => a.dia - b.dia);
}
function verificarNatural(s) {
  const p = s.config.p; if (!p.naturalActiva || ocupadas(s, 'natural') >= p.naturalPlazas) return;
  const xs = s.bestias.filter((b) => s.dia - b.baseDesde >= p.naturalPermanencia && s.dia - b.madura >= p.naturalPermanencia && !noPuedeCriar(s, b));
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) {
    if (ocupadas(s, 'natural') >= p.naturalPlazas) return;
    const a = xs[i], b = xs[j], c = G.compatibilidad(s.config, a, b, false);
    if (c * 100 < p.naturalCompatMin || rngDe(s, `natural|${s.dia}|${a.id}|${b.id}`)() * 100 >= p.naturalProb * c || noPuedeCriar(s, a) || noPuedeCriar(s, b)) continue;
    iniciarCruce(s, 'natural', a, b);
  }
}
/** Pareja que elegiría la política, usando solo lo que el jugador ve. */
export function elegirPareja(s, politica = s.config.p.politicaCria, cuidarFormacion = true) {
  const p = s.config.p, xs = s.bestias.filter((b) => !noPuedeCriar(s, b)); if (politica === 'ninguna' || xs.length < 2) return null;
  const peso = pesosDe(s, p.objetivo), mapa = mapaDe(s), memo = new Map(), val = new Map(xs.map((b) => [b.id, ponderar(estimado(b), peso)])), rng = rngDe(s, 'pareja|' + s.dia); let mejor = null;
  // no dejar la próxima sesión sin formación por culpa del bloqueo
  const cercana = cuidarFormacion && Array.from({ length: Math.max(0, p.asistidaBloqueo - 1) }, (_, i) => sesionDelDia(s.config, s.dia + 1 + i)).some(Boolean), libres = disponibles(s).length;
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) {
    const a = xs[i], b = xs[j], ex = probabilidadCria(s, a, b); if (ex <= 0) continue;
    if (cercana && libres - [a, b].filter((x) => estado(s, x) === 'disponible').length < 4) continue;
    const F = ['mejores', 'azar'].includes(politica) ? 0 : G.parentesco(mapa, a, b, memo), v = (val.get(a.id) + val.get(b.id)) / 2;
    const n = politica === 'azar' ? rng() : politica === 'consanguinea' ? F * 100 + v / 100 : politica === 'diversidad' ? new Set([...Object.keys(a.asc), ...Object.keys(b.asc)]).size * 10 * ex + v / 100 : v * (0.5 + 0.5 * ex) - (politica === 'cuidada' ? 60 * F : 0);
    if (!mejor || n > mejor.n) mejor = { a, b, n };
  }
  return mejor;
}
function autoAsistida(s) {
  const p = s.config.p; if (p.politicaCria === 'ninguna' || s.dia - s.ultimoIntento < p.asistidaCada) return;
  while (ocupadas(s, 'asistida') < p.asistidaPlazas) {
    const m = elegirPareja(s); if (!m) return;
    let alter = null;
    if (p.alterAuto && p.infraAlteracion) { const w = pesosDe(s, p.objetivo), t = G.techos(s.config, G.mezclarAsc(m.a.asc, m.b.asc)); const ea = estimado(m.a), eb = estimado(m.b); alter = { mejora: p.alterMax, atributo: [...ATRIBUTOS].sort((x, y) => (w[y] || 0) * Math.min(0.15 * (ea[y] + eb[y]) / 2, Math.max(0, t[y] - (ea[y] + eb[y]) / 2)) - (w[x] || 0) * Math.min(0.15 * (ea[x] + eb[x]) / 2, Math.max(0, t[x] - (ea[x] + eb[x]) / 2)))[0] }; }
    iniciarCruce(s, 'asistida', m.a, m.b, alter); s.ultimoIntento = s.dia;
  }
}
export const campPlazasLibres = (s) => s.config.p.campPlazas - s.campamentos.filter((c) => !c.hecho).length;
/** Por qué una bestia no puede ir hoy a campamento, o null. */
export function noPuedeCampamento(s, b) {
  if (!b) return 'Falta elegir una bestia.';
  const e = estado(s, b); if (e !== 'disponible' && !(e === 'juvenil' && s.config.p.campJuvenil)) return `${b.nombre} ${noDisponible(s, b)}.`;
  return campPlazasLibres(s) > 0 ? null : 'No hay plazas de campamento libres.';
}
function enviarCampamento(s, id, foco, dias) {
  const b = bestia(s, id), m = noPuedeCampamento(s, b); if (m) throw new Error(m);
  if (!Number.isInteger(dias) || dias < 7 || dias > 21) throw new Error('El campamento dura de 7 a 21 días.');
  if (foco !== 'general' && !ATRIBUTOS.includes(foco)) throw new Error('Foco desconocido.');
  s.campamentos.push({ id: 'K' + (s.campamentos.length + 1), bestia: id, inicio: s.dia, fin: s.dia + dias, foco, juvenil: estado(s, b) === 'juvenil', hecho: false, ganancia: 0 }); evento(s, 'campamento', { bestia: id, foco, dias });
}
/** Vida deportiva que recuperaría en un campamento: solo la ya gastada y hasta un tope en toda su carrera. */
export function campamentoRecupera(s, b, dias) { const p = s.config.p; return Math.max(0, Math.min((b.vida * p.campVida * dias) / 700, (b.vida * p.campVidaTope) / 100 - b.recuperado, b.carga)); }
/** Candidata a campamento: juveniles primero (no pueden hacer otra cosa) y luego, si sobran de la formación, las mejores con vida gastada o las menos desarrolladas, según la política. */
export function candidataCampamento(s) {
  const p = s.config.p; if (campPlazasLibres(s) <= 0) return null;
  const verdes = s.bestias.filter((b) => !noPuedeCampamento(s, b) && !procesoDe(s, b.id) && nivel(b) / nivelPotencial(b) < p.umbralGeneral / 100 - 0.02), visto = (b) => G.media(Object.values(estimado(b))), por = (xs) => xs.sort((a, b) => visto(b) - visto(a) || a.n - b.n)[0];
  const pol = p.politicaCampamento, juv = pol === 'veteranas' ? null : por(verdes.filter((b) => estado(s, b) === 'juvenil')); if (juv) return juv;
  if (pol === 'juveniles' || disponibles(s).length <= p.formacion) return null;
  if (pol === 'desarrollo') return por(verdes) || null;
  // gastadas: han usado al menos el 40 % de su vida y el campamento completo les devuelve algo que merece la pena
  return por(s.bestias.filter((b) => !noPuedeCampamento(s, b) && b.carga >= 0.4 * b.vida && campamentoRecupera(s, b, p.campDias) >= 0.05 * b.vida)) || null;
}
function autoCampamento(s) { if (!s.config.p.campAuto) return; for (let b; (b = candidataCampamento(s));) enviarCampamento(s, b.id, 'general', s.config.p.campDias); }
/** Puntos que da un campamento. Igual que correr, rinde más cuanto mayor es el potencial. */
export const campamentoRinde = (s, b, dias, juvenil = estado(s, b) === 'juvenil') => ((s.config.p.campGanancia * dias * nivelPotencial(b)) / 50) * (juvenil ? 1 + s.config.p.campBonoJuvenil / 100 : 1);
/** Puntos que ganaría la misma bestia corriendo todas las sesiones en esos días (media de los programas, competiciones de duración estándar, formación completa). Para comparar con el campamento. */
export function carreraRinde(s, b, dias) {
  const p = s.config.p, ses = (p.sesionesSemana * dias) / 7, porCorrer = G.media(Object.values(s.config.programas).map((P) => ATRIBUTOS.reduce((a, k) => a + ((P.peso[k] ?? p.gananciaOtros) * b.potencial[k]) / 50, 0))) * p.gananciaSesion;
  return ses * (porCorrer + (p.politicaRecursos === 'formacion' ? p.recursosSesion / p.formacion : 0));
}
function volverCampamento(s, c) {
  const p = s.config.p, b = bestia(s, c.bestia), tot = campamentoRinde(s, b, c.fin - c.inicio, c.juvenil), v = campamentoRecupera(s, b, c.fin - c.inicio); c.hecho = true; c.vida = v; b.carga -= v; b.recuperado += v;
  c.ganancia = c.foco === 'general' ? ATRIBUTOS.reduce((a, k) => a + desarrollar(p, b, k, tot / ATRIBUTOS.length), 0) : desarrollar(p, b, c.foco, tot);
  b.baseDesde = s.dia; evento(s, 'regreso', { bestia: b.id, ganancia: c.ganancia, vida: v });
}
/** Un día. Orden fijo (especificación §4): vencimientos, liberaciones, adquisiciones, carrera, natural, asistida, foto. */
function pasarDia(s, auto) {
  const antes = new Map(s.bestias.map((b) => [b.id, estado(s, b)]));
  for (const b of s.bestias) if (antes.get(b.id) === 'bloqueada') s.bloqueados++;
  s.usoPlazas.asistida += ocupadas(s, 'asistida'); s.usoPlazas.natural += ocupadas(s, 'natural'); s.usoPlazas.campamento += s.campamentos.filter((c) => !c.hecho).length;
  s.dia++;
  for (const c of s.cruces.filter((x) => x.estado === 'gestacion' && x.fin <= s.dia)) resolverCruce(s, c);
  for (const b of s.bestias) if (antes.has(b.id) && b.madura === s.dia && b.retiro == null) evento(s, 'madurez', { bestia: b.id });
  for (const c of s.campamentos) if (!c.hecho && c.fin <= s.dia) volverCampamento(s, c);
  for (const b of s.bestias) if (antes.get(b.id) === 'bloqueada' && s.dia >= b.bloqueoHasta) evento(s, 'liberacion', { bestia: b.id });
  llegadas(s);
  if (auto) rutina(s);
  else verificarNatural(s);
  if (s.dia % 7 === 0) foto(s);
}
function autoPremios(s) { if (s.config.p.premioAuto) while (s.premios.length) { const b = candidataPremio(s); if (!b) return; darPremio(s, b.id); } }
function rutina(s) { autoPremios(s); autoCarrera(s); verificarNatural(s); autoAsistida(s); autoCampamento(s); }

/* ---------------- Foto semanal ---------------- */
export const TRAMOS = ['<50', '50–60', '60–70', '70–80', '80–90', '90–100', 'fuera'];
export const tramoDe = (x) => (x > 100 || x < 0 ? 6 : x < 50 ? 0 : Math.min(5, Math.floor(x / 10) - 4));
const mediaAtr = (xs, campo) => Object.fromEntries(ATRIBUTOS.map((k) => [k, G.media(xs.map((b) => b[campo][k]))]));
export function resumen(s) {
  const B = s.bestias, vivas = B.filter((b) => b.retiro == null), est = Object.fromEntries(Object.keys(ESTADOS).map((k) => [k, 0])), hist = TRAMOS.map(() => 0);
  for (const b of B) { est[estado(s, b)]++; } for (const b of vivas) hist[tramoDe(nivel(b))]++;
  const d = disponibles(s), n = s.config.p.formacion, top = {}, plantel = {}, supera = {}, maduras = vivas.filter((b) => ['disponible', 'bloqueada'].includes(estado(s, b))), prof = {}, cat = {}, res = {};
  for (const k of Object.keys(s.config.perfiles)) {
    const o = d.map((b) => puntos(s, b, k)).sort((a, b) => b - a); top[k] = o.length >= 4 ? G.media(o.slice(0, n)) : null;
    // plantel: igual, pero cuenta también a las bloqueadas unos días por cría (compara sin castigar el día de la foto)
    plantel[k] = maduras.length >= 4 ? G.media(maduras.map((b) => puntos(s, b, k)).sort((a, b) => b - a).slice(0, n)) : null;
    supera[k] = plantel[k] == null ? null : categoriaQueSupera(s, plantel[k]);
    const c = o.length >= 4 ? s.config.categorias.filter((x) => top[k] >= x).length : 0; cat[k] = c;
    prof[k] = o.length > n ? G.media(o.slice(n, 2 * n)) : null; res[k] = o.length > n ? o.slice(n).filter((x) => x >= 0.9 * o[n - 1]).length : 0;
  }
  const ter = s.cruces.filter((c) => c.estado === 'terminado'), nac = ter.filter((c) => c.resultado === 'nacimiento'), puras = B.filter((b) => G.esPuro(b.asc));
  const capD = Math.max(1, s.dia);
  return {
    dia: s.dia, semana: Math.round(s.dia / 7), total: B.length, vivas: vivas.length, nacidas: B.filter((b) => b.origen === 'nacida').length, adquiridas: B.filter((b) => b.origen === 'adquirida').length, estados: est,
    gestaciones: s.cruces.filter((c) => c.estado === 'gestacion').length, puras: puras.length, hibridas: B.length - puras.length, especies: new Set(B.flatMap((b) => Object.keys(b.asc))).size, familias: new Set(B.flatMap((b) => Object.keys(b.asc).map((e) => s.config.especies[e].familia))).size,
    nivel: G.media(vivas.map(nivel)), mejorNivel: Math.max(0, ...vivas.map(nivel)), madurez: madurez(s), sobre70: vivas.filter((b) => nivel(b) >= 70).length, legendarias: s.legendarias ? 1 : 0, potencial: G.media(vivas.map(nivelPotencial)), mejorPotencial: B.length ? Math.max(...B.map(nivelPotencial)) : 0, actualAtr: mediaAtr(vivas, 'actual'), potencialAtr: mediaAtr(vivas, 'potencial'), hist,
    top, plantel, supera, categoria: cat, banca: prof, reservas: res, vidaTop: d.length ? G.media([...d].sort((a, b) => puntos(s, b, s.config.p.objetivo) - puntos(s, a, s.config.p.objetivo)).slice(0, n).map((b) => vidaRestante(b) / b.vida)) : null,
    futuro: G.media(vivas.map((b) => ponderar(b.potencial, pesosDe(s, s.config.p.objetivo))).sort((a, b) => b - a).slice(0, n)),
    F: G.media(vivas.map((b) => b.F)), estabilidad: G.media(vivas.map((b) => b.estabilidad)), generacion: Math.max(0, ...B.map((b) => b.gen)),
    asistidas: ter.filter((c) => c.modo === 'asistida').length, asistidasOk: nac.filter((c) => c.modo === 'asistida').length, naturales: ter.filter((c) => c.modo === 'natural').length, naturalesOk: nac.filter((c) => c.modo === 'natural').length,
    sesiones: s.carreras.length, competiciones: s.carreras.filter((c) => c.competicion).length, ganadas: s.carreras.filter((c) => c.gana).length, omitidas: s.omitidas, diasBloqueo: s.bloqueados, recursos: s.recursos, costeNominal: s.costeNominal, exceso: Math.max(0, vivas.length - s.config.p.capacidadCriadero),
    usoAsistida: s.config.p.asistidaPlazas ? s.usoPlazas.asistida / (capD * s.config.p.asistidaPlazas) : 0, usoNatural: s.config.p.naturalPlazas ? s.usoPlazas.natural / (capD * s.config.p.naturalPlazas) : 0, usoCampamento: s.config.p.campPlazas ? s.usoPlazas.campamento / (capD * s.config.p.campPlazas) : 0,
  };
}
const r2 = (x) => Math.round(x * 100) / 100;
export const filaIndividuo = (s, b) => ({ semana: Math.round(s.dia / 7), id: b.id, estado: estado(s, b), nivel: r2(nivel(b)), actual: ATRIBUTOS.map((k) => r2(b.actual[k])), experiencia: r2(b.experiencia), carga: r2(b.carga) });
function foto(s) { s.semanas.push(resumen(s)); if (s.seguimiento) for (const b of s.bestias) s.individuos.push(filaIndividuo(s, b)); }

/* ---------------- Acciones ---------------- */
export const LIMITE_DIAS = 3650;
const ACC = {
  avanzar(s, a) {
    if (!Number.isInteger(a.dias) || a.dias < 1) throw new Error('Los días deben ser un entero positivo.');
    if (s.dia + a.dias > LIMITE_DIAS) throw new Error('El laboratorio llega hasta diez años simulados.');
    // en automático, el día 0 también tiene su sesión (la semana completa va de lunes a domingo)
    if (a.auto && s.dia === 0 && !s.carreras.length && !s.arranque) { s.arranque = true; rutina(s); }
    for (let i = 0; i < a.dias; i++) pasarDia(s, !!a.auto);
  },
  correr: (s, a) => correr(s, a),
  cruzar(s, a) {
    const [x, y] = a.fuentes.map((id) => fuente(s, id)), m = motivoCruce(s, x, y); if (m) throw new Error(m);
    if (a.alter) { if (!s.config.p.infraAlteracion) throw new Error('Falta la infraestructura de alteración dirigida.'); if (!ATRIBUTOS.includes(a.alter.atributo) || !(a.alter.mejora >= 0 && a.alter.mejora <= s.config.p.alterMax)) throw new Error('Alteración inválida.'); }
    return iniciarCruce(s, 'asistida', x, y, a.alter);
  },
  asignar(s, a) { const b = bestia(s, a.bestia); if (!b || b.retiro != null) throw new Error('Una bestia retirada ya no entrena.'); if (!ATRIBUTOS.includes(a.atributo) || !(a.puntos > 0)) throw new Error('Asignación inválida.'); const g = desarrollar(s.config.p, b, a.atributo, Math.min(a.puntos, s.recursos)); s.recursos -= g; evento(s, 'asignacion', { bestia: b.id, atributo: a.atributo, puntos: g }); return g; },
  campamento: (s, a) => enviarCampamento(s, a.bestia, a.foco, a.dias),
  adquirir(s, a) { const m = motivoAdquirir(s, a.especie, 'ejemplar'); if (m) throw new Error(m); return adquirir(s, a.especie, 'laboratorio'); },
  muestra(s, a) {
    const m = motivoAdquirir(s, a.especie, 'muestra'); if (m) throw new Error(m);
    const n = ++s.contador, x = { id: 'M' + n, n, nombre: `Muestra ${n}`, donante: 'D' + n, ...ejemplar(s, a.especie, 'muestra|' + n), estado: 'disponible', dia: s.dia }; s.muestras.push(x); s.costeNominal += K.COSTE_NOMINAL[s.config.especies[a.especie].rareza] / 2; evento(s, 'muestra', { muestra: x.id, especie: a.especie }); return x;
  },
  retirar(s, a) { const b = bestia(s, a.bestia); if (!b || estado(s, b) !== 'disponible') throw new Error('Solo se retira una bestia disponible.'); retirar(s, b, 'voluntario'); },
  premio: (s, a) => darPremio(s, a.bestia),
  administrador(s, a) { s.config = K.conAdministrador(s.config, a.id); evento(s, 'administrador', { id: a.id, nombre: K.ADMINISTRADORES[a.id].nombre }); },
  parametro(s, a) { const c = K.clonar(s.config); if (!Object.hasOwn(K.PARAM, a.clave)) throw new Error('Parámetro desconocido.'); c.p[a.clave] = a.valor; const e = K.validarConfig(c); if (e.length) throw new Error(e[0].mensaje); s.config = c; evento(s, 'parametro', { clave: a.clave, valor: a.valor }); },
};
/** Ejecuta y registra una acción. Si no es válida lanza un error y no cambia nada. */
export function hacer(s, accion) {
  if (!Object.hasOwn(ACC, accion?.tipo)) throw new Error('Acción desconocida.');
  const r = ACC[accion.tipo](s, accion);
  const u = s.acciones[s.acciones.length - 1];
  if (accion.tipo === 'avanzar' && u?.tipo === 'avanzar' && !!u.auto === !!accion.auto) u.dias += accion.dias; else s.acciones.push(K.clonar(accion));
  return r;
}
/** Vuelve a correr un resultado desde su configuración inicial y sus acciones. */
export function reproducir(configInicial, acciones) { const s = crear(configInicial); for (const a of acciones) hacer(s, a); return s; }
/** Corrida automática completa, sin guardar a cada individuo por semana (para muchas semillas). */
export function simular(config, { seguimiento = false } = {}) { const s = crear(config); s.seguimiento = seguimiento; if (!seguimiento) s.individuos = []; hacer(s, { tipo: 'avanzar', dias: config.p.semanas * 7, auto: true }); return s; }
