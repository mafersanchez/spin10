// Chimera · Laboratorio de criadero — herencia, estabilidad y límites (módulo puro). Fórmulas en docs/criadero/README.md.
import { ATRIBUTOS, OPUESTOS, CADENCIAS, TERRENOS_AF, CUBIERTAS, CRESTAS, claveFam } from './catalogo.js';

export const OPUESTOS_N = OPUESTOS.length * 2;
export const PARES = 4; // cada atributo = media de 4 pares de componentes (8 valores en escala 0–100)
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/* Azar con clave: cada sorteo depende de la semilla y de su motivo, no del orden en que ocurre. Así, al cambiar un
   factor en una comparación A/B, los demás sorteos siguen iguales. */
function hash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; }
export function azar(semilla, clave) {
  let a = hash(semilla + '|' + clave);
  const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.normal = () => Math.sqrt(-2 * Math.log(1 - f())) * Math.cos(2 * Math.PI * f());
  f.entre = (x, y) => x + (y - x) * f();
  f.elige = (xs) => xs[Math.floor(f() * xs.length)];
  return f;
}

/* ---------------- Genoma ---------------- */
export function genomaDeEspecie(s, p, rng) {
  const comp = {};
  for (const k of ATRIBUTOS) {
    const [lo, hi] = s.rangos[k], meta = lo + ((hi - lo) * (rng() + rng())) / 2;
    const v = Array.from({ length: PARES * 2 }, () => rng.normal() * p.variedadInterna), m = media(v);
    const w = v.map((x) => clamp(meta + x - m, 0, 100)), dif = meta - media(w);
    comp[k] = Array.from({ length: PARES }, (_, i) => [clamp(w[2 * i] + dif, 0, 100), clamp(w[2 * i + 1] + dif, 0, 100)]);
  }
  const casi = (propio, todos) => (rng() < 0.85 ? propio : rng.elige(todos));
  const cub = () => (rng() < 0.06 ? 'luminosa' : rng.elige(CUBIERTAS.slice(0, 3)));
  return { comp, cadencia: [s.cadencia, casi(s.cadencia, Object.keys(CADENCIAS))], terreno: [s.terreno, casi(s.terreno, TERRENOS_AF)], cubierta: [cub(), cub()], cresta: [rng.elige(CRESTAS), rng.elige(CRESTAS)] };
}
export const RASGOS = { cadencia: Object.keys(CADENCIAS), terreno: TERRENOS_AF, cubierta: CUBIERTAS, cresta: CRESTAS };
/** Rasgo que se ve: gana el que va primero en la lista de dominancia. */
export const visible = (rasgo, par) => (RASGOS[rasgo].indexOf(par[0]) <= RASGOS[rasgo].indexOf(par[1]) ? par[0] : par[1]);
export const potencialDe = (g) => Object.fromEntries(ATRIBUTOS.map((k) => [k, media(g.comp[k].flat())]));

/** Variación al heredar: crece cuando la fuente es menos estable. */
export const dispersion = (p, estab) => p.dispersion * (1 + (100 - estab) / 50);

/** Herencia + mutación. Devuelve el genoma de la cría, su potencial tras cada paso y las mutaciones. */
export function heredar(p, A, B, rng) {
  const comp = {}, tras = {}, mutaciones = [];
  const gameto = (f, k, i) => clamp(f.genoma.comp[k][i][rng() < 0.5 ? 0 : 1] + rng.normal() * dispersion(p, f.estabilidad), 0, 100);
  for (const k of ATRIBUTOS) {
    comp[k] = Array.from({ length: PARES }, (_, i) => [gameto(A, k, i), gameto(B, k, i)]);
    tras[k] = media(comp[k].flat());
    comp[k] = comp[k].map((par) => par.map((v) => {
      const sale = rng() * 100 < p.mutacion, d = rng.normal() * p.mutacionTam; // se sortea siempre: mantiene alineado el resto
      if (!sale) return v;
      const w = clamp(v + d, 0, 100); mutaciones.push({ rasgo: k, cambio: (w - v) / (PARES * 2) }); return w;
    }));
  }
  const g = { comp };
  for (const r of Object.keys(RASGOS)) g[r] = [A, B].map((f) => {
    const v = f.genoma[r][rng() < 0.5 ? 0 : 1], sale = rng() * 100 < p.mutacion, w = rng.elige(RASGOS[r]);
    if (sale && w !== v) { mutaciones.push({ rasgo: r, de: v, a: w }); return w; } return v;
  });
  return { genoma: g, herencia: tras, mutaciones };
}

/** Sube todos los componentes por igual hasta que el potencial medio llegue a la meta. Devuelve {genoma, extra}: extra también sube el techo de su línea. */
export function mejorarGenoma(cfg, g, asc, meta, base = 0) {
  const con = (d) => ({ ...g, comp: Object.fromEntries(ATRIBUTOS.map((k) => [k, g.comp[k].map((par) => par.map((v) => clamp(v + d, 0, 100)))])) });
  const nivel = (d) => media(Object.values(limitar(cfg, potencialDe(con(d)), asc, base + d).potencial));
  let lo = 0, hi = 100; if (nivel(0) >= meta) return { genoma: g, extra: base };
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (nivel(m) < meta) lo = m; else hi = m; }
  return { genoma: con(hi), extra: base + hi };
}

/* ---------------- Límites biológicos ---------------- */
/** Techo de cada atributo según la ascendencia {especie: fracción}. */
export function techos(cfg, asc, extra = 0) {
  const p = cfg.p, out = {};
  for (const k of ATRIBUTOS) {
    let m = 0, mx = 0; for (const [e, w] of Object.entries(asc)) { const hi = cfg.especies[e].rangos[k][1]; m += w * hi; mx = Math.max(mx, hi); }
    out[k] = Math.min(p.techo, m + (p.envolventeHibrida / 100) * (mx - m) + p.margenEspecie + extra);
  }
  return out;
}
/** Aplica techo y compensación entre atributos opuestos. Registra cuánto recortó cada regla. */
export function limitar(cfg, pot, asc, extra = 0) {
  const p = cfg.p, t = techos(cfg, asc, extra), out = {}, recorte = {}, compensa = {};
  for (const k of ATRIBUTOS) { out[k] = clamp(pot[k], 0, t[k]); if (out[k] < pot[k] - 1e-9) recorte[k] = pot[k] - out[k]; }
  const antes = { ...out }, c = p.correlacion / 100;
  for (const [a, b] of OPUESTOS) for (const [x, y] of [[a, b], [b, a]]) {
    const q = c * Math.max(0, antes[x] - p.correlacionDesde);
    if (q > 0) { out[y] = Math.max(0, out[y] - q); compensa[y] = antes[y] - out[y]; }
  }
  return { potencial: out, recorte, compensa };
}

/* ---------------- Compatibilidad, estabilidad y parentesco ---------------- */
export const esPuro = (asc) => Object.keys(asc).length === 1;
export function mezclarAsc(a, b) { const o = {}; for (const x of [a, b]) for (const [k, w] of Object.entries(x)) o[k] = (o[k] || 0) + w / 2; return o; }
function compatEspecies(cfg, a, b, asistida) {
  const p = cfg.p, A = cfg.especies[a].familia, B = cfg.especies[b].familia;
  const base = a === b ? p.compatEspecie / 100 : A === B ? p.compatFamilia / 100 : cfg.compat[claveFam(A, B)];
  return base > 0 && asistida && p.infraCompat ? Math.min(1, base + p.compatBonoInfra / 100) : base;
}
/** Compatibilidad de dos fuentes: promedio por ascendencia (0–1). Un híbrido hereda la afinidad de sus especies. */
export function compatibilidad(cfg, a, b, asistida = true) {
  let s = 0; for (const [x, w] of Object.entries(a.asc)) for (const [y, z] of Object.entries(b.asc)) s += w * z * compatEspecies(cfg, x, y, asistida);
  return clamp(s, 0, 1);
}
/** Viabilidad por estabilidad (0–1), con la fuente menos estable. */
export function viabilidad(p, estab) {
  if (p.modoEstabilidad === 'umbrales') return estab >= 90 ? 1 : estab >= 75 ? 0.95 : estab >= 50 ? 0.75 : estab >= 25 ? 0.35 : 0;
  return estab <= 0 ? 0 : 1 / (1 + Math.exp(-(estab - 45) / 11));
}
export function estabilidadCria(cfg, a, b, F, rng) {
  const p = cfg.p, asc = mezclarAsc(a.asc, b.asc), fam = (x) => new Set(Object.keys(x.asc).map((e) => cfg.especies[e].familia));
  const ea = Object.keys(a.asc), eb = Object.keys(b.asc), fa = fam(a), fb = fam(b);
  // solo cuesta la mezcla nueva: cruzar dentro de lo que ya se mezcló no vuelve a restar
  const nuevaFam = [...fa].some((x) => !fb.has(x)) && [...fb].some((x) => !fa.has(x)), nuevaEsp = ea.some((x) => !eb.includes(x)) && eb.some((x) => !ea.includes(x));
  const mezcla = nuevaFam ? p.estabFamilias : nuevaEsp ? p.estabEspecies : 0;
  return { asc, mezcla, valor: clamp((a.estabilidad + b.estabilidad) / 2 + mezcla - p.consanguinidadEstab * F + rng.normal() * p.estabVariacion, 0, 100) };
}
/** Coeficiente de parentesco (Wright). mapa: id → {n, padres, F}. Hermanos completos = 0,25. */
export function parentesco(mapa, a, b, memo = new Map()) {
  if (a.id === b.id) return (1 + (a.F || 0)) / 2;
  const [viejo, joven] = a.n < b.n ? [a, b] : [b, a];
  if (!joven.padres) return 0;
  const k = viejo.id + '|' + joven.id; if (memo.has(k)) return memo.get(k);
  const v = joven.padres.reduce((s, id) => s + parentesco(mapa, viejo, mapa.get(id), memo), 0) / 2;
  memo.set(k, v); return v;
}

/** Baja n atributos entre lo y hi % (relativo). Devuelve factores por atributo. */
export function sortearDanio(rng, cuantos, lo, hi, excluir = []) {
  const xs = ATRIBUTOS.filter((k) => !excluir.includes(k)), out = {};
  for (let i = 0; i < cuantos && xs.length; i++) { const k = xs.splice(Math.floor(rng() * xs.length), 1)[0]; out[k] = 1 - rng.entre(lo, hi) / 100; }
  return out;
}
const aplicar = (pot, f) => Object.fromEntries(ATRIBUTOS.map((k) => [k, pot[k] * (f[k] ?? 1)]));

/**
 * Cría completa. Orden del GDD §8: herencia → mutación → parentesco/riesgo → alteración dirigida → límites.
 * alter: {atributo, mejora %} o null. danioRiesgo: factores del riesgo de gestación o null.
 */
export function concebir(cfg, A, B, F, { rng, alter = null, danioRiesgo = null }) {
  const p = cfg.p, h = heredar(p, A, B, rng('herencia')), e = estabilidadCria(cfg, A, B, F, rng('estabilidad'));
  const pasos = { herencia: h.herencia, mutacion: potencialDe(h.genoma) };
  const rp = rng('parentesco'), probF = clamp(p.consanguinidad * F, 0, 1), cae = rp() < probF;
  const fF = cae ? sortearDanio(rp, 1 + Math.floor(rp() * 2), p.danioMin, p.danioMax) : {};
  pasos.parentesco = aplicar(aplicar(pasos.mutacion, fF), danioRiesgo || {});
  let estabilidad = e.valor, alteracion = null, fA = {};
  if (alter) {
    const ra = rng('alteracion'), mejora = clamp(alter.mejora, 0, p.alterMax), danio = ra() * 100 < p.alterDanioProb;
    fA = danio ? sortearDanio(ra, p.alterAtributos, p.alterDanioMin, p.alterDanioMax, [alter.atributo]) : {};
    fA[alter.atributo] = 1 + mejora / 100;
    estabilidad = clamp(estabilidad + p.alterEstab, 0, 100);
    alteracion = { atributo: alter.atributo, mejora, danio, factores: fA };
  }
  pasos.alteracion = aplicar(pasos.parentesco, fA);
  const extra = ((A.extra || 0) + (B.extra || 0)) / 2, lim = limitar(cfg, pasos.alteracion, e.asc, extra), t = techos(cfg, e.asc, extra);
  // La alteración es hereditaria: se escribe en los componentes, sin guardar lo que el techo recortó.
  // El daño por parentesco o por riesgo es del individuo y no se hereda (evita castigar dos veces la misma causa).
  if (alter) for (const k in fA) {
    const base = pasos.mutacion[k]; if (!(base > 0)) continue;
    const f = fA[k] > 1 ? Math.max(1, Math.min(fA[k], t[k] / base)) : fA[k];
    h.genoma.comp[k] = h.genoma.comp[k].map((par) => par.map((v) => clamp(v * f, 0, 100)));
  }
  if (alteracion) alteracion.efecto = { antes: pasos.parentesco[alter.atributo], despues: lim.potencial[alter.atributo] };
  return { genoma: h.genoma, asc: e.asc, extra, estabilidad, potencial: lim.potencial, mutaciones: h.mutaciones, parentescoDanio: cae ? fF : null, probParentesco: probF, alteracion, recorte: lim.recorte, compensa: lim.compensa, pasos: { ...pasos, limites: lim.potencial } };
}
