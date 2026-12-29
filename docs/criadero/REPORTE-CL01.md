# Laboratorio de criadero CL01 · Reporte para los diseñadores

29 de diciembre de 2026 · modelo `criadero-lab-0.3.1` · entregables CL01-A, B y C integrados. Sustituye a los reportes anteriores: la progresión se recalibró con metas concretas y se repitieron todos los experimentos.

## Resultado principal
**Las metas de progresión se cumplen con una bestia adquirida cada 6 semanas y crías que mejoran a sus progenitores.** Mafer eligió este ritmo el 29 de diciembre. Con compras cada 3 semanas las metas también se cumplían, pero criar no servía de nada.

Son simulaciones con rutina automática y números propuestos por el desarrollo.

### Metas y resultado (3,5 sesiones por semana, 24 semillas)
| Meta | Resultado simulado |
|---|---|
| Una bestia alcanza su potencial en 12 a 14 semanas | 12 a 13, si corre siempre |
| Usando siempre las mismas, se retiran hacia la semana 16 | Primeros retiros en la 15 o 16; depende de la especie |
| Mal manejo: algunas semanas de regresión | 6 semanas por debajo de su mejor nota, caída de 8 puntos |
| Semana 26: bestias sobre nivel 70 | Mejor bestia en 77; se cumple en 21 de 24 corridas |
| Superar una carrera de nota 70 abre las legendarias | Hacia la semana 27; todas lo logran en el año (la última, en la 47) |

Mal manejo = siempre las mismas, sin criar ni campamentos. Con buen manejo también hay retrocesos: 5 semanas, caída de 5 puntos.

### Qué aporta criar (24 semillas)
| Condición | Puestos de carrera ocupados por crías | Corridas sin formación al año | Sesiones perdidas en el año |
|---|---|---|---|
| Compras cada 6 semanas, con cría | 38 % | 0 de 24 | 0 |
| Compras cada 6 semanas, sin cría | 0 % | 6 de 24 | 31 |
| Compras cada 3 semanas, con cría | 2 % | 0 de 24 | 0 |

Criar da continuidad, no mejor nota: mientras tiene cuatro bestias, quien solo compra saca una nota parecida o algo mayor.

## Otros hallazgos
1. **Un criadero cerrado avanza, pero más lento.** Con crías que mejoran, sin compras llega a nota 64 en la semana 26 y se queda ahí; 7 de 12 corridas abren las legendarias en el año.
2. **El retiro deja 30 puntos** (decisión de Mafer; antes 8). Suben 4,3 niveles a la bestia elegida, frente a 1,1 con 8. El equipo mejora poco: con 30, la nota al año es 74 frente a 71 con 8 (24 semillas).
3. **La mejora se agota.** Las compras tienen un tope de 88 de potencial y se acercan a él hacia el año. Después, solo las legendarias dan algo nuevo.
4. **La población no tiene freno.** En el escenario objetivo hay unas 72 activas al año. Falta una salida: vender, ceder o una capacidad máxima.
5. **La frecuencia de ejercicio decide el ritmo.** Con 2 sesiones por semana, solo 8 de 24 corridas abren las legendarias en el año.
6. **La vida deportiva sostiene la renovación.** Con vida 120 la nota al año sube a 87,6; con vida 35 se queda en 57,1.
7. **Riesgo, estabilidad y parentesco casi no mueven el resultado.**
8. **La alteración pierde sentido** si las compras ya mejoran solas: tres años alterando no suben la nota.

Los puntos 6, 7 y 8 se midieron con compras cada 3 semanas. Tabla completa: `evidencia/experimentos.md` y `.csv`.

## Decisiones que necesitamos
1. ¿Qué premio da criar, además de no quedarse sin equipo? Hoy no da mejor nota que comprar.
2. ¿Cómo se paga el desarrollo de una cría? Opciones para probar: entrenar a toda la base con cada sesión o puntos que crezcan con el criadero. Que nazca más desarrollada, por sí solo, no cambió nada.
3. ¿Qué hace el jugador con las bestias que sobran?
4. Con menos de cuatro disponibles, ¿se omite la sesión (así está hoy, según la especificación) o se permite un programa libre con menos?
5. ¿El programa libre desgasta la vida deportiva? Propuse la mitad.
6. ¿La muestra se gasta al nacer la cría o al intentar? Está al nacer, como recomienda el GDD.
7. ¿La segunda semana de la gestación natural ocupa plaza asistida? Supuse que no.
8. ¿Hay sexos? Los documentos no lo dicen; hoy cualquier pareja compatible cría.
9. ¿Qué viene después de las legendarias? La categoría más alta pide 70.
10. ¿Qué gana el jugador al superar una categoría más alta? Hoy el laboratorio solo registra el resultado.
11. ¿Cuándo leerá el Race Lab los siete atributos? Hoy cuatro no cambian los tiempos.

## Lo que cambié o interpreté
- **Puntos de retiro solo con media vida usada.** Sin ese límite convendría criar y retirar bestias sin correr.
- **Legendarias = excepcionales del GDD.** Se abren por mérito, ya no por infraestructura.
- **Categorías a 20, 30, 40, 50, 60 y 70.** Las bestias empiezan con nota 25 y la dificultad por defecto pedía 40: no se podía ganar durante semanas. Ahora las cuatro primeras superan la categoría 1. La especificación pide dificultad fija, y lo sigue siendo: lo que se elige es en cuál inscribirse.
- **Sin costes.** El campamento gastaba los puntos ganados al correr. Se quitó: este laboratorio no simula economía. La ganancia del campamento pasó de 0,6 a 1,5 puntos por día.
- **Juveniles en campamento.** Lo permití como propuesta; los documentos no lo aclaran.
- **Puntos repartidos solos** al terminar cada carrera, para evitar microgestión.
- **Azar por motivo** en lugar de una sola secuencia: así una comparación A/B mide el factor y no la suerte.
- **«Mejores maduras»** como medida principal: cuenta a las bloqueadas unos días por cría. Con solo las disponibles, la crianza salía peor por el día en que se toma la foto.
- **El daño por parentesco no se hereda**, para no castigarlo en cada generación.
- **Catálogo provisional** de 24 especies (8/8/5/3) con nombres, rangos, vidas y maduración inventados para la prueba. Todo se edita.
- **Matriz de compatibilidad** propuesta. Los Quitinomorfos no cruzan con Teramorfos ni Velomorfos, para probar casos de 0 %.

## Pruebas
37 pruebas del criadero pasan: 28 controladas (también se ejecutan desde la página) y 9 de catálogo, archivos, asistente y puente con el Race Lab. Siguen pasando las 54 del laboratorio de carreras. La página se probó en Chromium a tamaños de tablet y teléfono; falta abrirla en la tablet real.
