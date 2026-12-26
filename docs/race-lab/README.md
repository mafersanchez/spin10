# Chimera · Race Lab L0.1 — documentación técnica

Laboratorio para probar el modelo de desplazamiento **arcade-lab-0.1** antes del juego Chimera.
Es una herramienta de trabajo, no el juego: no hay render 2.5D, rivales, energía ni economía.

- Página: `lab.html` (en Vercel: `/lab.html`). No toca la app de sesiones (`index.html`) ni `postura.html`.
- Sin compilación ni dependencias: HTML + módulos ES. MediaPipe se carga desde CDN solo al encender la cámara.
- Navegador objetivo: Chrome en la tablet Android (Web Bluetooth + cámara). En escritorio funciona todo menos Bluetooth si el navegador no lo tiene.

## Cómo ejecutar

| Qué | Cómo |
|---|---|
| Abrir el laboratorio en local | `python3 -m http.server` en la raíz del repo y abrir `http://localhost:8000/lab.html` (los módulos ES no cargan con `file://`). |
| Pruebas del motor | `npm test` (Node 18+; usa `node:test`, sin instalar nada). |
| Regenerar la evidencia T01–T05 | `npm run evidencia` → `docs/race-lab/evidencia/`. |
| Probar sin bicicleta | Pestaña *En vivo y grabaciones* → *Simulador de sensores*. Sigue la cadencia y postura de cada tramo; el botón *Simular 5 s sin señal* fuerza la contingencia. Las grabaciones quedan marcadas `demo: true`. |

## Arquitectura

```
lab.html               estructura de las 4 pestañas
lab/lab.css            estilo (paleta del Dossier: verde bosque, salvia, turquesa, ámbar, marfil)
lab/motor.js           NÚCLEO PURO (sin DOM): validación, física, carrera en vivo/reproducción, A/B, CSV/JSON
lab/app.js             interfaz: editor, comparación, resultados, sesión en vivo, biblioteca de grabaciones
lab/sensores.js        Bluetooth: cadencia (CSC), velocidad de rueda (CSC) y pulso (HRS)
lab/camara.js          MediaPipe Pose: postura sentada/de pie y giro con la cabeza
lab/grabaciones.js     IndexedDB para grabaciones + validación de importación
lab/graficos.js        gráficos de línea en canvas
lab/fixtures/arcade-lab-0.1.json   escenarios T01–T05 + valores esperados (tabla del brief)
tests/motor.test.mjs   18 pruebas (fixtures, relaciones, bordes, LIVE/REPLAY con grabaciones sintéticas)
tests/evidencia.mjs    exporta resultados y tabla esperado/observado
```

La física vive solo en `motor.js`. La interfaz y el render futuro (Phaser u otro) solo leen su estado, así que la visualización no puede alterar las reglas.

### Un solo integrador para las tres fuentes

- **Sintética** — `simular(escenario)`: cada tramo con su `rpm` y `posture`; paso fijo `dt_s` y último subpaso parcial por tramo (0,25 s con dt 0,1 → 0,1 + 0,1 + 0,05).
- **En vivo** y **grabación** — la clase `Carrera`. Recibe muestras (10 Hz) y avanza en una rejilla fija de reloj de pared `k·dt`. Cada paso usa la última muestra con `t ≤ k·dt` (retención de orden cero). El modo en vivo y la reproducción ejecutan exactamente el mismo código con las mismas muestras, así que el resultado es idéntico (lo comprueba una prueba y, en la tablet, la app al terminar cada registro).
- Con una grabación de cadencia constante, `Carrera` reproduce el resultado sintético (prueba *REPLAY: grabación constante…*).

### Reglas de entrada en vivo (brief §04 + decisiones de Mafer del 20-dic)

| Situación | Qué hace el motor |
|---|---|
| El escenario | Define la línea de tiempo (duración de cada tramo) y el terreno. La `rpm` y la `posture` del tramo **no se usan** en vivo. |
| Cadencia válida | Es la rpm del modelo. Cero válido = no hay propulsión, el trineo sigue por inercia. |
| Cadencia sin datos > 3 s, o desconectada | **Contingencia**: se congelan el reloj de carrera y la física hasta que vuelva la señal. No se inventan muestras ni se premia la desconexión. |
| Pausa explícita | Congela reloj y física. |
| Postura indeterminada (sin calibrar, sin persona o confianza < 0,2) | Sin bono de escalada. |
| De pie en un tramo sin `standingAllowed` | Sin bono; queda marcado (`standing_not_allowed` en la traza y `standingNotAllowed_s` por tramo). |
| Nivel | Parte del nivel del tramo; se puede cambiar con N1–N4. Se registra, no cambia la fuerza. |
| Giro con la cabeza | Se registra y se muestra (izquierda / neutro / derecha y % del giro fuerte). Sin efecto competitivo en L0.1. |

## Reutilización de Spin 10

| Módulo | Origen | Qué se conservó |
|---|---|---|
| `sensores.js` | `index.html` (v4) | Parseo CSC, rpm = vueltas en ~4 s / tiempo entre eventos de biela, 3 s sin datos = sin señal, reconexión a los 1,5 s, pulso de dos fuentes. Nuevo: velocidad de rueda (solo contexto, circunferencia 2,096 m). |
| `camara.js` | `postura.html` (pruebas 15 y 20-dic) | MediaPipe Pose lite 1.4.0 (GPU con respaldo CPU), clasificación por altura de nariz + hombros con mediana 0,5 s e histéresis 0,4/0,6, giro = cabeza respecto al centro de los hombros (0,4 anchos = 100 %). Cambios: calibración de 15 s por postura (antes 20), el centro de la cabeza se mide durante la calibración sentada y la calibración se guarda en el navegador. |

`index.html` y `postura.html` no se modificaron: la lógica se copió a módulos. Si se confirma en la tablet, el siguiente paso es que `index.html` también use `sensores.js` para tener una sola copia.

## Formatos

- **Escenario**: contrato del brief §04 (`id`, `modelVersion`, `params`, `initialSpeed_mps`, `beasts[]`, `segments[]`). Campos extra permitidos y sin efecto: `nombre`, `plantilla`, `beasts[].preset`, `segments[].turns` (vueltas pedidas cuando el tramo se define por vueltas; el núcleo usa `duration_s = turns·60/rpm`).
- **Resultado** (`chimera-racelab-resultado-v1`): `input` (copia exacta), `summary`, `segments`, `trace`. En vivo/grabación añade `completed`, `plannedTime_s`, `activa_s`, `pausa_s`, `contingencia_s` y `transiciones`. La traza en vivo añade `wall_s`, `race_s`, `mode`, `rpm_observed`, `rpm_status`, `posture_observed`, `turn`, `standing_not_allowed`.
- **Exportación JSON** (`chimera-racelab-exportacion-v1`): escenarios + resultados + comparación, números redondeados a 6 decimales solo al exportar.
- **CSV**: una fila por paso (trazas) o por tramo; punto decimal; columnas con unidad en el nombre.
- **Grabación** (`chimera-racelab-grabacion-v1`): `id`, `creada`, `demo`, `dispositivo`, `sensores`, `perfilCamara`, `escenarios` (copia), `muestras[]` y `eventos[]`. Cada muestra: `t_ms` (monotónico), `rpm` (null si no válida), `rpmEstado`, `vueltasSensor` (contador real del sensor), `nivel`, `postura`, `posturaConfianza`, `giro`, `giroValor`, `hr`, `hrEstado`, `kmhRueda`, `pausa`. Nunca imagen ni vídeo. 60 min ≈ 36 000 muestras ≈ 4 MB, por eso se guardan en IndexedDB y no en localStorage.

## Mantenimiento

- Cambiar una fórmula o un valor por defecto exige aprobación (brief §08). Si se aprueba, subir `MODEL_VERSION` y añadir fixtures nuevos; no editar los de arcade-lab-0.1.
- Los escenarios del usuario viven en `localStorage` (`chimera.lab.escenarios.v1`); la calibración de cámara en `chimera.lab.calibCamara`; las grabaciones en IndexedDB `chimera-racelab`.

## Recorridos, terrenos y vista de carrera (21-dic, pedido de Mafer)

Para probar la experiencia sin gráficos finales ni rivales:

- **Meta por distancia** (`meta: "distancia"`): cada tramo tiene `length_m` en lugar de `duration_s`; la carrera termina al cruzar la meta y el tiempo depende del pedaleo. El cambio de tramo ocurre al final del paso que cruza el límite (sobrepaso < 1,2 m con dt 0,1 s). Tope de 3600 s. Las fórmulas de arcade-lab-0.1 no cambian y los fixtures T01–T05 siguen siendo por tiempo.
- **Terrenos con nombre** (`lab/terrenos.js`): tierra, hierba, hielo, arena, nieve y barro fijan `driveFactor` y `rolling_mps2`. **Valores provisionales de ingeniería, pendientes de aprobación.**
- **Curvas** (`turn: "izquierda" | "derecha"`): solo visuales; se muestra el carril pedido y la posición de la cabeza.
- **Vista de carrera** (pestaña En vivo al iniciar): terreno y nivel pedido, "avance en este terreno" (velocidad estable con tu cadencia en este tramo / la misma en tierra plana), perfil del recorrido con marcador, distancia recorrida / total, próximo tramo, curvas y postura con bono de escalada.
- Plantilla `RECORRIDO-PRUEBA`: 2150 m con tierra, hierba, subida 6 % (de pie permitido), arena, bajada, hielo y dos curvas.

### Referencia de cadencia de pie (22-dic)

`params.standingReferenceRpm` (opcional, 65 por defecto en escenarios nuevos): de pie en un tramo con `standingAllowed`, la cadencia relativa es `rpm / standingReferenceRpm` en lugar de `rpm / referenceRpm`. Motivo: en la prueba real Mafer pedaleó de pie a 53 rpm de mediana y sentada a 80. Los fixtures no la definen y conservan el comportamiento original.

## L0.2 (22-dic)

- Reporte de entrega, matriz de pruebas, recomendaciones e instrucciones de tablet: [REPORTE-L0.2.md](REPORTE-L0.2.md).
- Módulos nuevos: `lab/plantillas.js` (plantillas y juegos de configuraciones), `lab/experimentos.js` (políticas sintéticas, comparación causal por tramo, análisis de grabaciones).
- `arcade-lab-0.2` añade a `motor.js`: `factorNivel`, `Tecnica` (efectividad técnica), `resumenTecnico`, `simularPolitica`, registro de contingencias. `arcade-lab-0.1` no cambia.
- Pruebas: `npm test` (35). Experimentos: `node tests/experimentos-L02.mjs <grabación.json>` → `docs/race-lab/evidencia-L0.2/`. Las grabaciones reales no se suben al repositorio (incluyen pulso).

## L0.2.1 (26-dic): perfil del jugador y calibración

- Reporte, algoritmos adaptativos, decisiones pendientes e instrucciones de tablet: [REPORTE-L0.2.1.md](REPORTE-L0.2.1.md).
- Módulos nuevos: `lab/calibracion.js` (protocolo CAL-01…CAL-08 editable, análisis robusto, calibración sintética) y `lab/jugador.js` (atributos, versiones, aplicación a escenarios, observación pasiva, adaptación, comparador). La prueba inicial de L0.2 (`lab/perfil.js`) se sustituye; sus perfiles se importan.
- Pestaña "Perfil del jugador": calibración, editor de protocolo, vista de perfil e historial, reglas de adaptación y comparador de perfiles. En "En vivo", selector de perfil (o parámetros absolutos).
- Pruebas: `npm test` (51, incluye PP01–PP12). Evidencia sintética: `npm run evidencia-l021` → `docs/race-lab/evidencia-L0.2.1/`.
