// Evidencia L0.2.1: calibraciones sintéticas, comparador de perfiles y adaptación. Escribe docs/race-lab/evidencia-L0.2.1/.
import fs from 'node:fs';
import * as P from '../lab/plantillas.js';
import * as C from '../lab/calibracion.js';
import * as J from '../lab/jugador.js';
const out = [], json = {};
const proto = C.protocoloDefecto();
const cal = (persona, op) => C.analizarCalibracion(C.simularCalibracion(proto, persona, op));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
out.push('# Evidencia L0.2.1 (sintética)', '', 'Generada con `npm run evidencia-l021`. Datos simulados: no sustituyen la calibración real en bicicleta.', '');
// 1. Protocolo
const total = C.bloquesActivos(proto).reduce((a, b) => a + b.dur_s, 0);
out.push('## 1. Protocolo por defecto', '', `${C.bloquesActivos(proto).length} bloques, ${mmss(total)}.`, '', '| Bloque | Nivel | Postura | Duración |', '|---|---|---|---|');
for (const b of proto.bloques) out.push(`| ${C.TIPOS[b.tipo].nombre} | N${b.nivel} | ${b.postura === 'seated' ? 'sentada' : 'de pie'} | ${b.dur_s} s |`);
// 2. Dos personas
const A = { cadSentada: 72, cadPie: 50, picoN2: 92, velSentada: 82, velPie: 58, fuerzaN4: 56 }, B = { cadSentada: 92, cadPie: 68, picoN2: 118, velSentada: 104, velPie: 80, fuerzaN4: 74 };
const pa = J.aplicarCalibracion(J.nuevoPerfil('Persona A'), cal(A)).perfil, pb = J.aplicarCalibracion(J.nuevoPerfil('Persona B'), cal(B)).perfil;
pb.atributos.toleranciaNivel = JSON.parse(JSON.stringify(pa.atributos.toleranciaNivel));
out.push('', '## 2. Perfiles de dos personas sintéticas', '', '| Atributo | A | B |', '|---|---|---|');
for (const a of J.ATRIBUTOS.filter((x) => x.id !== 'toleranciaNivel')) out.push(`| ${a.nombre} (${a.unidad}) | ${pa.atributos[a.id]?.vigente ?? '—'} | ${pb.atributos[a.id]?.vigente ?? '—'} |`);
const ra = J.referencias(pa), rb = J.referencias(pb);
out.push(`| Referencia sentada / de pie | ${ra.referenceRpm} / ${ra.standingReferenceRpm} | ${rb.referenceRpm} / ${rb.standingReferenceRpm} |`);
// 3. Equidad relativa
out.push('', '## 3. Equidad relativa (PP12): mismo escenario, mismas bestias, entrada equivalente', '', '| Escenario | Intensidad | A relativo | B relativo | A absoluto | B absoluto |', '|---|---|---|---|---|---|');
json.equidad = [];
for (const esc of [P.RECORRIDO_02, P.TECNICO_D03, P.F01_FUERZA]) for (const k of [0.9, 1, 1.1]) {
  const rel = J.compararPerfiles(esc, [{ nombre: 'A', perfil: pa }, { nombre: 'B', perfil: pb }], { intensidad: k });
  const abs = J.compararPerfiles(esc, [{ nombre: 'A', perfil: null, cadencias: { seated: A.cadSentada * k, standing: A.cadPie * k } }, { nombre: 'B', perfil: null, cadencias: { seated: B.cadSentada * k, standing: B.cadPie * k } }]);
  out.push(`| ${esc.id} | ${k} | ${mmss(rel[0].tiempo_s)} | ${mmss(rel[1].tiempo_s)} | ${mmss(abs[0].tiempo_s)} | ${mmss(abs[1].tiempo_s)} |`);
  json.equidad.push({ esc: esc.id, k, rel: rel.map((r) => r.tiempo_s), abs: abs.map((r) => r.tiempo_s) });
}
// 4. Fatiga
out.push('', '## 4. CAL-02 vs CAL-06 (PP03)', '', '| Pérdida simulada | Pérdida medida (cadencia máx. robusta) | Media | Aceleración |', '|---|---|---|---|');
for (const f of [0, 5, 10, 20]) { const c = cal({ perdidaFatiga_pct: f }); out.push(`| ${f} % | ${c.fatiga.perdida_pct} % | ${c.fatiga.cambio_pct.media} % | ${c.fatiga.cambio_pct.tasa} % |`); }
// 5. Saltos del sensor
out.push('', '## 5. Robustez ante saltos del sensor (PP07)', '', '| Saltos (×1,8) | Cadencia natural (real 80) | Máx. robusto CAL-03 (real 88) | Máximo de una sola muestra |', '|---|---|---|---|');
for (const s of [0, 0.01, 0.05, 0.1]) { const sim = C.simularCalibracion(proto, { saltos: s }); const c = C.analizarCalibracion(sim); const m3 = Math.max(...sim.intentos.find((i) => i.bloque.id === 'cal03').muestras.map((m) => m.rpm)); out.push(`| ${s * 100} % | ${c.bloques['cal01-sentada'].metricas.cadencia} | ${c.bloques.cal03.metricas.maxRobusto} | ${m3.toFixed(1)} |`); }
// 6. Adaptación
const carrera = (id, d, cad) => {
  const esc = { segments: [{ id: 'n2', level: 2, requiredPosture: 'seated' }] }, m = [];
  for (let k = 0; k < 1200; k++) m.push({ t_ms: k * 100, rpm: cad, rpmEstado: 'valida', postura: 'seated', pausa: false });
  return J.observarCarrera({ id, creada: d, muestras: m, eventos: [{ t_ms: 0, tipo: 'tramo', tramo: 'n2' }] }, esc, { respeto: 'si' });
};
out.push('', '## 6. Adaptación progresiva (PP05, PP06): cadencia natural sentada vigente tras cada sesión', '', '| Sesión | Cadencia observada | Vigente | Versión |', '|---|---|---|---|');
let p = J.aplicarCalibracion(null, cal({})).perfil;
const serie = [80, 95, 80, 84, 85, 84, 86, 87, 86, 79, 87];
serie.forEach((c, i) => { p = J.actualizarPerfil(p, carrera('s' + i, `2027-01-${String(i + 1).padStart(2, '0')}T10:00:00Z`, c)).perfil; out.push(`| ${i + 1} | ${c} | ${p.atributos.cadSentada.vigente} | v${p.version} |`); });
// 7. Duraciones con un perfil tipo Mafer
const pm = J.aplicarCalibracion(null, cal({ cadSentada: 78, cadPie: 55 })).perfil;
const f01 = J.aplicarPerfil(P.F01_FUERZA, pm);
out.push('', '## 7. F01-FUERZA con un perfil de calibración completa (cadencias tipo Mafer)', '', ...f01.cambios.map((c) => `- ${c}`));
fs.mkdirSync('docs/race-lab/evidencia-L0.2.1', { recursive: true });
fs.writeFileSync('docs/race-lab/evidencia-L0.2.1/evidencia.md', out.join('\n') + '\n');
fs.writeFileSync('docs/race-lab/evidencia-L0.2.1/evidencia.json', JSON.stringify(json, null, 1));
console.log(out.join('\n'));
