// Gráficas SVG del laboratorio de criadero: líneas (con banda), barras apiladas y barras. Con lectura al pasar o tocar.
const NS = 'http://www.w3.org/2000/svg';
const el = (t, a = {}, hijo) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (hijo != null) e.textContent = hijo; return e; };
const fmt = (v, d) => (v == null ? '—' : v.toLocaleString('es-EC', { minimumFractionDigits: d, maximumFractionDigits: d }));
const globo = () => document.getElementById('globo');
function mostrar(ev, titulo, filas) {
  const g = globo(); g.replaceChildren(); const t = document.createElement('small'); t.textContent = titulo; g.append(t);
  for (const f of filas) { const d = document.createElement('div'), i = document.createElement('i'), s = document.createElement('span'), b = document.createElement('b'); i.style.background = f.color; s.textContent = f.nombre; b.textContent = f.valor; d.append(i, s, b); g.append(d); }
  g.hidden = false; const w = g.offsetWidth, h = g.offsetHeight; g.style.left = Math.max(6, Math.min(innerWidth - w - 6, ev.clientX + 14)) + 'px'; g.style.top = Math.max(6, ev.clientY - h - 12) + 'px';
}
const ocultar = () => { globo().hidden = true; };
function base(caja, titulo, nota, series, linea) {
  caja.className = 'graf'; caja.replaceChildren(); const h = document.createElement('h3'); h.textContent = titulo; caja.append(h);
  if (nota) { const p = document.createElement('p'); p.textContent = nota; caja.append(p); }
  if (series.length > 1) { const l = document.createElement('div'); l.className = 'leyenda'; for (const s of series) { const x = document.createElement('span'), i = document.createElement('i'); if (linea) i.className = 'l'; i.style.background = s.color; x.append(i, s.nombre); l.append(x); } caja.append(l); }
}
const pasos = (max) => { const b = Math.pow(10, Math.floor(Math.log10(max / 4 || 1))), m = [1, 2, 2.5, 5, 10].find((k) => k * b * 4 >= max) * b; return Array.from({ length: Math.ceil(max / m) + 1 }, (_, i) => i * m); };
function ejes(svg, { W, H, L, R, T, B, ys, X, Y, n, dec }) {
  for (const y of ys) { svg.append(el('line', { x1: L, x2: W - R, y1: Y(y), y2: Y(y), stroke: '#e3e6dc' }), el('text', { x: L - 6, y: Y(y) + 4, 'text-anchor': 'end' }, fmt(y, ys.some((v) => v % 1) ? Math.max(1, dec) : 0))); }
  const k = Math.max(1, Math.ceil(n / 8)); for (let i = 0; i < n; i += k) svg.append(el('text', { x: X(i), y: H - 8, 'text-anchor': 'middle' }, String(i)));
}
/** series: [{nombre, color, v:[…], lo?, hi?}] · x = semana */
export function lineas(caja, { titulo, nota = '', series, dec = 1, max = null }) {
  base(caja, titulo, nota, series, true); const n = series[0].v.length, W = 560, H = 230, L = 44, R = 14, T = 8, B = 28;
  const todo = series.flatMap((s) => [...s.v, ...(s.hi || [])]).filter((v) => v != null); if (!todo.length) { caja.append(Object.assign(document.createElement('p'), { textContent: 'Sin datos todavía.' })); return; }
  const ys = pasos(max ?? Math.max(...todo, 1e-6)), top = ys.at(-1), X = (i) => L + (n > 1 ? (i * (W - L - R)) / (n - 1) : (W - L - R) / 2), Y = (v) => H - B - (v / top) * (H - T - B);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': titulo }); ejes(svg, { W, H, L, R, T, B, ys, X, Y, n, dec });
  for (const s of series) if (s.lo) { const ok = s.v.map((_, i) => i).filter((i) => s.lo[i] != null); if (ok.length > 1) svg.append(el('path', { d: 'M' + ok.map((i) => `${X(i)},${Y(s.hi[i])}`).join('L') + 'L' + [...ok].reverse().map((i) => `${X(i)},${Y(s.lo[i])}`).join('L') + 'Z', fill: s.color, 'fill-opacity': 0.13 })); }
  for (const s of series) { let d = '', alza = true; s.v.forEach((v, i) => { if (v == null) { alza = true; return; } d += (alza ? 'M' : 'L') + X(i).toFixed(1) + ',' + Y(v).toFixed(1); alza = false; }); svg.append(el('path', { d, fill: 'none', stroke: s.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })); s.v.forEach((v, i) => { if (v != null && s.v[i - 1] == null && s.v[i + 1] == null) svg.append(el('circle', { cx: X(i), cy: Y(v), r: 4, fill: s.color })); }); }
  const cruz = el('line', { y1: T, y2: H - B, stroke: '#24372d', 'stroke-opacity': 0.4, visibility: 'hidden' }); svg.append(cruz);
  const mover = (ev) => { const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((((ev.clientX - r.left) * W) / r.width - L) / ((W - L - R) / Math.max(1, n - 1))))); cruz.setAttribute('x1', X(i)); cruz.setAttribute('x2', X(i)); cruz.setAttribute('visibility', 'visible'); mostrar(ev, `Semana ${i}`, series.map((s) => ({ color: s.color, nombre: s.nombre, valor: fmt(s.v[i], dec) + (s.lo && s.lo[i] != null ? ` (${fmt(s.lo[i], dec)}–${fmt(s.hi[i], dec)})` : '') }))); };
  svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cruz.setAttribute('visibility', 'hidden'); ocultar(); }); caja.append(svg);
}
/** Barras apiladas por semana. */
export function apiladas(caja, { titulo, nota = '', series }) {
  base(caja, titulo, nota, series); const n = series[0].v.length, W = 560, H = 230, L = 44, R = 14, T = 8, B = 28, tot = Array.from({ length: n }, (_, i) => series.reduce((a, s) => a + s.v[i], 0));
  const ys = pasos(Math.max(...tot, 4)), top = ys.at(-1), paso = (W - L - R) / n, an = Math.max(1, Math.min(24, paso - Math.min(2, paso * 0.25))), X = (i) => L + paso * (i + 0.5), Y = (v) => H - B - (v / top) * (H - T - B);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': titulo }); ejes(svg, { W, H, L, R, T, B, ys, X, Y, n, dec: 0 });
  for (let i = 0; i < n; i++) { let a = 0; for (const s of series) { const v = s.v[i]; if (!v) continue; const h = Y(a) - Y(a + v); svg.append(el('rect', { x: X(i) - an / 2, y: Y(a + v), width: an, height: Math.max(0.5, h - (h > 4 ? 1.5 : 0)), fill: s.color })); a += v; } }
  const mover = (ev) => { const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.floor((((ev.clientX - r.left) * W) / r.width - L) / paso))); mostrar(ev, `Semana ${i} · ${tot[i]} en total`, series.map((s) => ({ color: s.color, nombre: s.nombre, valor: String(s.v[i]) }))); };
  svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', ocultar); caja.append(svg);
}
/** Barras horizontales con valor al final. filas: [{nombre, v}] */
export function barras(caja, { titulo, nota = '', filas, dec = 0, color = 'var(--s1)', max = null }) {
  base(caja, titulo, nota, []); if (!filas.length) { caja.append(Object.assign(document.createElement('p'), { textContent: 'Sin datos.' })); return; }
  const W = 560, F = 26, L = 150, m = max ?? Math.max(...filas.map((f) => f.v), 1e-6), svg = el('svg', { viewBox: `0 0 ${W} ${filas.length * F + 4}`, role: 'img', 'aria-label': titulo });
  filas.forEach((f, i) => { const w = ((W - L - 60) * f.v) / m, y = i * F + 5; svg.append(el('text', { x: L - 8, y: y + 13, 'text-anchor': 'end' }, f.nombre)); if (w > 0) svg.append(el('path', { d: `M${L},${y}h${Math.max(0, w - 4)}q4,0 4,4v10q0,4 -4,4h-${Math.max(0, w - 4)}z`, fill: color })); svg.append(el('text', { x: L + w + 8, y: y + 13 }, fmt(f.v, dec))); }); caja.append(svg);
}
