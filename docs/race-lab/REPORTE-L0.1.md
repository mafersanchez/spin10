# Reporte de entrega · Race Lab L0.1

Fecha: 21-dic-2026 · Modelo: arcade-lab-0.1 · Rama: `claude/project-thread-p44j0t`

## 1. Qué se implementó y qué no

**Implementado:** E1 motor y pruebas; E2 editor (plantillas T01–T05, crear, clonar, renombrar, restablecer con aviso, tramos por tiempo o vueltas, reordenar, equipo de 4–6 con curvas por puntos y presets, parámetros con rango, valor por defecto y restablecer); E3 comparación A/B (duplicar A→B, lista de diferencias, Δ y Δ %, tramos comparables por id), gráficos de distancia, velocidad, aceleración y propulsión/resistencias contra el tiempo, tabla por tramo, exportar/importar JSON y CSV; fuente en vivo con los sensores y la cámara existentes; registro, biblioteca, reproducción y A/B sobre una misma grabación; aviso cuando el escenario cambia después de ejecutar.

**Excluido (fuera de L0.1):** render 2.5D, arte, sonido, energía, fatiga, experiencia, equipamiento, rivales, premios, eventos, genética, cuentas, backend. Control 8BitDo: backlog por decisión de Mafer.

**Añadido fuera del brief:** simulador de sensores para probar sin bicicleta (marcado como demo) y verificación automática de reproducción al terminar cada registro en vivo.

## 2. Ejecución y decisiones de ingeniería

Ver `docs/race-lab/README.md`. Resumen: página estática `lab.html` con módulos ES sin compilación (igual que el resto de Spin 10, se publica en Vercel sin pasos extra); núcleo puro en `lab/motor.js` probado con `node:test`; IndexedDB para grabaciones.

## 3. Pruebas

| Prueba | Estado | Evidencia |
|---|---|---|
| Fixtures T01–T05 (25 casos × distancia, velocidad final, vueltas, tiempo) | 100/100 aprobadas | `evidencia/T01-T05-tabla.md` |
| Relaciones T01–T05 (terreno, escalada, pendiente estricta, inercia, saturación) | Aprobadas | `npm test` |
| Repetición exacta, entrada no mutada, pasos finitos y acotados, subpaso parcial | Aprobadas | `npm test` |
| Validación (curva no ordenada, id repetido, 3 y 7 bestias, referenceRpm 0, duración ≤ 0, postura incompatible, no finitos, > 3600 s) | Aprobadas | `npm test` |
| UI: cambiar pendiente y ejecutar; exportar JSON/CSV y leerlos; importar y obtener el mismo resultado; errores junto al campo bloquean la ejecución | Aprobadas en Chromium de escritorio (1280×800 y 1024×700) | prueba automatizada con Playwright |
| LIVE-02 / LIVE-03 / REPLAY-01 / REPLAY-02 con grabaciones sintéticas | Aprobadas | `npm test` |
| Sesión en vivo con el simulador (pausa, 5 s sin señal, A y B en paralelo, guardar, reproducir) | Aprobada en Chromium de escritorio | prueba automatizada |
| **LIVE-01 / 02 / 03 y REPLAY-01 con la bici real en la tablet** | **No realizadas todavía** | Necesitan a Mafer con la tablet |

Valores con tolerancia: las vueltas se comparan con ±0,001 porque la tabla del brief las da con 3 decimales (18,333); el cálculo interno no redondea.

## 4. Cambios e interpretaciones del brief que necesitan visto bueno

1. **Giro con la cabeza, no con los hombros** (aprobado por Mafer el 20-dic). En las pruebas los hombros salían del cuadro. GDD §04 y Dossier deberían decir "cabeza".
2. **Escenarios de los fixtures reconstruidos.** El archivo de fixtures ya no se usará; los escenarios salieron del brief. T02-zero no estaba descrito: la única combinación que da 7,074 m es ascenso 10 % con velocidad inicial 4 m/s. Propuesta: que la próxima versión del brief incluya la definición de cada caso.
3. **Contingencia congela el reloj de carrera**, igual que la pausa, pero queda registrada aparte. Alternativa: dejar correr el reloj con el trineo por inercia. Elegí congelar para no castigar fallos del sensor.
4. **`time_s` por tramo** se interpretó como la duración del tramo; además se exportan `startTime_s` y `endTime_s`.
5. **Confianza de postura**: el módulo de cámara no da una confianza propia; se define como distancia al umbral (0 a 1). Por debajo de 0,2 la postura cuenta como indeterminada (sin bono).
6. **Superficies**: el contrato solo tiene `driveFactor` y `rolling_mps2`. Para usar los terrenos del GDD (nieve, arena, hielo…) falta una tabla de valores aprobada; no inventé ninguno.

7. **Recorridos por distancia, terrenos con nombre y curvas visuales** (pedido de Mafer para probar la experiencia). Los valores de cada terreno son una propuesta mía y necesitan aprobación.
8. **El nivel no cambia la velocidad.** En L0.1 el nivel solo se registra (no hay medidor de resistencia). Si un terreno pide "sube a N3", subirlo no ayuda en el juego; normalmente bajará la cadencia y el trineo irá aún más lento. Hay que decidir si eso es lo deseado o si el nivel declarado debe tener efecto.

## 5. Limitaciones y riesgos conocidos

- **Cadencia en cero vs. sin señal**: el modelo distingue "0 rpm válido" solo si el sensor sigue enviando paquetes al dejar de pedalear. Si el Wahoo CADENCE deja de transmitir, un frenazo largo se verá como contingencia (reloj congelado). Hay que comprobarlo en la bici.
- Bluetooth solo en Chrome (Android/escritorio). La cámara y el bucle de 10 Hz juntos no se han medido en la tablet; si el navegador se va a segundo plano, Chrome reduce los temporizadores.
- La calibración de la cámara se guarda; si la tablet se mueve, hay que recalibrar.
- El nivel declarado sigue el tramo del escenario A.

## 6. Siguiente incremento propuesto

1. Sesión corta en la bici (≈ 10 min, sin esfuerzo alto) para cerrar LIVE-01/02/03 y REPLAY-01 en la tablet.
2. Decidir los puntos 3 y 6 de la sección 4.
3. Con el motor validado: prueba técnica 2.5D mínima que lea el estado de `Carrera` (brief: "Prueba técnica").
