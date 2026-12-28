# Laboratorio de criadero CL01 · Reporte para los diseñadores

28 de diciembre de 2026 · modelo `criadero-lab-0.1` · entregables CL01-A, B y C integrados.

## Resultado principal
Con los valores propuestos, **criar no compensa durante el primer año**. El límite no es la genética, sino el entrenamiento: cada cría reparte las mismas sesiones entre más bestias. La población crece mucho sin que la formación mejore.

Son simulaciones con rutina automática (12 semillas, 52 semanas, 3 sesiones por semana, perfil fuerza). Una persona que elija mejor puede obtener más. Los números de especies y ganancias son propuestos por el desarrollo, no aprobados.

| Condición | Nota de las 4 mejores | Potencial de las 4 mejores | Activas | Competiciones ganadas |
|---|---|---|---|---|
| Solo compras | 55,7 | 59,4 | 37 | 33 |
| Compras y un cruce asistido por semana | 52,5 | 60,1 | 81 | 25 |
| Lo mismo, con ajuste conjunto* | 57,2 | 61,1 | 83 | 43 |
| Solo compras, con ajuste conjunto* | 55,7 | 59,2 | 36 | 66 |

\* Doble variedad genética, rango visible casi exacto, crías que nacen al 50 % de su desarrollo y ganancia por sesión doble. Con ese ajuste la crianza ya da mejor formación, aunque todavía gana menos competiciones, porque la mitad de la formación son promesas en desarrollo.

## Otros hallazgos
1. **Cuatro bestias no alcanzan.** Sin compras ni crianza asistida, el jugador se queda sin formación antes de la semana 26 y pierde unas 73 sesiones en el año. La reproducción natural no lo rescata: pide 7 días sin correr y las cuatro corren siempre. Choca con «programa libre siempre disponible».
2. **La población no tiene freno.** Con una plaza asistida hay 81 activas al año y unas 260 a los tres años. Falta una salida: vender, ceder o una capacidad máxima.
3. **La alteración no se dispara.** Tres años alterando cada cruce suben el potencial de 62,1 a 65,8. Sin compensación y con márgenes amplios llega a 68,0. La prueba extrema de 200 generaciones nunca pasa el techo.
4. **Las excepcionales dominan.** Con mercado de raras y excepcionales abierto, el potencial llega a 77,5 a los tres años, contra 62,1 criando comunes. Cumple «muy raro alcanzarlas», pero comprar supera a criar.
5. **El desarrollo libre pesa más que la genética.** Pasar de 70 % a 85 % sube la nota de 52,5 a 56,1; bajarlo a 50 % casi impide ganar en categoría 2.
6. **La vida deportiva sí se nota.** Vida 35 deja la nota en 47,4 y vida 120 en 53,8.
7. **Riesgo y estabilidad casi no mueven el resultado.** Entre riesgo 0 y 40 % la diferencia está dentro del ruido. Son frenos de población, no decisiones.
8. **El parentesco tampoco frena.** Un criadero cerrado que busca parientes llega a F 0,47 y termina igual, con o sin riesgo por parentesco. Si debe importar, hay que subirlo.
9. **Los campamentos no ayudan** con estos costes (51,5 frente a 52,5): gastan los mismos recursos que rinden más repartidos.

Tabla completa: `evidencia/experimentos.md` y `.csv`.

## Decisiones que necesitamos
1. ¿Cómo se paga el desarrollo de una cría? Opciones para probar: nacer más desarrollada, entrenar a toda la base con cada sesión o recursos que crezcan con el criadero.
2. ¿Qué hace el jugador con las bestias que sobran?
3. Con menos de cuatro disponibles, ¿se omite la sesión (así está hoy, según la especificación) o se permite un programa libre con menos?
4. ¿El programa libre desgasta la vida deportiva? Propuse la mitad.
5. ¿La muestra se gasta al nacer la cría o al intentar? Está al nacer, como recomienda el GDD.
6. ¿La segunda semana de la gestación natural ocupa plaza asistida? Supuse que no.
7. ¿Hay sexos? Los documentos no lo dicen; hoy cualquier pareja compatible cría.
8. ¿Cuándo leerá el Race Lab los siete atributos? Hoy cuatro no cambian los tiempos.

## Lo que cambié o interpreté
- **Azar por motivo** en lugar de una sola secuencia: así una comparación A/B mide el factor y no la suerte.
- **«Mejores maduras»** como medida principal: cuenta a las bloqueadas unos días por cría. Con solo las disponibles, la crianza salía peor por el día en que se toma la foto.
- **El daño por parentesco no se hereda**, para no castigarlo en cada generación.
- **Catálogo provisional** de 24 especies (8/8/5/3) con nombres, rangos, vidas y maduración inventados para la prueba. Todo se edita.
- **Matriz de compatibilidad** propuesta. Los Quitinomorfos no cruzan con Teramorfos ni Velomorfos, para probar casos de 0 %.

## Pruebas
26 pruebas del criadero pasan: 19 controladas (también se ejecutan desde la página) y 7 de catálogo, archivos y puente con el Race Lab. Siguen pasando las 54 del laboratorio de carreras. La página se probó en Chromium a tamaños de tablet y teléfono; falta abrirla en la tablet real.
