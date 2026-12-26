// Gráficos de línea mínimos en canvas (sin dependencias). Eje x = tiempo físico en segundos.
export function grafico(canvas, series, { titulo = '', unidad = '', xLabel = 's' } = {}) {
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth || 600, H = canvas.clientHeight || 220;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const css = getComputedStyle(document.documentElement);
  const tinta = css.getPropertyValue('--ink').trim() || '#24372d', linea = css.getPropertyValue('--line').trim() || '#d7ddcf', muted = css.getPropertyValue('--muted').trim() || '#596c61';
  const pts = series.flatMap((s) => s.puntos);
  const M = { l: 52, r: 12, t: 26, b: 28 };
  g.font = '12px system-ui,sans-serif'; g.fillStyle = tinta; g.fillText(titulo + (unidad ? ` (${unidad})` : ''), M.l, 16);
  if (!pts.length) { g.fillStyle = muted; g.fillText('Sin datos', W / 2 - 25, H / 2); return; }
  let x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0]));
  let y0 = Math.min(0, ...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
  if (x1 === x0) x1 = x0 + 1; if (y1 === y0) y1 = y0 + 1;
  const pad = (y1 - y0) * 0.06; y1 += pad; if (y0 < 0) y0 -= pad;
  const X = (x) => M.l + ((x - x0) / (x1 - x0)) * (W - M.l - M.r);
  const Y = (y) => H - M.b - ((y - y0) / (y1 - y0)) * (H - M.t - M.b);
  g.strokeStyle = linea; g.lineWidth = 1; g.fillStyle = muted;
  for (let i = 0; i <= 4; i++) {
    const y = y0 + ((y1 - y0) * i) / 4;
    g.beginPath(); g.moveTo(M.l, Y(y)); g.lineTo(W - M.r, Y(y)); g.stroke();
    g.fillText(fmtEje(y), 4, Y(y) + 4);
  }
  for (let i = 0; i <= 5; i++) { const x = x0 + ((x1 - x0) * i) / 5; g.fillText(fmtEje(x) + (i === 5 ? ' ' + xLabel : ''), X(x) - (i === 5 ? 24 : 8), H - 8); }
  if (y0 < 0) { g.strokeStyle = muted; g.beginPath(); g.moveTo(M.l, Y(0)); g.lineTo(W - M.r, Y(0)); g.stroke(); }
  let lx = W - M.r;
  for (const s of [...series].reverse()) {
    const p = reducir(s.puntos, Math.max(200, W * 1.5));
    g.strokeStyle = s.color; g.lineWidth = s.grosor || 2; g.setLineDash(s.guiones || []);
    g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); g.setLineDash([]);
    const w = g.measureText(s.nombre).width; lx -= w + 22;
    g.fillStyle = s.color; g.fillRect(lx, 8, 12, 4); g.fillStyle = tinta; g.fillText(s.nombre, lx + 16, 14);
  }
}
const fmtEje = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2));
function reducir(p, max) {
  if (p.length <= max) return p;
  const k = Math.ceil(p.length / max), out = [];
  for (let i = 0; i < p.length; i += k) out.push(p[i]);
  if (out[out.length - 1] !== p[p.length - 1]) out.push(p[p.length - 1]);
  return out;
}
