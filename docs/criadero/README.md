# Laboratorio de criadero · guía técnica

Página: `/criadero.html`. Modelo `criadero-lab-0.7`. Construido a partir de *Laboratorio de criadero · Especificación funcional v0.1* y *GDD · Criadero y sistema biológico v0.1* (28-dic-2026).

**Objetivo:** comprobar si crecer, entrenar, elegir, reproducir, especializar y renovar bestias produce decisiones valiosas durante meses. Es un instrumento para medir reglas, no el juego.

## Uso rápido
1. **Escenario**: elige uno listo o cambia parámetros. Cada uno dice si es *Acuerdo* (GDD), *Referencia* (valor de prueba de los documentos) o *Propuesta* (lo puso el desarrollo).
2. **Avanzar**: con *Rutina automática* se hacen solas las sesiones, los cruces y los campamentos del escenario; sin ella solo pasa el tiempo. El regalo, las compras programadas y la reproducción natural ocurren en los dos casos. *Simular carrera* no avanza días.
3. **Qué puedes hacer ahora** (arriba en Criadero): recomendaciones del día con botón para preparar la carrera, el cruce o el campamento. Solo usa lo que ve el jugador.
4. **Criadero, Carrera, Reproducción, Entrenamiento y Acceso genético**: acciones manuales, que se pueden mezclar con la rutina.
5. **Analítica** y **Comparar A/B**: una corrida, o dos escenarios con las mismas semillas.
6. **Exportar y pruebas**: archivos y las 28 pruebas controladas.

La corrida se guarda en el dispositivo. `npm test` corre todas las pruebas; `npm run experimentos-criadero` regenera `evidencia/`.

## Archivos que exporta
| Archivo | Contenido |
|---|---|
| Reporte `.md` | Condiciones distintas de las de por defecto, evolución y mejores bestias |
| Corrida `.json` (`chimera-criadero-resultado-v1`) | Versión, semilla, configuración inicial y final, estado inicial, acciones, individuos, muestras, cruces con sorteos y pasos intermedios, campamentos, carreras, eventos, serie semanal e individuos por semana |
| Serie semanal `.csv` | Una fila por semana |
| Individuos por semana `.csv` | Una fila por bestia y semana: siete atributos actuales y potenciales, estado, carga |
| Cruces `.csv` | Riesgo, resultado y potencial tras cada paso |
| Comparación `.md`, `.csv`, `.json` | Media y percentiles 10 y 90 por semana |
| Escenario `.json` (`chimera-criadero-config-v1`) | Solo los parámetros |

Al importar una corrida no se copian los datos: se vuelve a calcular desde la semilla y las acciones, y se avisa si no coincide. CSV con coma, punto decimal y UTF-8.

## Reglas del modelo
- **Día.** Orden: nacimientos y resolución de cruces, madurez, regreso de campamento, liberaciones, llegadas (regalo y compras), carrera, natural, asistida, campamento automático, foto semanal. Un bloqueo iniciado el día *d* por *n* días libera en *d+n*.
- **Azar.** Cada sorteo depende de la semilla y de su motivo (por ejemplo, «cruce 12, herencia»). Al cambiar un parámetro, los sorteos no relacionados siguen iguales.
- **Potencial.** Cada atributo es la media de 4 pares de componentes (0–100). La cría recibe uno de cada par de cada fuente, con una variación `dispersión × (1 + (100 − estabilidad)/50)`. Mutación: cada componente puede cambiar con distribución normal.
- **Orden de la cría.** Herencia → mutación → parentesco y riesgo → alteración → límites. Se guardan todos los pasos.
- **Parentesco.** Coeficiente de Wright (hermanos 0,25). Probabilidad de daño = `2 × F`. El daño es del individuo y no se hereda, para no castigar dos veces la misma causa.
- **Alteración.** Hasta +15 % en un atributo; con 50 % de probabilidad, −10 a −20 % en otros dos. Es hereditaria; lo que recorta el techo no queda oculto en los genes.
- **Límites.** Techo = media de los máximos de sus especies + envolvente híbrida × (mejor máximo − media) + margen, hasta 100. Compensación: lo que pase de 75 en un atributo resta 40 % a su opuesto (fuerza–velocidad, resistencia–aceleración, energía–agilidad).
- **Éxito de un cruce.** Compatibilidad × viabilidad de la fuente menos estable. Viabilidad suave `1/(1+e^(−(estabilidad−45)/11))` o por bandas. El riesgo de gestación se sortea aparte: pérdida, retraso, daño o nada.
- **Desarrollo.** Libre hasta 95 % del potencial; lo que se gana por correr crece con el potencial de la bestia, así todas tardan parecido; por encima gasta un presupuesto común (40 % del tramo avanzado). Nunca quita puntos.
- **Puntos de entrenamiento.** Cada sesión da puntos además de lo que mejora cada bestia por correr. Se reparten solos al terminar la carrera entre las que corrieron: primero su desarrollo general, después la carrera en la que cada una más promete. También se puede dar todo a la de mejor futuro, a la menos desarrollada, o repartir a mano. No se gastan en nada más.
- **Adquisiciones crecientes.** Cada bestia adquirida tiene más potencial que todas las anteriores: `anterior + mejora × (tope − anterior)`, con mejora 30 % en el escenario objetivo (25 % por defecto) y tope 94 (100 para legendarias). Se suben por igual sus componentes, así conserva el perfil de su especie. El techo de su descendencia sube lo mismo.
- **Vida deportiva.** La de su especie × 0,65: con 3,5 sesiones por semana, la que corre siempre se retira hacia la semana 16.
- **Retiro.** Deja 30 puntos para la bestia que elija el jugador (lo que no le quepa queda para otra), si la retirada usó al menos la mitad de su vida deportiva (así no conviene criar y retirar solo por los puntos).
- **Legendarias.** Son las que el GDD llama excepcionales. Se desbloquean al superar una carrera de nota 70; desde ahí la siguiente llegada programada es una de ellas.
- **Madurez.** Nivel medio de las mejores bestias (tantas como lleva una formación) frente al máximo de la escala: 91,4 con los valores actuales, porque la compensación entre opuestos resta.
- **Campamento.** Gratis, de 7 a 21 días. Da 0,8 puntos por día a una bestia de potencial 50; crece con el potencial y se duplica si es juvenil. Devuelve 10 % de la vida deportiva por semana, solo de la ya gastada y hasta 15 % en toda su carrera. La rutina manda juveniles y luego a las mejores que ya gastaron al menos el 40 % de su vida. Pueden ir juveniles; mientras está fuera, la bestia no corre ni cría.
- **Carrera.** Nota = media de (atributos × pesos del perfil) × experiencia (hasta +5 %) × ejecución. Cada categoría pide una nota fija (20, 30, 40, 50, 60, 70); por defecto la formación se inscribe en la más alta que supera. Carga = intensidad × duración/30 min; el programa libre gasta la mitad.
- **Rango visible.** La rutina automática elige con el centro del rango visible, no con el valor real.

## Archivos
`criadero/catalogo.js` (especies y parámetros), `genetica.js`, `motor.js` (reloj y acciones), `asistente.js` (recomendaciones), `comparar.js`, `exportar.js`, `carreras.js` (puente con el Race Lab), `validacion.js`, `graficas.js`, `app.js`. Los ocho primeros no usan el navegador.

## Cambios de la 0.1 a la 0.2
Tras la primera prueba de uso: categorías recalibradas, llegadas independientes de la rutina, campamento sin coste y abierto a juveniles, reparto automático de puntos, motivos y fechas cuando una bestia no está disponible, y asistente. Las corridas guardadas en 0.1 conservan sus condiciones y empiezan de cero; los valores por defecto antiguos pasan a los nuevos. Las cifras de la 0.1 no son comparables con las de la 0.2.

## Cambios de la 0.2 a la 0.3
Progresión pedida por Mafer: 3,5 sesiones por semana, potencial completo en 12 a 14 semanas, retiro hacia la 16 y nivel 70 en la 26, con las cuatro mecánicas de arriba. Escenarios nuevos: *Progresión objetivo* (compras cada 6 semanas y crías que recortan parte de la distancia entre sus progenitores y el tope) y *Compras cada 3 semanas*, para comparar. La prueba T28 vigila las metas.

## Cambios de la 0.3.1 a la 0.4
Meta nueva de Mafer: 90 % de madurez en la semana 52. Desarrollo libre de 90 a 95 %, campamento de 1,5 a 2,5 puntos por día y proporcional al potencial, tope de mejora de 88 a 94. En *Progresión objetivo*, la mejora de compras baja de 45 a 30 % y la de crías de 50 a 30 %, para que la subida dure todo el año. La página muestra la madurez y T28 también la vigila. Las corridas guardadas conservan lo que se cambió a mano y empiezan de cero.

## Cambios de la 0.4 a la 0.5
Correr desarrolla unas 4 veces más que el campamento (antes, 0,8 veces): ganancia por sesión de 0,8 a 1,6 y campamento de 2,5 a 0,8 puntos por día. La prueba T29 vigila que sea al menos el triple. En Entrenamiento se ve cuánto ganaría la misma bestia corriendo. T28 mide ahora el desarrollo de la que corre siempre (7 a 11 semanas).

## Cambios de la 0.5 a la 0.6
Campamento con recuperación de vida deportiva y bono de juvenil. Políticas nuevas: a quién envía la rutina a campamento y qué especie llega al comprar. Siete escenarios «Historia», uno por estrategia, y `npm run estrategias-criadero`, que las compara. Pruebas T30 y T31.

## Cambios de la 0.6 a la 0.7
Cuatro administradores de crianza (`ADMINISTRADORES` en `catalogo.js`): cada uno fija todas las decisiones. La página abre en «Mi criadero», una vista simple con un botón para correr la próxima carrera, lo que mejoró cada bestia y las novedades (`criadero/diario.js`). El resto de las pestañas está en «Abrir laboratorio completo». En el escenario objetivo los puntos de retiro ahora los reparte el administrador. Pruebas T32 y `tests/administradores.test.mjs`.

## Limitaciones
- El simulador exploratorio v0.1 no se recibió. El importador reconoce nombres de parámetros probables y muestra los que no entiende; falta probarlo con un archivo real.
- El Race Lab hoy solo lee velocidad, fuerza y cadencia (agilidad, solo con su hipótesis E03). Aceleración, energía, resistencia y recuperación no cambian sus tiempos.
- La afinidad de terreno se hereda y se muestra, pero no afecta la nota.
- No hay sexos: los documentos no los mencionan, así que cualquier pareja compatible puede criar.
