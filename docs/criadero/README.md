# Laboratorio de criadero · guía técnica

Página: `/criadero.html`. Modelo `criadero-lab-0.1`. Construido a partir de *Laboratorio de criadero · Especificación funcional v0.1* y *GDD · Criadero y sistema biológico v0.1* (28-dic-2026).

**Objetivo:** comprobar si crecer, entrenar, elegir, reproducir, especializar y renovar bestias produce decisiones valiosas durante meses. Es un instrumento para medir reglas, no el juego.

## Uso rápido
1. **Escenario**: elige uno listo o cambia parámetros. Cada uno dice si es *Acuerdo* (GDD), *Referencia* (valor de prueba de los documentos) o *Propuesta* (lo puso el desarrollo).
2. **Avanzar**: con *Rutina automática* se hacen solas las sesiones, compras y cruces del escenario; sin ella solo pasa el tiempo (y la reproducción natural). *Simular carrera* no avanza días.
3. **Criadero, Carrera, Reproducción, Entrenamiento y Acceso genético**: acciones manuales, que se pueden mezclar con la rutina.
4. **Analítica** y **Comparar A/B**: una corrida, o dos escenarios con las mismas semillas.
5. **Exportar y pruebas**: archivos y las 19 pruebas controladas.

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
- **Día.** Orden: nacimientos y resolución de cruces, madurez, regreso de campamento, liberaciones, adquisiciones, carrera, natural, asistida, campamento automático, foto semanal. Un bloqueo iniciado el día *d* por *n* días libera en *d+n*.
- **Azar.** Cada sorteo depende de la semilla y de su motivo (por ejemplo, «cruce 12, herencia»). Al cambiar un parámetro, los sorteos no relacionados siguen iguales.
- **Potencial.** Cada atributo es la media de 4 pares de componentes (0–100). La cría recibe uno de cada par de cada fuente, con una variación `dispersión × (1 + (100 − estabilidad)/50)`. Mutación: cada componente puede cambiar con distribución normal.
- **Orden de la cría.** Herencia → mutación → parentesco y riesgo → alteración → límites. Se guardan todos los pasos.
- **Parentesco.** Coeficiente de Wright (hermanos 0,25). Probabilidad de daño = `2 × F`. El daño es del individuo y no se hereda, para no castigar dos veces la misma causa.
- **Alteración.** Hasta +15 % en un atributo; con 50 % de probabilidad, −10 a −20 % en otros dos. Es hereditaria; lo que recorta el techo no queda oculto en los genes.
- **Límites.** Techo = media de los máximos de sus especies + envolvente híbrida × (mejor máximo − media) + margen, hasta 100. Compensación: lo que pase de 75 en un atributo resta 40 % a su opuesto (fuerza–velocidad, resistencia–aceleración, energía–agilidad).
- **Éxito de un cruce.** Compatibilidad × viabilidad de la fuente menos estable. Viabilidad suave `1/(1+e^(−(estabilidad−45)/11))` o por bandas. El riesgo de gestación se sortea aparte: pérdida, retraso, daño o nada.
- **Desarrollo.** Libre hasta 70 % del potencial; por encima gasta un presupuesto común (40 % del tramo avanzado). Nunca quita puntos.
- **Carrera.** Nota = media de (atributos × pesos del perfil) × experiencia (hasta +5 %) × ejecución. La categoría pide una nota fija. Carga = intensidad × duración/30 min; el programa libre gasta la mitad.
- **Rango visible.** La rutina automática elige con el centro del rango visible, no con el valor real.

## Archivos
`criadero/catalogo.js` (especies y parámetros), `genetica.js`, `motor.js` (reloj y acciones), `comparar.js`, `exportar.js`, `carreras.js` (puente con el Race Lab), `validacion.js`, `graficas.js`, `app.js`. Los siete primeros no usan el navegador.

## Limitaciones
- El simulador exploratorio v0.1 no se recibió. El importador reconoce nombres de parámetros probables y muestra los que no entiende; falta probarlo con un archivo real.
- El Race Lab hoy solo lee velocidad, fuerza y cadencia (agilidad, solo con su hipótesis E03). Aceleración, energía, resistencia y recuperación no cambian sus tiempos.
- La afinidad de terreno se hereda y se muestra, pero no afecta la nota.
- No hay sexos: los documentos no los mencionan, así que cualquier pareja compatible puede criar.
