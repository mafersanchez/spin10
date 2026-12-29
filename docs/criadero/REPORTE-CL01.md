# Laboratorio de criadero CL01 · Reporte para los diseñadores

29 de diciembre de 2026 · modelo `criadero-lab-0.2` · entregables CL01-A, B y C integrados. Sustituye al reporte del 28 de diciembre: tras la primera prueba de uso cambiaron varias reglas propuestas y se repitieron todos los experimentos.

## Resultado principal
Con los valores propuestos, **el equipo se estanca hacia la semana 12 y criar no cambia eso durante el primer año**. La nota pasa de 25 a 43 en doce semanas y en las cuarenta siguientes solo sube a 46. Se queda en la categoría 3 de 6.

Son simulaciones con rutina automática (12 semillas, 52 semanas, 3 sesiones por semana, perfil fuerza). Una persona que elija mejor puede obtener más. Los números de especies y ganancias son propuestos por el desarrollo, no aprobados.

| Condición | Nota sem. 12 | Nota sem. 52 | Potencial de las 4 mejores | Activas |
|---|---|---|---|---|
| Solo compras | 43,5 | 45,3 | 58,9 | 36 |
| Compras y un cruce asistido por semana | 43,4 | 45,9 | 60,3 | 82 |
| Lo mismo, con ajuste conjunto* | 46,1 | 46,4 | 61,5 | 82 |
| Solo compras, con ajuste conjunto* | 47,6 | 51,2 | 59,0 | 35 |

\* Doble variedad genética, rango visible casi exacto, crías que nacen al 50 % de su desarrollo y ganancia por sesión doble.

Hay dos causas. El potencial de las bestias comunes ronda 60 y la cría lo sube apenas uno o dos puntos al año. Y cada cría reparte las mismas sesiones entre más bestias: con el ajuste conjunto, criar deja peor equipo que no criar.

## Otros hallazgos
1. **Cuatro bestias no alcanzan.** Sin compras ni crianza asistida, el jugador se queda sin formación antes de la semana 26 y pierde unas 73 sesiones en el año. La reproducción natural no lo rescata: pide 7 días sin correr y las cuatro corren siempre.
2. **La población no tiene freno.** Con una plaza asistida hay unas 82 activas al año y 260 a los tres años. Falta una salida: vender, ceder o una capacidad máxima.
3. **El límite de desarrollo pesa más que la genética.** Subir el desarrollo libre de 70 % a 85 % lleva la nota de 45,9 a 52,2 y alcanza la categoría 4; bajarlo a 50 % la deja en 34,9. Es la palanca más fuerte contra el estancamiento.
4. **Concentrar los puntos crea especialistas.** Dar los puntos a la de mejor futuro en fuerza sube fuerza a 52,5, pero la media de los cuatro perfiles queda igual (45,3 frente a 44,6). Es una decisión con sentido, no una trampa.
5. **La alteración no se dispara.** Tres años alterando cada cruce suben el potencial de 62,4 a 64,5. Sin compensación y con márgenes amplios llega a 69,3. La prueba extrema de 200 generaciones nunca pasa el techo.
6. **Las raras y excepcionales dominan.** Con sus mercados abiertos, el potencial llega a 77,9 a los tres años y la nota a 58,4, contra 47,6 criando comunes. Comprar supera a criar.
7. **La vida deportiva sí se nota** si es corta: vida 35 deja la nota en 40,7; entre 70 y 120 casi no cambia.
8. **Riesgo, estabilidad y parentesco casi no mueven el resultado.** Un criadero cerrado que busca parientes llega a F 0,47 y termina igual, con o sin riesgo por parentesco. Si deben importar, hay que subirlos.
9. **Los campamentos no cambian el resultado del equipo**, aun gratis (45,9 con y sin ellos). Sirven para que una juvenil no espere sin hacer nada.

Tabla completa: `evidencia/experimentos.md` y `.csv`.

## Decisiones que necesitamos
1. ¿Cómo se paga el desarrollo de una cría? Opciones para probar: entrenar a toda la base con cada sesión o puntos que crezcan con el criadero. Que nazca más desarrollada, por sí solo, no cambió nada.
2. ¿Qué hace el jugador con las bestias que sobran?
3. Con menos de cuatro disponibles, ¿se omite la sesión (así está hoy, según la especificación) o se permite un programa libre con menos?
4. ¿El programa libre desgasta la vida deportiva? Propuse la mitad.
5. ¿La muestra se gasta al nacer la cría o al intentar? Está al nacer, como recomienda el GDD.
6. ¿La segunda semana de la gestación natural ocupa plaza asistida? Supuse que no.
7. ¿Hay sexos? Los documentos no lo dicen; hoy cualquier pareja compatible cría.
8. ¿Qué evita que el equipo se estanque tras el tercer mes? Opciones: subir el desarrollo libre, abrir las raras por progreso o crías que ganen más potencial.
9. ¿Qué gana el jugador al superar una categoría más alta? Hoy el laboratorio solo registra el resultado.
10. ¿Cuándo leerá el Race Lab los siete atributos? Hoy cuatro no cambian los tiempos.

## Lo que cambié o interpreté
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
32 pruebas del criadero pasan: 23 controladas (también se ejecutan desde la página) y 9 de catálogo, archivos, asistente y puente con el Race Lab. Siguen pasando las 54 del laboratorio de carreras. La página se probó en Chromium a tamaños de tablet y teléfono; falta abrirla en la tablet real.
