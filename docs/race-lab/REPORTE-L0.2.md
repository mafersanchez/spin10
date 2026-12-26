# Race Lab L0.2 · reporte de entrega

Fecha: 22-dic-2026 · página `/lab.html` · rama `claude/project-thread-p44j0t` (PR 3) · brief: "Chimera — Race Lab L0.2: Calibración y conducción técnica".

Resultados numéricos completos: [`evidencia-L0.2/experimentos.md`](evidencia-L0.2/experimentos.md) (se regeneran con `node tests/experimentos-L02.mjs <grabación.json>`).

**Estado de validación.** Lo sintético y lo de la grabación del 21-dic está en las secciones 2–4. El 23-dic hubo dos sesiones en la bici con L0.2 (sección 2b): RECORRIDO-PRUEBA-02 y F01-FUERZA.

---

## 1. Registro de cambios frente a L0.1

| Área | Cambio |
|---|---|
| Versiones del modelo | Conviven `arcade-lab-0.1` (original, intacto) y `arcade-lab-0.2` (experimental). Los 25 casos T01–T05 siguen dando 100/100 y sus resultados históricos no se sobrescriben. |
| Conversión | "Copiar a modelo 0.2" (editor) y `a02Neutro()` pasan un escenario 0.1 a 0.2 **con el mismo resultado exacto** (niveles y técnica en control). |
| Nivel requerido (C01–C04) | `levelN1..N4` multiplican la propulsión (hipótesis 0,85 / 1 / 1,15 / 1,3; todos 1 = control). `levelRamp_s` (3 s) reparte el cambio. En 0.2 cuenta el nivel del tramo; los botones N1–N4 de la carrera se quitaron (no hay confirmaciones táctiles). |
| Postura técnica (D01–D02) | Tramos con `requiredPosture` (libre / sentada / de pie), `difficulty` (regular / baja / media / alta) y `obstacle`. Efectividad técnica = 1 − pérdida (15 / 35 / 55 %), aplicada solo a la propulsión, separada del bono de escalada. Tolerancia al cambiar (2 s), aviso anticipado, retención de la última postura si la cámara duda (1,5 s), rampas de pérdida (0,5 s) y de recuperación (1 s). Indeterminada = sin pérdida. |
| Referencia de pie | `standingReferenceRpm` 65 y `standingRefScope` ('siempre' en 0.2: normaliza la cadencia de pie en cualquier tramo; 'permitido' = regla 0.1). Bono de escalada 0,6 por defecto en 0.2. |
| B03 | `curveReference`: 'postura' (H1) o 'tramo' (H2) para leer las curvas de especie. |
| E03 | `agility` por bestia (opcional) y `agilityMitigation` (0 = apagada). |
| Desempeño técnico (D05) | Por tramo y total: % en postura correcta, transiciones a tiempo, reacción media, tiempo fuera de postura, pérdida media, tiempo y distancia afectados, tiempo indeterminado, cumplimiento por obstáculo. |
| Señal y pausa (A02–A03) | Cada pérdida de señal queda registrada (inicio, duración, estado, velocidad). Botones de prueba en la carrera: "cortar cadencia 10 s" (corta de verdad el Bluetooth y no reconecta hasta 10 s) y "pausa 20 s" (se reanuda sola). |
| A/B desde la tablet (A04) | Nueva "Matriz de configuraciones" en Comparar: un escenario × un juego de configuraciones (B01, B03, C02, D01, D02) × una fuente (sintética o grabación). Muestra qué parámetro cambió, el recorrido completo y, con grabación, el **efecto aislado por tramo**. Exporta JSON. |
| Vista de carrera | Nivel y postura requerida en el banner, aviso anticipado configurable (5 s por defecto, por voz y en pantalla), caja de técnica con la efectividad en vivo. |
| Grabación | Guarda la frecuencia efectiva de muestras; los resultados explican muestras, reloj de pared, tiempo activo, pausa y sin señal. |
| Plantillas | RECORRIDO-PRUEBA-02, TECNICO-D03, NIVELES-C04, F01-FUERZA, F02-VELOCIDAD, F03-RESISTENCIA, F04-TECNICO. RECORRIDO-PRUEBA queda en 0.1 (base de la grabación del 21-dic). |
| Pruebas | 22 de L0.1 sin cambios + 13 nuevas de 0.2 (35/35). Script de experimentos con 14 bloques. |

## 2. Matriz de pruebas

| Prueba | Tipo | Esperado | Observado | Estado |
|---|---|---|---|---|
| A01 Ventaja de pie (ref. 65, bono 0,6) | Sintética | De pie gana en subida con 53 rpm vs 80 sentada | 6 %: 8 % más rápido; 10 %: 16 %; 15 %: 37 %; 20 %: sentada atascada, de pie 10 km/h. Original: de pie era 41–76 % más lento | Aprobada |
| A01 con grabación | Grabación | Subida más rápida con ref. 65 | Subida 80,1 s → 62,8 s (efecto aislado −17,3 s); el bono 0,6 solo aporta −1,0 s | Aprobada |
| A01 en bici | Bici (23-dic) | Subida en ~63 s | Subida 62,6 s a 17,3 km/h (el 21-dic: 80,2 s a 13,5 km/h), de pie a 57 rpm, bono ×1,086 | Aprobada |
| A02 Pérdida de señal | Sintética | Congela física y reloj, sin saltos, registra el corte | 10,0 s sin señal, velocidad 17,78 → 17,78 km/h, distancia final idéntica, 1 evento registrado | Aprobada |
| A02 en bici | Bici (23-dic) | Corte de 10 s | No se pulsó el botón (sin evento en la grabación); solo hubo un corte natural de 0,2 s, bien registrado | Pendiente |
| A03 Pausa 20 s | Sintética | Congela todo y reanuda | Pausa 20,0 s, distancia final idéntica | Aprobada |
| A03 en bici | Bici (23-dic) | Pausa de 20 s | No se pulsó el botón (pausa 0 s) | Pendiente |
| A04 A/B desde la tablet | Navegador (escritorio) | Matriz sobre grabación | Funciona en Chrome de escritorio con la matriz B01 | Pendiente en tablet |
| A05 Señales | Grabación | Explicar muestras vs duración | Ver sección 3 | Hecha |
| A05 Giro y postura de pie a la vez | Regla | No aplica | El giro solo se mide sentada; de pie = conducción automática | Cerrada por definición |
| B01 Cuatro configuraciones | Sintética + grabación | Efectos separados | La referencia de pie explica casi todo; el bono suma poco (sección 4) | Hecha |
| B02 Matriz de pendientes | Sintética | Mínimos, velocidades, atasco, recuperación | 25 combinaciones superficie × pendiente | Hecha |
| B03 Normalización vs especialización | Sintética | Comparar H1 y H2 | Cambia qué especie gana al estar de pie (sección 4) | Hecha, sin elegir |
| C02 Control = modelo actual | Sintética | Niveles en 1 = 0.1 | Idéntico (test) | Aprobada |
| C03 Aislamiento N1–N4 | Sintética | Mayor nivel, más fuerza con igual entrada | N4 vs N1: +28 % (llano) a +58 % (8 %); con cadencia natural que baja con el nivel, solo +16 % | Hecha |
| C04 Transiciones | Sintética | Sin saltos de velocidad | Cambio máximo 0,35 km/h por paso de 0,1 s; la rampa baja el salto de fuerza de 0,35 a 0,27 m/s² | Aprobada |
| C01/C04 aviso anticipado | Bici (23-dic) | Aviso antes de cada cambio | 7 avisos a 4,8–5,0 s de cada cambio en el recorrido; niveles seguidos sin tocar la pantalla | Aprobada |
| D01 Efectividad técnica | Sintética | Pérdida según dificultad; libre e indeterminada sin pérdida | 55 % en alta; libre e indeterminada = 100 % (tests) | Aprobada |
| D02 Tolerancia 1/2/3 s | Sintética | Transición normal sin castigo | Con 2 s, un retraso de 1,5 s cuesta 0,1 %; de 3,5 s, 2,5 % | Hecha |
| D04 Estrategias | Sintética + cadencia real | Respetar gana; una postura fija no es óptima | Natural: respetar gana 7 % a siempre de pie y 13 % a siempre sentada. Cadencia real: 4 % y 11 % | Aprobada con la dificultad propuesta (sección 4) |
| D04 en bici | Bici | Igual | F01 respetando posturas: 97 % correcta; D03 aún sin probar en bici | Pendiente |
| D02 reacción real | Bici (23-dic) | Cambios normales dentro de la tolerancia | Reacciones 0,8 / 1,4 / 1,5 / 2,4 / 3,0 s; con tolerancia 2 s, dos cambios normales se penalizaron. Una de 11,4 s en raíces | Ajustar a 3 s |
| Reproducción en bici (0.2) | Grabación 23-dic | Igual al vivo | RECORRIDO-PRUEBA-02 reproducido: 2.452,855 m y 521,2 s, idéntico | Aprobada |
| D05 Registro técnico | Sintética + simulador | Métricas en resultados | En resultados, por tramo y exportadas | Hecha |
| E01 Superficies | Sintética | Comportamientos distintos | Tierra 19,6 · hierba 17,5 · hielo 15,4 · arena 13,6 · barro 10,7 km/h | Hecha |
| E02 Especies | Sintética | Ninguna siempre superior | H1: titanes peores en todo y atascados en barro. H2: titanes ganan subidas | No cumple aún (sección 4) |
| E03 Agilidad | Sintética | Solo si la hipótesis está activa | Con mitigación 0,5: pérdida 2,1 % (ag. 0,2) → 1,4 % (ag. 0,8) | Hecha, no adoptada |
| F01–F04 Plantillas | Sintética | Duraciones objetivo | 18:45 · 14:57 · 25:17 · 12:29 | Hecha |
| F05 Sesión larga | Bici | 30–60 min estables | — | Pendiente |
| Reproducción = en vivo (0.2) | Sintética | Traza idéntica | Idéntica (test) | Aprobada |

## 2b. Sesiones en la bici del 23-dic

| Sesión | Resultado | Lo destacable |
|---|---|---|
| RECORRIDO-PRUEBA-02 (8:41, 2.453 m, completo) | De pie en la subida: 62,6 s vs 80,2 s el 21-dic. Postura indeterminada solo 4 muestras (0,4 s) | Las pruebas A02 y A03 no se hicieron. Muestreo efectivo 7,8 por segundo |
| F01-FUERZA (20:50, 5.604 m, completo; plan 18:45) | 97 % en postura correcta; pérdida técnica media 0,4 % | Raíces: 11,4 s sentada antes de ponerse de pie (74 % correcta). Subida 3a sentada N3 al 8 %: 10 km/h a 52 rpm, la parte más lenta. No llegó la grabación (g-2026-12-23-18-28-1sh9) |

**Nivel registrado ≠ nivel real.** Mafer contó que en los tramos N3 sentada sostenidos (arena 94 s, barro 81 s, subida 3a 90 s) tuvo que bajar la perilla a ratos. Como no hay sensor de resistencia, el laboratorio registra y aplica el nivel que pide el circuito. En esos tramos el factor de nivel (1,15) y cualquier conclusión sobre "N3 sentada" de F01 están sobrestimados. La sesión sí muestra que **N3 sentada durante más de un minuto seguido es demasiado para ella hoy**.

Recomendación nueva: **tolerancia 3 s** (sus reacciones normales llegan a 3 s; con 2 s se castigan cambios correctos).

## 3. A05: muestras, tiempo y calidad de señal (sesión 1)

- **4.045 muestras en 8:12 (491,8 s).** El laboratorio pide una muestra cada 100 ms, pero la cámara (MediaPipe) ocupa el procesador de la tablet y retrasa el temporizador: la frecuencia real fue **8,2 por segundo** (intervalo mediano 121 ms, máximo 279 ms). **No afecta la física**: avanza en pasos fijos de 0,1 s sobre el reloj de pared (4.919 pasos) y usa la última muestra disponible. Tiempo de pared 491,9 s, de carrera 491,6 s, activo 491,6 s, sin señal 0,1 s, pausa 0. Desde L0.2 la grabación guarda su frecuencia efectiva y los resultados lo explican.
- **Postura:** 22 rachas indeterminadas (5,9 s en total, la más larga 0,9 s). Con la retención de 1,5 s de L0.2 ninguna habría quitado el bono ni penalizado. Hubo 15 rebotes breves (menos de 1 s) entre sentada y de pie.
- **Giro estando de pie:** no aplica. El giro con la cabeza solo se mide sentada; de pie la conducción es automática. En L0.1 la cámara igual registraba un valor de giro de pie (por el balanceo de la cabeza); desde L0.2 de pie se registra como "no-aplica".
- **Cadencia:** un solo hueco de 0,07 s; 4 rachas de 0 rpm válidas (6,7 s) = inercia correcta.
- **Velocidad de rueda:** marcó 0 durante 38, 74, 30 y 11 s mientras pedaleaba (subida, arena y bajada). Solo es contexto; revisar imán o batería del Wahoo SPEED.

## 4. Hallazgos y recomendaciones de calibración

1. **La referencia de pie es lo que hace útil ponerse de pie; el bono casi no.** En la subida real, la referencia 65 ahorra 16,6 s y el bono 0,6 solo 1,0 s. Recomiendo **adoptar 65 rpm y 0,6** como valores por defecto de 0.2 (ya lo son).
2. **Calibración personal de la referencia de pie.** Con sus medias reales (sentada 76,6, de pie 55,0), la referencia equivalente es 100 × 55 / 76,6 ≈ **72 rpm**. Con 65, de pie en llano rinde un poco más que sentada (r 0,85 vs 0,77). Propongo que el juego calcule esta referencia por jugadora en una calibración corta. Decisión creativa.
3. **D03 solo funciona si las rectas sentadas tienen dificultad.** Con las rectas en "regular" (sin pérdida), ir siempre de pie empata con respetar (−1,6 % natural, +1,3 % con cadencia real). Con rectas "baja" y curva y hielo "media", respetar gana 4–7 %. La plantilla usa esa segunda versión.
4. **Tolerancia: 2 s.** Sus transiciones reales dejan menos de 1 s de postura indeterminada. Con 2 s, un cambio normal (≤ 1,5 s) no se castiga y uno de 3,5 s sí (−2,5 %). Con 1 s se castigan cambios normales; con 3 s casi no se castiga llegar tarde.
5. **Nivel requerido: hipótesis 0,85 / 1 / 1,15 / 1,3.** Con la misma cadencia, N4 da +28 % de velocidad en llano. Como la cadencia natural baja al subir el nivel (80 → 68), N4 neto queda solo +16 % sobre N1: el nivel compensa el esfuerzo sin volver N4 siempre más rápido. Mantener la rampa de 3 s.
6. **Superficies:** el orden actual cumple las intenciones (tierra > hierba > hielo > arena > barro). Barro tarda 12,4 s en llegar al 90 % de su velocidad (tierra 6,7 s), así que "cuesta acelerar" ya aparece. El hielo no tiene pérdida de adherencia: queda para la conducción competitiva, como dice el brief.
7. **Especies: con las curvas actuales y su cadencia real, los titanes pierden en todo (H1).** Su curva rinde al máximo con r ≈ 0,55, y ella pedalea en r ≈ 0,8. Con H2, los titanes ganan las subidas de pie (77 s contra 116 s de los errantes), pero los velocistas se atascan subiendo de pie. Ninguna hipótesis cumple todavía "ninguna especie superior en todo". Hay que recalibrar las curvas al rango real de la jugadora antes de elegir.
8. **Agilidad (E03):** el efecto es pequeño (0,7 puntos de pérdida entre agilidad 0,2 y 0,8) porque la pérdida técnica media ya es baja. Si se adopta, necesita una mitigación mayor que 0,5 para notarse.

## 4b. Parámetros relativos a la persona (criterio de Mafer, 24-dic)

Mafer pide que la construcción tenga en cuenta que **los parámetros deben ser relativos** a cada persona, y que haya una o varias pruebas iniciales para conocer su punto de partida. Hoy el laboratorio tiene estos valores absolutos:

| Valor | Hoy | Cómo saldría de un perfil personal |
|---|---|---|
| Referencia sentada (`referenceRpm`, 100 por tramo) | Igual para todos | Cadencia natural sentada medida ÷ 0,8 (para que su ritmo cómodo dé r ≈ 0,8), o directamente su cadencia alta sostenible |
| Referencia de pie (`standingReferenceRpm`, 65) | Fijada con datos de Mafer | Referencia sentada × (cadencia de pie ÷ cadencia sentada); con sus datos, ≈ 72 |
| Curvas de especie (r de 0 a 1) | Ya relativas a la referencia | Quedan relativas en cuanto la referencia sea personal; entonces se recalibran sus formas (titanes) |
| Factores de nivel N1–N4 | Iguales para todos | Mantener relativos al nivel, pero con un tope de tiempo sostenido por nivel del perfil |
| Duración de tramos en N3/N4 sentada | Fijada en la plantilla | Máximo sostenible medido; los circuitos se escalan a ese máximo (p. ej., N3 sentada ≤ su tiempo cómodo) |
| Largo de los recorridos de modalidad (m) | Medido a sus cadencias | Recalcular con su velocidad estable personal para que la duración objetivo se cumpla |
| Tolerancia técnica (2 s) | Igual para todos | Su tiempo de reacción medido al cambiar de postura + margen |
| Cadencias sintéticas de planificación (80 / 55) | De Mafer | Del perfil |

**Propuesta de prueba inicial (~8 min, para los diseñadores):** 2 min sentada a ritmo cómodo en N2 (cadencia natural sentada); 1 min de pie en N2 (cadencia natural de pie); bloques de N1, N2, N3 y N4 sentada de 1 min con la indicación de "dejar de subir nivel si no puedes sostenerlo" (nivel máximo sostenible y su cadencia); 4 cambios de postura con aviso (tiempo de reacción). Con eso se genera un perfil que alimenta las referencias, la tolerancia y la escala de los circuitos. Calibrar fuerza sostenida en N3/N4 necesitaría pruebas más largas, que conviene repartir en las primeras carreras en lugar de una sola prueba.

### Prueba inicial construida (24-dic)

En "En vivo y grabaciones" → **Prueba inicial (perfil personal)**. Unos 9 min: calentar 1 min N1; 2 min sentada N2 a ritmo cómodo (se descartan los primeros 30 s); 1 min de pie N2 (descarta 15 s); escalera sentada N1→N4 de 45 s cada uno con botón **"No aguanto este nivel"** (corta la escalera: el laboratorio no ve la perilla, así que el nivel sostenido es el último completado); 1 min con 4 avisos de cambio de postura (reacción); 1 min de enfriamiento. Código en `lab/perfil.js`, pruebas en `tests/perfil.test.mjs`.

El perfil se guarda en la tablet y **"Ajustar escenario"** crea una copia `<escenario>-perfil` (el original queda igual) con:

- referencia sentada = cadencia cómoda sentada ÷ 0,8; referencia de pie = esa referencia × (cadencia de pie ÷ cadencia sentada);
- tolerancia de postura = reacción más lenta + 0,5 s, redondeada a 0,5 s (entre 1 y 5 s);
- ningún tramo por encima del nivel sostenido;
- **duraciones relativas**: sentada en el nivel máximo sostenido, como mucho 2 × lo que aguantó en la escalera (90 s si completó los 45 s), contando los tramos seguidos como un solo esfuerzo; lo que sobra pasa a un nivel menos. En F01 con un perfil N3, barro + subida-3a (≈170 s seguidos en N3 sentada el 23-dic) quedan en 90 s y el resto de subida-3a en N2;
- la variante de subida al 90 % (abajo).

### El 110 % en la primera subida (24-dic)

Mafer vio 110 % "versus terreno plano" en la primera subida de F01. Origen, con las trazas y la grabación del 23-dic:

1. **El indicador "Avance en este terreno"** comparaba la subida de pie (referencia de pie 65 rpm + bono) contra el llano **sentada** con referencia 100. A 57 rpm de pie, r = 0,88; en el llano sentada a esas mismas 57 rpm, r = 0,57. Por eso marcaba más de 100 %. Corregido: ahora compara con el mismo esfuerzo (cadencia, postura y nivel) en llano.
2. **El modelo sí deja subir casi tan rápido como en llano.** Con la referencia de pie 65 y N3/N4, una subida del 6 % de pie da 105–125 % del crucero sentada en llano (19,6 km/h a 80 rpm N2). En la bici: calentar 18,2 km/h, subida-1 17,8 km/h media; en RECORRIDO-PRUEBA-02 subida 17,3 vs salida 17,7.

**Variante propuesta (apagada por defecto, `climbMaxRatio`):** en subida, la velocidad se acerca sin pasarlo a 90 % de la velocidad de la persona rodando cómoda en llano (sentada, cadencia cómoda = 0,8 × su referencia, N1, mismo terreno; `climbRefLevel` 1). No es un tope duro: hasta el 60 % de ese tope no cambia nada (`climbKnee` 0,6) y desde ahí frena con una curva suave, de modo que con esfuerzo moderado queda claramente por debajo y solo con intensidad muy alta se acerca al 90 %. El tope completo rige desde 4 % de pendiente (`climbCapFullGrade_pct`); en pendientes menores se reduce gradualmente desde 100 %. Es relativa porque la velocidad en llano sale de la referencia del perfil.

Primera versión (24-dic, revisada el mismo día): comparaba con el llano en N2 y frenaba desde el 80 %, así que en F01 la subida-1 seguía en 93 % del calentamiento con un esfuerzo que no era muy alto. Corregido como arriba.

| % de la velocidad en llano (N1, 80 rpm sentada, 17,8 km/h) | 6 % de pie 45 rpm N3 | 57 rpm N3 | 70 rpm N4 | 84 rpm N4 | 10 % de pie 60 rpm N4 | 3 % sentada 80 rpm N2 |
|---|---|---|---|---|---|---|
| Modelo 0.2 | 96 % | 115 % | 137 % | 137 % | 125 % | 100 % |
| Con variante 0,9 | 84 % | 88 % | 89 % | 89 % | 89 % | 87 % |

Con la grabación de F01 (23-dic): calentamiento 17,6 km/h; subida-1 17,8 km/h (101 %) con el modelo 0.2 y 14,4 km/h (82 %) con la variante; ella iba de pie a ~45 rpm en N3. Con la de RECORRIDO-PRUEBA-02 la subida pasa de 62,6 s a 79,4 s (17,3 → 13,6 km/h). Disponible en la Matriz de configuraciones como "Tope de velocidad en subida" (sin tope / 90 % / 85 %). Fixtures 0.1 y defaults 0.2 sin cambio.

Nota sobre repetir grabaciones con la variante: en recorridos por distancia, una subida más lenta desplaza los tramos siguientes respecto de lo que la persona hizo de verdad (se sentó cuando su carrera se lo pidió), así que la repetición de F01 completa no es comparable tramo a tramo después de la primera subida. Para evaluarla hay que correrla en vivo.

## 5. Decisiones pendientes de dirección creativa

| Decisión | Propuesta |
|---|---|
| Valores por defecto de 0.2: referencia de pie 65, bono 0,6 | Adoptar; evaluar referencia personal (~72) |
| Referencia de pie en todos los tramos ('siempre') o solo donde se permite | 'siempre', para que la penalización por postura sea solo la técnica |
| B03: curvas con cadencia de postura (H1) o de tramo (H2) | No elegir aún; primero recalibrar curvas de especie al rango real |
| Factores de nivel N1–N4 | Hipótesis 0,85 / 1 / 1,15 / 1,3 con rampa de 3 s |
| Pérdidas técnicas 15 / 35 / 55 % | Mantener; las rectas sentadas necesitan dificultad baja o más |
| Tolerancia, retención de cámara 1,5 s, aviso anticipado 5 s | Subir la tolerancia a 3 s (reacciones reales hasta 3 s); aviso y retención confirmados en bici |
| Agilidad como mitigación | No adoptar todavía |
| Perfil personal con prueba inicial (sección 4b) | Adoptar: referencias, tolerancia y duración de tramos exigentes salen del perfil |
| Duración máxima de N3/N4 sentada seguida | 2 × lo sostenido en la escalera de la prueba inicial (implementado en el ajuste por perfil); F01 sin perfil es demasiado duro |
| Velocidad en subida respecto del llano | Adoptar la variante 0,9 relativa al crucero personal (sección 4b); probar en vivo |
| Contingencia congela el reloj de carrera | Mantener (sin cambio desde L0.1) |

## 6. Instrucciones para las próximas pruebas en la tablet

Antes de empezar: abrir el laboratorio en Chrome, conectar cadencia, pulso y velocidad, encender la cámara frontal y calibrar (15 s sentada y 15 s de pie). Las plantillas nuevas aparecen solas en la lista.

| Sesión | Escenario | Qué hacer | Duración |
|---|---|---|---|
| 1 · Cierre de L0.1 | RECORRIDO-PRUEBA-02 | En "subida", ponte de pie. Al entrar a "prueba-senal", pulsa "Prueba A02: cortar cadencia 10 s" y sigue pedaleando. En "prueba-pausa", pulsa "Prueba A03: pausa 20 s". | ~9 min |
| 2 · A/B en la tablet | (sin pedalear) | Comparar → Matriz → base RECORRIDO-PRUEBA-02, fuente: la grabación de la sesión 1, configuraciones B01. Repetir con D02. | 2 min |
| 3 · Técnica | TECNICO-D03 dos veces | Primera: respeta las posturas que pide. Segunda: quédate sentada todo el tiempo. Compara el desempeño técnico en Resultados. | 2 × 2 min |
| 4 · Una modalidad | F04-TECNICO o F01-FUERZA | Sigue los avisos de nivel (ajusta la perilla, no toques la pantalla) y de postura. | 12–19 min |
| 5 · Estabilidad (F05) | F03-RESISTENCIA | Con la tablet cargada, apunta la batería al inicio y al final. | 25 min |

Después de cada sesión: Resultados → "Exportar grabación" y compartirla. La grabación sirve para repetir cualquier comparación sin volver a pedalear.

## 7. Qué no incluye

Rivales, genética, economía, campañas, fatiga de bestias, premios y gráficos definitivos (fuera del alcance del brief). El giro con la cabeza sigue sin efecto en la velocidad.
