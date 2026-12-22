# Race Lab L0.2 · experimentos

Generado con `node tests/experimentos-L02.mjs <grabación>` · modelo arcade-lab-0.2 · 2026-12-22.
Tipo de cada prueba: **sintética** (física con entradas fijas), **grabación real** (muestras de la sesión del 21-dic) o **bici** (no hay en este informe).

## A05 · Calidad de señales de la sesión 1 (21-dic)

_Tipo: grabación real_


| Medida | Valor |
|---|---|
| Muestras grabadas | 4045 |
| Duración de la grabación | 491,8 s (8:12) |
| Frecuencia nominal / efectiva | 10 Hz / 8,22 Hz |
| Intervalo entre muestras p10 / p50 / p90 / máx | 63 / 121 / 177 / 279 ms |
| Pasos de física (reloj de pared ÷ 0,1 s) | 4919 |
| Tiempo de pared / de carrera / activo | 491,9 / 491,6 / 491,6 s |
| Pausa / sin señal | 0,0 / 0,1 s |
| Rachas de postura indeterminada | 22 (total 5,9 s, p90 0,36 s, máx 0,91 s) |
| Cambios sentada ↔ de pie | 10 (hueco indeterminado p50 0,15 s, máx 0,91 s) |
| Rebotes de clasificación (< 1 s y vuelve) | 15 |
| Confianza de postura p10 / p50 | 0,90 / 1,00 |
| Cadencia sin señal | 0,07 s en 242,1 s |
| Cadencia 0 válida (dejó de pedalear) | 4 rachas, 6,7 s |
| Giro estando de pie | no aplica: el giro solo se mide sentada (desde L0.2 de pie se registra como "no-aplica"; en esta grabación 107 de 515 muestras de pie traían un giro que se ignora) |
| Velocidad de rueda en 0 más de 10 s | 37,7 s desde 153,1 s, 74,3 s desde 208,5 s, 29,7 s desde 289,7 s, 11,1 s desde 326,2 s |


## A01-B01 · Ventaja de ponerse de pie en subida (tierra, 300 m, entrada a 4 m/s, sentada 80 rpm vs de pie 53 rpm)

_Tipo: sintética_

| Pendiente | Configuración | V estable sentada (km/h) | V estable de pie (km/h) | Tiempo sentada (s) | Tiempo de pie (s) | Ahorro de pie |
|---|---|---|---|---|---|---|
| 5 % | Original | 16,6 | 12,0 | 65,3 | 89,7 | -37,4 % |
| 5 % | Bono ampliado | 16,6 | 12,3 | 65,3 | 87,6 | -34,2 % |
| 5 % | Referencia diferenciada | 16,6 | 17,5 | 65,3 | 62,1 | 4,9 % |
| 5 % | Modelo combinado | 16,6 | 17,9 | 65,3 | 61,0 | 6,6 % |
| 6 % | Original | 16,0 | 11,2 | 67,8 | 95,7 | -41,2 % |
| 6 % | Bono ampliado | 16,0 | 11,6 | 67,8 | 92,6 | -36,6 % |
| 6 % | Referencia diferenciada | 16,0 | 17,1 | 67,8 | 63,7 | 6,0 % |
| 6 % | Modelo combinado | 16,0 | 17,5 | 67,8 | 62,4 | 8,0 % |
| 10 % | Original | 13,1 | 7,2 | 82,1 | 144,6 | -76,1 % |
| 10 % | Bono ampliado | 13,1 | 8,2 | 82,1 | 128,7 | -56,8 % |
| 10 % | Referencia diferenciada | 13,1 | 15,0 | 82,1 | 72,2 | 12,1 % |
| 10 % | Modelo combinado | 13,1 | 15,7 | 82,1 | 68,9 | 16,1 % |
| 15 % | Original | 8,1 | 0,0 | 129,0 | atascada | — |
| 15 % | Bono ampliado | 8,1 | 0,0 | 129,0 | atascada | — |
| 15 % | Referencia diferenciada | 8,1 | 11,9 | 129,0 | 89,9 | 30,3 % |
| 15 % | Modelo combinado | 8,1 | 13,3 | 129,0 | 81,2 | 37,1 % |
| 20 % | Original | 0,0 | 0,0 | atascada | atascada | — |
| 20 % | Bono ampliado | 0,0 | 0,0 | atascada | atascada | — |
| 20 % | Referencia diferenciada | 0,0 | 7,7 | atascada | 136,0 | — |
| 20 % | Modelo combinado | 0,0 | 10,2 | atascada | 104,2 | — |


## A01-B01-grab · B01 con la grabación real de la sesión 1 (RECORRIDO-PRUEBA)

_Tipo: grabación real_

Recorrido completo (cada configuración entra a cada tramo en otro momento):

| Configuración | Recorrido (s) | Subida (s) | Subida (km/h) | Multiplicador medio de pie |
|---|---|---|---|---|
| Original | 491,5 | 80,1 | 13,5 | 1,028 |
| Bono ampliado | 490,6 | 79,1 | 13,7 | 1,043 |
| Referencia diferenciada | 478,3 | 63,5 | 17,0 | 1,033 |
| Modelo combinado | 477,9 | 62,8 | 17,2 | 1,049 |

Comparación causal solo en la subida (misma velocidad de entrada y mismas muestras desde el mismo instante):

| Configuración | Original (s) | Configuración (s) | Δ (s) |
|---|---|---|---|
| Original | 80,1 | 80,1 | 0,0 |
| Bono ampliado | 80,1 | 79,1 | -1,0 |
| Referencia diferenciada | 80,1 | 63,5 | -16,6 |
| Modelo combinado | 80,1 | 62,8 | -17,3 |


## B02 · Matriz de pendientes (modelo combinado 0.2, N2, equipo neutral, arranque desde parado, 200 m; sentada 80 rpm, de pie 53 rpm)

_Tipo: sintética_

| Superficie | Pendiente | Mín. sentada (rpm) | Mín. de pie (rpm) | V estable sentada (km/h) | V estable de pie (km/h) | Recupera 90 % sentada (s) | Recupera 90 % de pie (s) | 200 m sentada (s) | 200 m de pie (s) |
|---|---|---|---|---|---|---|---|---|---|
| Tierra firme | 0 % | 17 | 11 | 19,6 | 19,8 | 6,7 | 6,7 | 40,0 | 39,6 |
| Tierra firme | 5 % | 30 | 18 | 16,6 | 17,9 | 7,9 | 7,4 | 47,0 | 43,8 |
| Tierra firme | 10 % | 49 | 29 | 13,1 | 15,7 | 10,1 | 8,4 | 59,7 | 49,7 |
| Tierra firme | 15 % | 68 | 37 | 8,1 | 13,3 | 16,2 | 10,0 | 96,0 | 59,0 |
| Tierra firme | 20 % | 88 | 44 | 0,0 | 10,2 | atascada | 12,9 | — | 76,6 |
| Hierba | 0 % | 22 | 15 | 17,5 | 17,7 | 7,5 | 7,5 | 44,8 | 44,2 |
| Hierba | 5 % | 40 | 24 | 14,2 | 15,4 | 9,3 | 8,5 | 55,3 | 50,7 |
| Hierba | 10 % | 61 | 35 | 9,8 | 12,8 | 13,5 | 10,3 | 80,2 | 61,2 |
| Hierba | 15 % | 83 | 44 | 0,0 | 9,4 | atascada | 14,0 | — | 83,2 |
| Hierba | 20 % | imposible | 52 | 0,0 | 3,7 | atascada | 36,0 | — | 212,6 |
| Arena | 0 % | 36 | 23 | 13,6 | 13,8 | 9,7 | 9,6 | 57,6 | 56,6 |
| Arena | 5 % | 61 | 37 | 8,9 | 10,5 | 14,8 | 12,5 | 87,8 | 74,3 |
| Arena | 10 % | 87 | 49 | 0,0 | 5,6 | atascada | 23,8 | — | 140,6 |
| Arena | 15 % | imposible | 60 | 0,0 | 0,0 | atascada | atascada | — | — |
| Arena | 20 % | imposible | imposible | 0,0 | 0,0 | atascada | atascada | — | — |
| Barro | 0 % | 51 | 33 | 10,7 | 11,0 | 12,4 | 12,1 | 73,3 | 71,4 |
| Barro | 5 % | 78 | 48 | 3,0 | 6,2 | 44,8 | 21,4 | 264,5 | 126,5 |
| Barro | 10 % | imposible | 60 | 0,0 | 0,0 | atascada | atascada | — | — |
| Barro | 15 % | imposible | imposible | 0,0 | 0,0 | atascada | atascada | — | — |
| Barro | 20 % | imposible | imposible | 0,0 | 0,0 | atascada | atascada | — | — |
| Hielo | 0 % | 15 | 10 | 15,4 | 15,6 | 8,5 | 8,5 | 50,7 | 50,2 |
| Hielo | 5 % | 40 | 25 | 11,5 | 12,6 | 11,4 | 10,5 | 67,8 | 62,2 |
| Hielo | 10 % | 72 | 41 | 5,3 | 8,6 | 25,1 | 15,4 | 148,2 | 91,4 |
| Hielo | 15 % | imposible | 56 | 0,0 | 0,0 | atascada | atascada | — | — |
| Hielo | 20 % | imposible | imposible | 0,0 | 0,0 | atascada | atascada | — | — |

La cadencia mínima es un resultado de la física, no una instrucción para la jugadora. "Recupera 90 %" = segundos desde parado hasta el 90 % de la velocidad estable.

## B03 · Curvas de especie con cadencia relativa a la postura (H1) o a la referencia del tramo (H2)

_Tipo: sintética_

| Especie | Postura | Pendiente | H1 r curva | H1 respuesta | H1 V estable (km/h) | H2 r curva | H2 respuesta | H2 V estable (km/h) |
|---|---|---|---|---|---|---|---|---|
| titan | sentada 80 | 0 % | 0,80 | 0,546 | 13,5 | 0,80 | 0,546 | 13,5 |
| titan | sentada 80 | 10 % | 0,80 | 0,639 | 3,5 | 0,80 | 0,639 | 3,5 |
| titan | de pie 53 | 0 % | 0,82 | 0,524 | 13,3 | 0,53 | 0,868 | 18,2 |
| titan | de pie 53 | 10 % | 0,82 | 0,613 | 8,5 | 0,53 | 1,016 | 17,2 |
| errante | sentada 80 | 0 % | 0,80 | 1,000 | 19,6 | 0,80 | 1,000 | 19,6 |
| errante | sentada 80 | 10 % | 0,80 | 1,000 | 13,1 | 0,80 | 1,000 | 13,1 |
| errante | de pie 53 | 0 % | 0,82 | 0,988 | 19,6 | 0,53 | 0,684 | 15,8 |
| errante | de pie 53 | 10 % | 0,82 | 0,988 | 15,5 | 0,53 | 0,684 | 9,2 |
| velocista | sentada 80 | 0 % | 0,80 | 1,062 | 20,2 | 0,80 | 1,062 | 20,2 |
| velocista | sentada 80 | 10 % | 0,80 | 0,927 | 11,8 | 0,80 | 0,927 | 11,8 |
| velocista | de pie 53 | 0 % | 0,82 | 1,071 | 20,6 | 0,53 | 0,525 | 13,3 |
| velocista | de pie 53 | 10 % | 0,82 | 0,935 | 13,7 | 0,53 | 0,458 | 0,0 |

En ambas hipótesis la propulsión usa la cadencia relativa a la postura (53/65 = 0,82); solo cambia el punto donde se lee la curva de cada especie.

## C03 · Velocidad estable por nivel requerido (hipótesis 0,85 / 1 / 1,15 / 1,3; km/h)

_Tipo: sintética_

| Caso | N1 | N2 | N3 | N4 | N4 vs N1 |
|---|---|---|---|---|---|
| Base: tierra 0 %, neutral, 75 rpm sentada | 17,1 | 18,8 | 20,4 | 21,9 | 28 % |
| Pendiente 8 % | 11,2 | 13,6 | 15,8 | 17,6 | 58 % |
| Arena | 10,8 | 12,8 | 14,5 | 16,0 | 48 % |
| Titanes | 12,6 | 14,0 | 15,3 | 16,5 | 31 % |
| Velocistas | 16,7 | 18,4 | 19,9 | 21,4 | 28 % |
| Cadencia 60 | 14,9 | 16,5 | 17,9 | 19,3 | 29 % |
| Cadencia 95 | 19,7 | 21,6 | 23,3 | 24,9 | 27 % |
| De pie 53 en 8 % | 14,2 | 16,6 | 18,8 | 20,7 | 46 % |
| Cadencia natural por nivel (80/80/74/68) | 17,8 | 19,6 | 20,3 | 20,7 | 16 % |


## C04 · Transiciones N1→N2→N3→N2, N2→N4→N1, N3 sostenido y alternancia N2/N3 (cadencia de planificación por nivel)

_Tipo: sintética_

| Configuración | Distancia (m) | Salto máx. de propulsión entre pasos (m/s²) | Cambio máx. de velocidad en un paso (km/h) | a-N3 (km/h) | b-N4 (km/h) | b-N1 (km/h) |
|---|---|---|---|---|---|---|
| Control (niveles sin efecto) | 3481 | 0,204 | 0,42 | 19,6→18,7 | 19,6→17,8 | 17,8→19,6 |
| Hipótesis, rampa 0 s | 3573 | 0,347 | 0,35 | 19,6→20,3 | 19,6→20,7 | 20,7→17,8 |
| Hipótesis, rampa 3 s | 3572 | 0,265 | 0,35 | 19,6→20,3 | 19,6→20,7 | 20,7→17,8 |

La velocidad es continua en todos los casos: el nivel cambia la propulsión, no la velocidad. Con rampa de 3 s el salto de fuerza al cambiar de nivel se reparte en 30 pasos; el cambio de cadencia de la jugadora sigue siendo instantáneo en esta simulación.

## D04 · Estrategias en el circuito técnico D03 (tolerancia 2 s, pérdidas 15/35/55 %; tramos sentada: rectas baja, curva y hielo media)

_Tipo: sintética + cadencia real_

**Cadencia natural (sentada 80, de pie 53)**

| Estrategia | Distancia en 115 s (m) | vs respetar | Postura correcta | Pérdida media | Fuera de postura (s) | Transiciones a tiempo | Reacción media (s) |
|---|---|---|---|---|---|---|---|
| Siempre sentada | 487,6 | -12,7 % | 71 % | 11,4 % | 33,0 | 4/7 | 0,0 |
| Siempre de pie | 519,4 | -7,0 % | 51 % | 13,0 % | 56,0 | 3/7 | 0,0 |
| Respeta las posturas | 558,6 | 0,0 % | 100 % | 0,0 % | 0,0 | 7/7 | 0,0 |
| Transiciones 3 s tarde | 548,5 | -1,8 % | 95 % | 2,3 % | 6,0 | 1/7 | 2,6 |

**Misma cadencia absoluta (70 y 70)**

| Estrategia | Distancia en 115 s (m) | vs respetar | Postura correcta | Pérdida media | Fuera de postura (s) | Transiciones a tiempo | Reacción media (s) |
|---|---|---|---|---|---|---|---|
| Siempre sentada | 439,5 | -22,8 % | 71 % | 11,4 % | 33,0 | 4/7 | 0,0 |
| Siempre de pie | 592,9 | 4,1 % | 51 % | 13,0 % | 56,0 | 3/7 | 0,0 |
| Respeta las posturas | 569,3 | 0,0 % | 100 % | 0,0 % | 0,0 | 7/7 | 0,0 |
| Transiciones 3 s tarde | 557,4 | -2,1 % | 95 % | 2,3 % | 6,0 | 1/7 | 2,6 |

**Cadencia real de la sesión 1 (sus muestras sentada y de pie, en orden; sentada media 76,6 rpm, de pie media 55,0 rpm)**

| Estrategia | Distancia en 115 s (m) | vs respetar | Postura correcta | Pérdida media | Fuera de postura (s) | Transiciones a tiempo | Reacción media (s) |
|---|---|---|---|---|---|---|---|
| Siempre sentada | 487,8 | -11,4 % | 71 % | 11,4 % | 33,0 | 4/7 | 0,0 |
| Siempre de pie | 527,9 | -4,1 % | 51 % | 13,0 % | 56,0 | 3/7 | 0,0 |
| Respeta las posturas | 550,5 | 0,0 % | 100 % | 0,0 % | 0,0 | 7/7 | 0,0 |
| Transiciones 3 s tarde | 541,4 | -1,6 % | 95 % | 2,3 % | 6,0 | 1/7 | 2,6 |

**Cadencia real con referencia de pie calibrada a sus medias (100 × 55,0 / 76,6 = 72 rpm)**

| Estrategia | Distancia en 115 s (m) | vs respetar | Postura correcta | Pérdida media | Fuera de postura (s) | Transiciones a tiempo | Reacción media (s) |
|---|---|---|---|---|---|---|---|
| Siempre sentada | 487,8 | -8,9 % | 71 % | 11,4 % | 33,0 | 4/7 | 0,0 |
| Siempre de pie | 499,1 | -6,8 % | 51 % | 13,0 % | 56,0 | 3/7 | 0,0 |
| Respeta las posturas | 535,4 | 0,0 % | 100 % | 0,0 % | 0,0 | 7/7 | 0,0 |
| Transiciones 3 s tarde | 527,3 | -1,5 % | 95 % | 2,3 % | 6,0 | 1/7 | 2,6 |

**Variante D03-a con cadencia real: tramos de postura sentada un grado más fáciles (rectas regular, curva y hielo baja)**

| Estrategia | Distancia en 115 s (m) | vs respetar | Postura correcta | Pérdida media | Fuera de postura (s) | Transiciones a tiempo | Reacción media (s) |
|---|---|---|---|---|---|---|---|
| Siempre sentada | 487,8 | -11,4 % | 71 % | 11,4 % | 33,0 | 4/7 | 0,0 |
| Siempre de pie | 557,8 | 1,3 % | 51 % | 4,2 % | 56,0 | 3/7 | 0,0 |
| Respeta las posturas | 550,5 | 0,0 % | 100 % | 0,0 % | 0,0 | 7/7 | 0,0 |
| Transiciones 3 s tarde | 543,3 | -1,3 % | 95 % | 1,7 % | 6,0 | 1/7 | 2,6 |

**Variante D03-a con cadencia natural (80 / 53)**

| Estrategia | Distancia en 115 s (m) | vs respetar | Postura correcta | Pérdida media | Fuera de postura (s) | Transiciones a tiempo | Reacción media (s) |
|---|---|---|---|---|---|---|---|
| Siempre sentada | 487,6 | -12,7 % | 71 % | 11,4 % | 33,0 | 4/7 | 0,0 |
| Siempre de pie | 549,4 | -1,6 % | 51 % | 4,2 % | 56,0 | 3/7 | 0,0 |
| Respeta las posturas | 558,6 | 0,0 % | 100 % | 0,0 % | 0,0 | 7/7 | 0,0 |
| Transiciones 3 s tarde | 550,4 | -1,5 % | 95 % | 1,7 % | 6,0 | 1/7 | 2,6 |


## D02 · Tolerancia: pérdida de distancia frente a respetar a tiempo, según el retraso al cambiar de postura (D03)

_Tipo: sintética_

| Tolerancia | Retraso 0,5 s | Retraso 1,5 s | Retraso 2,5 s | Retraso 3,5 s |
|---|---|---|---|---|
| 1 s | 0,0 % | -1,0 % | -2,4 % | -3,8 % |
| 2 s | 0,0 % | -0,1 % | -1,1 % | -2,5 % |
| 3 s | 0,0 % | -0,1 % | -0,2 % | -1,2 % |

En la sesión 1, el hueco indeterminado al cambiar de postura fue de 0,15 s de mediana (máx. 0,91 s); la cámara retiene la última postura 1.5 s.

## E01 · Superficies con la misma entrada (sentada 80 rpm, N2, neutral, desde parado, 300 m)

_Tipo: sintética_

| Superficie | Agarre | Rodadura (m/s²) | V estable (km/h) | Llega al 90 % (s) | 300 m (s) | Subida 8 % de pie 53 rpm (km/h) |
|---|---|---|---|---|---|---|
| Tierra firme | 1,00 | 0,18 | 19,6 | 6,7 | 58,4 | 16,6 |
| Hierba | 0,90 | 0,28 | 17,5 | 7,5 | 65,3 | 13,9 |
| Arena | 0,75 | 0,45 | 13,6 | 9,7 | 84,1 | 7,9 |
| Barro | 0,70 | 0,60 | 10,7 | 12,4 | 107,0 | atascada |
| Hielo | 0,60 | 0,08 | 15,4 | 8,5 | 74,0 | 10,4 |
| Nieve profunda | 0,70 | 0,55 | 11,4 | 11,6 | 100,1 | 2,3 |


## E02 · Equipos homogéneos (titán: curva titán, vel 0,3, tracción 0,8 · errante: 0,5/0,5 · velocista: 0,8/0,3), respetando posturas

_Tipo: sintética_

| Hipótesis B03 | Circuito | Medida | Titanes | Errantes | Velocistas | Mejor |
|---|---|---|---|---|---|---|
| H1 | Llano (tierra 600 m) | tiempo (s) | 164,7 | 113,7 | 109,8 | velocista |
| H1 | Ascenso (tierra 8 %, 400 m, de pie) | tiempo (s) | 127,1 | 80,9 | 85,9 | errante |
| H1 | Alta resistencia (arena + barro) | tiempo (s) | atascados | 159,4 | 150,6 | velocista |
| H1 | Alternancia de postura (D03) | distancia (m) | 364,6 | 556,6 | 569,1 | velocista |
| H1 | Mixto (F04 técnico) | tiempo (s) | atascados | 750,2 | 727,1 | velocista |
| H1 | Mixto con referencia de pie = 100 | tiempo (s) | atascados | 1008,6 | atascados | errante |
| H2 | Llano (tierra 600 m) | tiempo (s) | 164,7 | 113,7 | 109,8 | velocista |
| H2 | Ascenso (tierra 8 %, 400 m, de pie) | tiempo (s) | 77,0 | 115,6 | 256,3 | titan |
| H2 | Alta resistencia (arena + barro) | tiempo (s) | atascados | 159,4 | 150,6 | velocista |
| H2 | Alternancia de postura (D03) | distancia (m) | 447,4 | 497,5 | 454,0 | errante |
| H2 | Mixto (F04 técnico) | tiempo (s) | atascados | 817,0 | 946,4 | errante |
| H2 | Mixto con referencia de pie = 100 | tiempo (s) | atascados | 1008,6 | atascados | errante |

H1: curvas con cadencia relativa a la postura. H2: curvas con la referencia del tramo (100 rpm). Cadencias: sentada 80, de pie 53 (natural).

## E03 · Agilidad con transiciones 3 s tarde en D03 (resto de atributos iguales)

_Tipo: sintética_

| Configuración | Agilidad 0,2 | Agilidad 0,5 | Agilidad 0,8 |
|---|---|---|---|
| Sin hipótesis de agilidad | 548,5 m (pérdida 2,3 %) | 548,5 m (pérdida 2,3 %) | 548,5 m (pérdida 2,3 %) |
| Agilidad evita hasta 50 % de la pérdida | 549,4 m (pérdida 2,1 %) | 550,7 m (pérdida 1,7 %) | 552,0 m (pérdida 1,4 %) |


## A02-A03 · Desconexión de 10 s y pausa de 20 s (RECORRIDO-PRUEBA-02, 80 rpm sentada)

_Tipo: sintética_

| Caso | Reloj de pared (s) | Reloj de carrera (s) | Sin señal (s) | Pausa (s) | Eventos de desconexión | Velocidad antes → después (km/h) | Δ distancia final (m) |
|---|---|---|---|---|---|---|---|
| Sin cortes | 534,8 | 534,8 | 0,0 | 0,0 | 0 | 17,78 → 17,78 | 0,000 |
| Cadencia desconectada 10 s (t = 60 s) | 544,8 | 534,8 | 10,0 | 0,0 | 1 | 17,78 → 17,78 | 0,000 |
| Pausa 20 s (t = 60 s) | 554,8 | 534,8 | 0,0 | 20,0 | 0 | 17,78 → 17,78 | 0,000 |

La velocidad al reanudar es la misma que al cortar: la física y el reloj de carrera se congelan. Falta probarlo con el sensor real.

## F · Plantillas: duración estimada con las cadencias de planificación y respetando posturas

_Tipo: sintética_

| Plantilla | Modelo | Tramos | Largo | Duración estimada | Tramos con postura requerida | Niveles |
|---|---|---|---|---|---|---|
| RECORRIDO-PRUEBA | arcade-lab-0.1 | 8 | 2150 m | 7:38 | 0 | N1 N2 N3 |
| RECORRIDO-PRUEBA-02 | arcade-lab-0.2 | 9 | 2450 m | 8:42 | 1 | N1 N2 N3 |
| TECNICO-D03 | arcade-lab-0.2 | 7 | 115 s | 1:55 | 7 | N1 N2 N3 |
| NIVELES-C04 | arcade-lab-0.2 | 14 | 660 s | 11:00 | 0 | N1 N2 N3 N4 |
| F01-FUERZA | arcade-lab-0.2 | 14 | 5600 m | 18:45 | 8 | N1 N2 N3 N4 |
| F02-VELOCIDAD | arcade-lab-0.2 | 18 | 4650 m | 14:57 | 5 | N1 N2 |
| F03-RESISTENCIA | arcade-lab-0.2 | 10 | 7600 m | 25:17 | 1 | N1 N2 N3 |
| F04-TECNICO | arcade-lab-0.2 | 20 | 3730 m | 12:29 | 17 | N1 N2 N3 N4 |

