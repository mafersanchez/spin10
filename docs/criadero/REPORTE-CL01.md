# Laboratorio de criadero CL01 · Reporte para los diseñadores

30 de diciembre de 2026 · modelo `criadero-lab-0.7` · entregables CL01-A, B y C integrados. Sustituye a los reportes anteriores: la progresión se recalibró con metas concretas y se repitieron todos los experimentos.

## Resultado principal
**Las metas de progresión se cumplen con una bestia adquirida cada 6 semanas y crías que mejoran a sus progenitores.** Mafer eligió este ritmo el 29 de diciembre. Con compras cada 3 semanas las metas también se cumplían, pero criar no servía de nada.

Son simulaciones con rutina automática y números propuestos por el desarrollo.

### Metas y resultado (3,5 sesiones por semana, 24 semillas)
| Meta | Resultado simulado |
|---|---|
| Una bestia alcanza su potencial en 12 a 14 semanas | 11 rotando con el equipo; 8 si corre siempre |
| Usando siempre las mismas, se retiran hacia la semana 16 | Primeros retiros en la 15 o 16; depende de la especie |
| Mal manejo: algunas semanas de regresión | 5 semanas por debajo de su mejor nota, caída de 7 puntos |
| Semana 26: bestias sobre nivel 70 | Mejor bestia en 79; se cumple en 24 de 24 corridas |
| Superar una carrera de nota 70 abre las legendarias | Hacia la semana 23; todas lo logran en el año (la última, en la 30) |
| Semana 52: 90 % de madurez | 95 %; se cumple en 24 de 24 corridas (la peor, 92 %) |

Mal manejo = siempre las mismas, sin criar ni campamentos. Con buen manejo también hay retrocesos: 5 semanas, caída de 5 puntos.

### Qué aporta criar (24 semillas)
| Condición | Puestos de carrera ocupados por crías | Corridas sin formación al año | Sesiones perdidas en el año |
|---|---|---|---|
| Compras cada 6 semanas, con cría | 38 % | 0 de 24 | 0 |
| Compras cada 6 semanas, sin cría | 0 % | 4 de 24 | 0 |
| Compras cada 3 semanas, con cría | 15 % | 0 de 24 | 0 |

Criar da seguridad, no más nivel: la corrida típica llega a 95 % con o sin cría, pero sin ella solo 16 de 24 alcanzan el 90 % (la peor, 66 %).

### Correr frente a campamento
Criterio de Mafer (30 de diciembre): lo aprendido en carreras de verdad debe desarrollar mucho más rápido. Hasta la 0.4 pasaba lo contrario. Niveles ganados por semana por las mismas bestias desde el mismo punto (primeras dos semanas, 3,5 sesiones por semana):

| Versión | Corriendo siempre | En campamento | Relación | Parte del desarrollo que viene del campamento |
|---|---|---|---|---|
| 0.3.1 | 1,9 | 1,5 | 1,3 | sin medir |
| 0.4 | 1,9 | 2,5 | 0,8 | 72 % |
| 0.5 | 3,2 | 0,8 | 4,0 | 34 % |
| 0.6 | 3,2 | 0,8 (juveniles, el doble) | 4,0 | 43 % |

Además, solo las competiciones dan experiencia (hasta +5 % en la nota). Dos consecuencias:
- **La bestia que corre siempre completa su desarrollo en 8 semanas.** Las que rotan con el equipo tardan 11, casi en la meta de 12 a 14.
- **El campamento tiene un papel propio desde la 0.6** (pedido de Mafer): devuelve 10 % de la vida deportiva por semana, hasta 15 % en toda la carrera de cada bestia, y rinde el doble en juveniles (1,6 niveles por semana). Con campamentos, 24 de 24 corridas llegan al 90 %; sin ellos, 21 de 24. Con un tope de 30 % el equipo aguantaba sin criar, por eso quedó en 15 %.

### Estrategias de juego (24 semillas cada una)
| Decisión | Mejor resultado | Peor resultado |
|---|---|---|
| Quién corre | Mitad mejores y mitad promesas: 95 %, 24 de 24 | Las menos gastadas: 62 %, ninguna; nunca abren las legendarias |
| Quién entrena | Juveniles y las mejores gastadas: 24 de 24 | Solo juveniles: 20 de 24 |
| Quién cría | Cualquier pareja: 24 de 24 | Nadie: 16 de 24 |
| A quién compras | Cualquier especie: 24 de 24 | A nadie: 86 %, ninguna |

- **Quién corre es la decisión que más pesa.** Repartir las carreras entre todas para que nadie se gaste es lo peor.
- **Con quién cruzas y qué especie compras casi no cambia nada.** Importa hacerlo, no elegir bien. Es el hueco de diseño más claro.
- **Nunca se pierde una carrera.** La formación se inscribe sola en la categoría que ya supera.

Tabla completa: `evidencia/estrategias.md` y `.csv`. Cada estrategia es un escenario «Historia».

### Madurez en la semana 52
**Madurez** = nivel medio de las cuatro mejores bestias frente al máximo de la escala, que es 91,4 y no 100, porque la compensación entre atributos opuestos resta. Es una definición del desarrollo, pendiente de confirmar.

Frenaba el entrenamiento, no el potencial. Qué pasa al cambiar un solo valor (24 semillas):

| Condición | Madurez típica | Llegan al 90 % |
|---|---|---|
| Valores actuales | 95 % | 24 de 24 |
| Ganancia por sesión 0,8 | 85 % | 4 de 24 |
| Desarrollo general libre 90 % | 91 % | 20 de 24 |
| Desarrollo general libre 80 % | 84 % | 0 de 24 |
| Desarrollo general libre 70 % | 76 % | 0 de 24 |
| Tope de mejora 88 | 93 % | 24 de 24 |
| Sin campamentos | 94 % | 21 de 24 |

### Administradores de crianza
Las carreras son el centro del juego y el criadero es secundario (Mafer, 30 de diciembre). La persona elige un administrador y él decide quién corre, quién entrena, quién cría, qué se compra y a quién van los puntos. Se puede cambiar en cualquier momento. Mediana de 24 corridas:

| Administrador | Madurez sem. 26 | sem. 52 | Legendarias | Mayor caída | Bestias sobre nivel 70 al año |
|---|---|---|---|---|---|
| Equilibrado | 81 % | 95 % | semana 23 | 2 puntos | 9 |
| Competitivo | 81 % | 93 % | semana 18 | 7 puntos | 4 |
| Cantera | 81 % | 92 % | semana 37 | 0 puntos | 16 |
| Linaje | 83 % | 93 % | semana 21 | 3 puntos | 6 |

- **Criterio para la versión final (Mafer, 30 de diciembre): dos niveles.** En la pestaña general solo se escoge el estilo. Quien lo prefiera puede entrar a un segundo nivel y personalizar las decisiones.
- Linaje tiene una regla propia: sus crías recortan 50 % de la distancia al tope, en vez de 30 %. Sin ella terminaba en 86 % y ningún motivo llevaba a elegirlo.
- El equilibrado es el más seguro. Para que los otros tienten hace falta que el juego premie lo suyo: legendarias pronto, un equipo profundo o una familia propia.

## Otros hallazgos
1. **Un criadero cerrado avanza, pero más lento.** Con crías que mejoran, sin compras llega a 71 % de madurez en la semana 26 y 86 % al año. Todas abren las legendarias, hacia la semana 34.
2. **El retiro deja 30 puntos** (decisión de Mafer; antes 8). Suben 4,3 niveles a la bestia elegida, frente a 1,1 con 8. El equipo casi no cambia: la nota al año es 90 en ambos casos (24 semillas).
3. **La mejora se agota.** Las compras tienen un tope de 94 de potencial, y la escala permite 91,4. Se acercan a él hacia el año. Después, solo las legendarias dan algo nuevo.
4. **La población no tiene freno.** En el escenario objetivo hay más de 80 activas al año. Falta una salida: vender, ceder o una capacidad máxima.
5. **La frecuencia de ejercicio decide el ritmo.** Con 2 sesiones por semana todas abren las legendarias, hacia la semana 29, y 8 de 24 llegan al 90 % de madurez.
6. **La vida deportiva sostiene la renovación.** Con vida 120 la nota al año sube a 91,7; con vida 35 se queda en 71,7.
7. **Riesgo, estabilidad y parentesco casi no mueven el resultado.**
8. **La alteración pierde sentido** si las compras ya mejoran solas: tres años alterando no suben la nota.

Los puntos 6, 7 y 8 se midieron con compras cada 3 semanas. Tabla completa: `evidencia/experimentos.md` y `.csv`.

## Decisiones que necesitamos
1. ¿Qué hace que importe a quién cruzas y qué especie compras? Hoy da casi igual. Opciones: que las carreras pidan perfiles distintos por temporada, o que la afinidad de terreno afecte la nota.
2. ¿Qué premio da criar, además de no quedarse sin equipo? Con compras cada 3 semanas, criar no mejora el resultado.
3. ¿Cómo se paga el desarrollo de una cría? Opciones para probar: entrenar a toda la base con cada sesión o puntos que crezcan con el criadero. Que nazca más desarrollada, por sí solo, no cambió nada.
4. ¿Qué hace el jugador con las bestias que sobran?
5. Con menos de cuatro disponibles, ¿se omite la sesión (así está hoy, según la especificación) o se permite un programa libre con menos?
6. ¿El programa libre desgasta la vida deportiva? Propuse la mitad.
7. ¿La muestra se gasta al nacer la cría o al intentar? Está al nacer, como recomienda el GDD.
8. ¿La segunda semana de la gestación natural ocupa plaza asistida? Supuse que no.
9. ¿Hay sexos? Los documentos no lo dicen; hoy cualquier pareja compatible cría.
10. ¿Qué viene después de las legendarias? La categoría más alta pide 70.
11. ¿Qué gana el jugador al superar una categoría más alta? Hoy el laboratorio solo registra el resultado.
12. ¿Cuándo leerá el Race Lab los siete atributos? Hoy cuatro no cambian los tiempos.

## Lo que cambié o interpreté
- **Puntos de retiro solo con media vida usada.** Sin ese límite convendría criar y retirar bestias sin correr.
- **Legendarias = excepcionales del GDD.** Se abren por mérito, ya no por infraestructura.
- **Categorías a 20, 30, 40, 50, 60 y 70.** Las bestias empiezan con nota 25 y la dificultad por defecto pedía 40: no se podía ganar durante semanas. Ahora las cuatro primeras superan la categoría 1. La especificación pide dificultad fija, y lo sigue siendo: lo que se elige es en cuál inscribirse.
- **Sin costes.** El campamento gastaba los puntos ganados al correr. Se quitó: este laboratorio no simula economía. La ganancia del campamento es ahora de 0,8 puntos por día y crece con el potencial de la bestia, igual que correr. La rutina manda primero a las de mayor potencial visible.
- **Juveniles en campamento.** Lo permití como propuesta; los documentos no lo aclaran.
- **Puntos repartidos solos** al terminar cada carrera, para evitar microgestión.
- **Azar por motivo** en lugar de una sola secuencia: así una comparación A/B mide el factor y no la suerte.
- **«Mejores maduras»** como medida principal: cuenta a las bloqueadas unos días por cría. Con solo las disponibles, la crianza salía peor por el día en que se toma la foto.
- **El daño por parentesco no se hereda**, para no castigarlo en cada generación.
- **Catálogo provisional** de 24 especies (8/8/5/3) con nombres, rangos, vidas y maduración inventados para la prueba. Todo se edita.
- **Matriz de compatibilidad** propuesta. Los Quitinomorfos no cruzan con Teramorfos ni Velomorfos, para probar casos de 0 %.

## Pruebas
45 pruebas del criadero pasan: 32 controladas (también se ejecutan desde la página) y 13 de catálogo, archivos, asistente y puente con el Race Lab. Siguen pasando las 54 del laboratorio de carreras. La página se probó en Chromium a tamaños de tablet y teléfono; falta abrirla en la tablet real.
