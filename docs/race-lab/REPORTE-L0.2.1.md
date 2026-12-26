# Race Lab L0.2.1 · Perfil del jugador y calibración adaptativa

Entrega del 26-dic-2026 sobre el brief "CHIMERA — RACE LAB L0.2.1: Player Profiling & Adaptive Calibration". Rama `claude/project-thread-p44j0t` (PR #3). Vista previa: `/lab.html`, pestaña **Perfil del jugador**.

**Estado (26-dic):** construido y probado con datos sintéticos (53 pruebas automáticas, incluidas PP01–PP12) y con **una calibración completa real en bicicleta** y una carrera con perfil (sección 6b). L0.2.1 queda cerrado con esos datos: no se piden más sesiones de prueba. Lo que solo se puede validar pedaleando (adaptación en semanas, una segunda persona) queda para la siguiente versión. Las cifras marcadas como *estimado* salen de grabaciones existentes, no de una prueba nueva.

## 1. Qué cambió frente a L0.2

| Área | L0.2 | L0.2.1 |
|---|---|---|
| Prueba inicial | ~9 min: cadencia cómoda, escalera N1–N4 de 45 s, reacción | Sustituida por la calibración CAL-01…CAL-08 (~21 min), editable |
| Perfil | Un objeto con 4 valores, sin historial | Perfil de jugador con 10 atributos, valor inicial y vigente, unidad, fecha, observaciones, fuente, confianza, historial y versiones |
| Referencia de pie | Sentada × (de pie ÷ sentada) | Independiente: cadencia natural de pie ÷ 0,8 (brief CAL-01) |
| Duraciones exigentes | Regla 2 × lo sostenido en la escalera (45 s → 90 s) | **Eliminada.** Solo lo demostrado (× `extensionDuracion`, 1 por defecto), monótono por nivel y construido con evidencia de sesiones |
| Carreras | El escenario ajustado era una copia manual | En vivo se elige el perfil (o parámetros absolutos); se aplica y congela al inicio y queda en la grabación con su versión |
| Evolución | Ninguna | Observación pasiva al final de cada carrera con perfil + actualización con reglas editables |
| Comparación | A/B de escenarios | Además, comparador de perfiles y de modo relativo frente a absoluto |

Se conservan L0.1 (fixtures 100/100) y L0.2 (modelo 0.2, plantillas y experimentos) sin cambios de resultado.

## 2. Protocolo de calibración (por defecto)

| # | Bloque | Nivel | Postura | Duración | Qué mide |
|---|---|---|---|---|---|
| 1 | Calentamiento | N1 | sentada | 120 s | — |
| 2 | CAL-01 sentada | N2 | sentada | 120 s (descarta 30) | cadencia natural sentada |
| 3 | CAL-01 de pie | N2 | de pie | 60 s (descarta 15) | cadencia natural de pie |
| 4 | Recuperación | N1 | sentada | 60 s | — |
| 5 | CAL-02 Aceleración | N2 | sentada | 60 s | tasa de incremento (rpm/s, primeros 20 s), tiempo a 110 % y 120 % de la cadencia natural, máx. robusta, sostenida, variación, pulso |
| 6 | Recuperación | N1 | sentada | 90 s | — |
| 7 | CAL-03 Velocidad sentada | N3 | sentada | 30 s | cadencia alta sostenible, máx. robusta, estabilidad |
| 8 | Recuperación | N1 | sentada | 90 s | — |
| 9 | CAL-04 Velocidad de pie | N3 | de pie | 30 s | igual que CAL-03 |
| 10 | Recuperación | N1 | sentada | 120 s | — |
| 11 | CAL-05 Fuerza sostenida | N4 | de pie por defecto (configurable; se registra la postura real) | 45 s | cadencia sostenible, pérdida del primer al último tercio, tiempo completado, esfuerzo percibido 1–10 |
| 12 | CAL-06 Fatiga | N2 | sentada | 60 s | repite CAL-02 justo después de N4; botón "Necesito recuperarme antes" inserta 2 min y la marca como no inmediata |
| 13 | CAL-07 Recuperación | N1 | sentada | 120 s | pulso inicial, a 60 s, caída en 60 s, tiempo a la mitad de la caída |
| 14 | CAL-08 Reacción técnica | N1 | cambios | 60 s, 4 avisos | reacción, transición (postura estable 1 s), consistencia, confianza de cámara → tolerancia |
| 15 | Enfriamiento | N1 | sentada | 120 s | — |

Reglas implementadas: avisos anticipados (5 s, editable) por voz con el cambio de nivel y postura; detener, omitir, repetir (vale el último intento) y pausar cualquier bloque; "Terminar y guardar lo válido"; cancelar guarda el progreso y permite continuar después; el progreso se guarda tras cada bloque (si la tablet se cierra, se puede continuar). Preguntas "¿mantuviste el nivel?" y esfuerzo percibido solo en bloques sentada sin medición o al final, nunca de pie. Detener o bajar el nivel no penaliza: el bloque queda incompleto o "nivel no respetado" y no alimenta atributos.

Estados de un bloque: válido, incompleto (menos del 80 % de la duración), pérdida de señal (menos del 75 % de muestras válidas o más de 5 s sin señal), nivel no respetado, omitido. Los umbrales son editables por bloque.

Robustez: los máximos son el percentil 90 de medianas móviles de 3 s (nunca una muestra suelta); se marcan como sospechosas las muestras que se apartan más del 25 % de la mediana de ±2 s (saltos del sensor). Evidencia: con 10 % de saltos de ×1,8, la cadencia natural sigue en 80 y el máximo robusto en 88,2 (una sola muestra daría 161).

La calibración se exporta completa (todas las muestras) al terminar, para analizarla. Las calibraciones reales no se suben al repositorio (incluyen pulso).

## 3. Atributos del jugador

| Atributo | Unidad | Fuente | Uso en carrera hoy |
|---|---|---|---|
| Cadencia natural sentada | rpm | CAL-01 | referencia sentada = valor ÷ 0,8 |
| Cadencia natural de pie | rpm | CAL-01 | referencia de pie = valor ÷ 0,8 |
| Aceleración del pedaleo | rpm/s | CAL-02 | solo registro (ver §5) |
| Velocidad sentada | rpm | CAL-03 | solo registro |
| Velocidad de pie | rpm | CAL-04 | solo registro |
| Fuerza sostenida relativa | × (cadencia en N4 ÷ natural) | CAL-05 | solo registro |
| Resistencia a la fatiga | % de pérdida de cadencia máx. robusta | CAL-02 vs CAL-06 | solo registro |
| Recuperación | lpm en 60 s | CAL-07 | solo registro, no es diagnóstico |
| Reacción técnica | s (transición) | CAL-08 | tolerancia de postura |
| Tolerancia al esfuerzo por nivel | s por nivel y postura | bloques válidos con nivel confirmado + sesiones | duración máxima seguida de tramos exigentes |

Confianza: alta (señal ≥ 90 %, pocas sospechosas, variación ≤ 8 % y nivel confirmado), media (señal ≥ 75 %), baja (fatiga con recuperación previa, reacción con cámara poco fiable, tolerancias que solo vienen de la calibración). Los atributos sin dato válido quedan como "pendiente": no se inventan.

## 4. Integración con las carreras

- **Separación de sistemas.** Jugador: referencias, tolerancia y duraciones exigentes. Bestias: equipo y curvas del escenario, intactos. Circuito: nivel, postura, superficie, pendiente y conducción; el perfil solo acorta o rebaja lo que no tiene evidencia. El perfil nunca suma velocidad.
- **Equidad relativa (PP12).** Dos personas sintéticas (natural 72 y 92 rpm sentada) a la misma intensidad relativa: RECORRIDO-PRUEBA-02 8:53 y 8:53 con perfil; 9:13 y 7:52 con parámetros absolutos. Tabla completa en `evidencia-L0.2.1/evidencia.md`.
- **Perfil congelado (PP09, PP10).** El escenario efectivo se calcula al iniciar, con id `escenario@perfil-vN`, y se guarda en la grabación junto con `perfilJugador {id, versión, referencias}`. Actualizar el perfil después no cambia la carrera ni su reproducción; `perfilEnVersion` reconstruye cualquier versión anterior.
- **Duraciones.** Sin la regla 45 → 90 s. Límite = lo sostenido con evidencia en ese nivel y postura × `extensionDuracion` (1). Es monótono: si sostuvo N4 45 s, N3 vale al menos 45 s. Los tramos seguidos del mismo nivel y postura cuentan juntos; lo que sobra baja un nivel. Un nivel sin evidencia baja al más alto que sí la tenga.
- **Modo absoluto.** "Sin perfil · parámetros absolutos" en el selector de carrera y en el comparador corre el modelo como en L0.2.

Consecuencia, con la calibración real de Mafer (estimado, ver §6c): los tramos exigentes quedan acotados a lo demostrado (N3 sentada 30 s, N3 de pie 30 s, N4 de pie 45 s) y lo que sobra baja un nivel. No hay evidencia de N4 sentada, así que ningún circuito ajustado pide N4 sentada: baja a N3 (comprobado en todas las plantillas; la única con N4 sentada es NIVELES-C04, 60 s). Mafer confirma que N4 sentada solo es posible en esfuerzos muy cortos y que 30 s ya es casi imposible.

## 5. Propuesta técnica de algoritmos adaptativos (para aprobación)

**Observación pasiva.** Al terminar una carrera con perfil se pregunta "¿mantuviste los niveles?" (sí / a ratos / no). Se agrupan los tramos seguidos con el mismo nivel y postura y se extraen solo observaciones equivalentes a la calibración:
- cadencia natural sentada: N2 sentada de 60 s o más (mediana tras 15 s);
- cadencia natural de pie: N2 de pie de 30 s o más;
- tolerancia por nivel: tiempo seguido en N2–N4 si la cadencia no cayó más de 15 % del primer al último tercio.

Se excluyen las carreras con nivel no respetado (incluido "a ratos"), incompletas, del simulador o con menos de 75 % de señal. Velocidad, aceleración, fuerza, fatiga y recuperación no se observan en carrera porque las condiciones no son equivalentes: se actualizan repitiendo su prueba.

**Detección de mejoras (cadencias).** Por atributo se miran las últimas 5 observaciones válidas posteriores a la última recalibración. Se marcan atípicas las de z robusto (mediana y MAD, incluyendo el valor vigente) mayor que 3,5. Solo hay cambio si las 3 últimas no atípicas difieren del vigente en la misma dirección en al menos 3 %. El nuevo valor se acerca a su mediana con un tope de 5 % por actualización. Evidencia (§6 de la evidencia): una sesión de 95 entre sesiones de 80 no mueve nada; tres sesiones seguidas de 84–85 suben de 80 a 84.

**Tolerancia por nivel.** Crece hasta la segunda mejor de las últimas 5 observaciones válidas (exige que se repita), como mucho +50 % por actualización. No baja sola: una mala racha no debe castigar. Bajarla es una decisión de diseño pendiente.

**Recalibración.** Completa, de una prueba concreta (se puede desactivar bloques en el editor) o por evidencia acumulada. La calibración fija el valor medido directamente, conserva el historial y crea una versión. La tolerancia por nivel acumula el máximo con evidencia.

**Estabilidad.** Actualizaciones solo entre carreras; versiones conservadas con sus valores vigentes; nada retroactivo.

**Supuestos y limitaciones.** El laboratorio no ve la perilla: todo depende de que la persona confirme el nivel. La cadencia "natural" en carrera puede estar influida por el circuito (curvas, avisos). Con pocas sesiones las tendencias tardan en aparecer (mínimo 3). Las reglas son heurísticas, no modelos fisiológicos. Todos los umbrales son editables desde la pestaña y viajan con cada perfil.

## 6. Pruebas de aceptación

| ID | Automatizada (sintética) | Con datos reales del 26-dic |
|---|---|---|
| PP01 Calibración completa | ✓ | ✓ perfil con 10 atributos válidos (tras las correcciones de §6b) |
| PP02 Calibración parcial | ✓ (omitir CAL-04 y CAL-07, detener CAL-05) | no aplica (la real fue completa) |
| PP03 Fatiga | ✓ (pérdida simulada 10 % → medida 9,9 %) | ✓ −6,7 % de cadencia máx. robusta, inmediata tras N4 |
| PP04 Perfiles diferentes | ✓ | siguiente versión (necesita una segunda persona) |
| PP05 Mejora progresiva | ✓ | siguiente versión (necesita semanas de sesiones) |
| PP06 Sesión atípica | ✓ | siguiente versión |
| PP07 Datos anómalos | ✓ (saltos, corte de señal, nivel no respetado) | ✓ 15 muestras sin señal descartadas; reveló el fallo de postura de CAL-05, corregido |
| PP08 Recalibración | ✓ | ✓ al reimportar la calibración corregida se crea la versión 2 y se conserva la 1 |
| PP09 Carrera en curso | ✓ | ✓ RECORRIDO-PRUEBA con el perfil v1 congelado en la grabación |
| PP10 Reproducción | ✓ | ✓ (misma lógica de reproducción que REPLAY-01 de L0.1) |
| PP11 Interrupción | ✓ y en navegador con simulador | no hizo falta en la real |
| PP12 Equidad relativa | ✓ | siguiente versión (necesita dos personas) |

Regresión: L0.1 fixtures 100/100, pruebas L0.1 y L0.2 sin cambios (53/53 en total).

## 6b. Primera calibración real (26-dic)

Calibración completa en bici (15 bloques, sin interrupciones, cadencia y pulso al 100 %, cámara con confianza media 0,89) y un RECORRIDO-PRUEBA con el perfil.

| Medida | Valor |
|---|---|
| Cadencia natural sentada / de pie | 76,3 / 51,1 rpm → referencias 95 / 64 |
| CAL-02 aceleración | de 76 a 97 rpm (máx. robusta), 1,7 rpm/s, 110 % de su natural a los 12 s |
| CAL-03 velocidad sentada (N3) | sostenida 95,9, máx. robusta 97,7 rpm (subió durante el bloque, +15 %) |
| CAL-04 velocidad de pie (N3) | sostenida 80,3, máx. robusta 84,7 rpm |
| CAL-05 fuerza (N4) | se puso de pie el 72 % del tiempo; 54 rpm sostenida, cae 31 % del primer al último tercio, esfuerzo 8/10 |
| CAL-06 fatiga | máx. robusta 97,1 → 90,6 (−6,7 %), media −14 %; empezó en 51 rpm al venir de N4 |
| CAL-07 recuperación | pulso 157 → 153 en 60 s (140 a los 2 min), pedaleando a 74 rpm en N1 |
| CAL-08 reacción | 1,35–2,28 s; tolerancia 3 s |

Dos correcciones del análisis tras esta calibración. Los datos estaban bien registrados (Mafer hizo los 15 bloques, incluido N4); el fallo era del análisis. Basta con volver a importar el mismo archivo de calibración, sin pedalear de nuevo:

1. **CAL-05 salió como "pérdida de señal"** porque el bloque pedía sentada y ella se puso de pie: las muestras de pie se descartaban. Ahora señal y postura se evalúan por separado (estado nuevo "otra postura" si menos del 60 % está en la postura pedida) y CAL-05 acepta la postura real (postura configurable del brief) y la registra; su evidencia de tolerancia cuenta para esa postura.
2. **La tolerancia salía en 5 s** porque al levantarse la cámara pasa 1–2 s por "indeterminada" y eso rompía la "postura estable". Ahora solo la postura contraria rompe la estabilidad: transiciones 1,35–2,28 s, tolerancia 3 s (lo mismo que se recomendó con las carreras del 23-dic).

Cadencia máxima: no hace falta una prueba específica. CAL-02 y CAL-03 ya dan una máxima robusta (97–98 rpm) sin pedir un esfuerzo máximo absoluto, como pide el brief.

Observaciones para los diseñadores: CAL-07 con 74 rpm en N1 casi no baja el pulso (4 lpm en 60 s); si se quiere medir recuperación, el bloque debería pedir pedaleo muy suave o más tiempo. CAL-06 empieza desde la cadencia de pie de N4, así que su "aceleración" no es comparable con CAL-02 (por eso sale +40 %); la comparación útil es máx. robusta, media y sostenida.

RECORRIDO-PRUEBA con perfil (modelo 0.1, la plantilla original): 7:15 de carrera. Subida 6 % a 18,0 km/h frente a salida en llano a 19,9 (90 %). A02 y A03 hechas en bici: el corte de cadencia generó una contingencia de 12,3 s y la pausa 19,9 s; el reloj de carrera se congeló en ambas (467,6 s de reloj real frente a 435,1 s de carrera). El perfil partió la subida (N2 de pie, 60 s de evidencia) y la arena (N3 sentada, 30 s).

## 6c. F01-FUERZA con el perfil v2 (estimado, no probado en bici)

Estimado con el modelo 0.2 y las cadencias naturales de la calibración (76,3 sentada, 51,1 de pie, respetando la postura pedida), comparado con el mismo cálculo sin perfil. La grabación real del 23-dic se usa como referencia de lo que fue duro.

| | F01 sin perfil | F01 con perfil v2 |
|---|---|---|
| Tiempo estimado | 19:02 | 19:55 |
| N3 sentada, total | 216 s | 90 s |
| N3 sentada seguida, máximo | 171 s en la carrera real del 23-dic (barro + subida-3a) | ~30 s |
| N4 de pie, total | 159 s | 135 s (45 s seguidos como máximo) |
| N3 de pie, total | 111 s | 141 s |
| N2 (sentada o de pie), total | 295 s | 475 s |

El tramo que el 23-dic obligó a bajar la perilla (N3 sentada seguido casi 3 minutos) queda en unos 30 s. El circuito pasa a ser más largo y más suave en N3 sentada, y conserva el trabajo de pie en N3 y N4.

## 7. Decisiones para la siguiente etapa (para los diseñadores)

| # | Decisión | Datos | Propuesta |
|---|---|---|---|
| 1 | Cuánto se puede pedir por encima de lo demostrado (`extensionDuracion`) | Con 1, F01 baja N3 sentada de 216 a 90 s (§6c) | Empezar en 1 y dejar que crezca con sesiones; o fijar 1,25 si F01 debe seguir siendo un circuito de fuerza desde el primer día |
| 2 | N4 sentada | Mafer: posible solo en esfuerzos muy cortos; 30 s es casi imposible. En CAL-05 se puso de pie el 72 % del tiempo | Ya aplicado: CAL-05 es de pie por defecto y sin evidencia no se pide N4 sentada. Falta definir cuánto puede durar un N4 sentada (no hay cifra todavía) y si la calibración debe medirlo con un bloque corto |
| 3 | CAL-07 Recuperación | A 74 rpm en N1 el pulso bajó solo 4 lpm en 60 s | Pedir pedaleo muy suave (p. ej. 50 % de la cadencia natural) o alargar a 3 min; si no, quitar el atributo |
| 4 | CAL-06 Fatiga | Empieza viniendo de N4 de pie (51 rpm), así que su aceleración no se compara con CAL-02 | Comparar solo máx. robusta, media y sostenida (ya es lo que usa el atributo), o meter 10 s de transición en N2 antes |
| 5 | Duración de la calibración | ~21 min; la hizo completa | Mantener para la primera vez; para recalibrar, versiones cortas con los bloques que cambian |
| 6 | Uso en carrera de aceleración, velocidad, fuerza y fatiga | Hoy solo se registran | Definir en qué mecánica entran (p. ej. esprints, duración de N4, recuperación entre bloques) |
| 7 | Umbrales de adaptación | 3 sesiones, 3 %, tope 5 %, tolerancia +50 % y que no baje sola | Adoptar como punto de partida |
| 8 | Pendientes del brief §8 | Especies, H1/H2, curva de subida, N1–N4, dificultad de modalidades | Reevaluar con el perfil: la subida real con perfil ya dio 90 % del llano (RECORRIDO-PRUEBA, 26-dic) |


| Decisión | Propuesta |
|---|---|
| `extensionDuracion` (cuánto se puede pedir por encima de lo demostrado) | 1 por defecto (solo lo demostrado); evaluar 1,25 tras la primera calibración real |
| Bloque N4 de pie en la calibración | Agregarlo (30 s) si los circuitos de fuerza deben pedir N4 de pie desde el principio |
| Tolerancia por nivel que no baja sola | Mantener; revisar tras semanas de uso |
| Umbrales de adaptación (3 sesiones, 3 %, tope 5 %) | Adoptar como punto de partida |
| Uso de aceleración, velocidad, fuerza y fatiga en la carrera | Solo registro por ahora; candidatos: escalar la exigencia de tramos de esprint (velocidad), duración de N4 (fuerza) y recuperación entre bloques (fatiga, recuperación) |
| Duración total de la calibración (~21 min) | Mantener la primera vez; para recalibrar, versiones cortas desactivando bloques |
| Pendientes del brief §8 (especies, H1/H2, curva de subida, N1–N4, dificultad de modalidades) | Reevaluar tras la primera calibración real |

## 8. Uso en la tablet

Para cerrar L0.2.1 no hace falta pedalear más. Solo un paso:

1. **Perfil del jugador** → "Importar calibración" → el mismo archivo `calibracion-cal-2026-12-26-21-49-2ft.json`. Crea la versión 2 del perfil con CAL-05 válida y tolerancia de 3 s.

Cuando haya una versión nueva que probar, cada carrera se corre eligiendo el perfil en "En vivo" y contestando la pregunta del final. Esas carreras alimentan la adaptación sin pruebas aparte.
