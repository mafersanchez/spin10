# Evidencia L0.2.1 (sintética)

Generada con `npm run evidencia-l021`. Datos simulados: no sustituyen la calibración real en bicicleta.

## 1. Protocolo por defecto

15 bloques, 19:45.

| Bloque | Nivel | Postura | Duración |
|---|---|---|---|
| Calentamiento | N1 | sentada | 120 s |
| CAL-01 · Cadencia natural sentada | N2 | sentada | 120 s |
| CAL-01 · Cadencia natural de pie | N2 | de pie | 60 s |
| Recuperación | N1 | sentada | 60 s |
| CAL-02 · Aceleración | N2 | sentada | 60 s |
| Recuperación | N1 | sentada | 90 s |
| CAL-03 · Velocidad sentada | N3 | sentada | 30 s |
| Recuperación | N1 | sentada | 90 s |
| CAL-04 · Velocidad de pie | N3 | de pie | 30 s |
| Recuperación | N1 | sentada | 120 s |
| CAL-05 · Fuerza sostenida | N4 | sentada | 45 s |
| CAL-06 · Pérdida por fatiga (repite CAL-02) | N2 | sentada | 60 s |
| CAL-07 · Recuperación | N1 | sentada | 120 s |
| CAL-08 · Reacción técnica | N1 | sentada | 60 s |
| Enfriamiento | N1 | sentada | 120 s |

## 2. Perfiles de dos personas sintéticas

| Atributo | A | B |
|---|---|---|
| Cadencia natural sentada (rpm) | 72 | 92 |
| Cadencia natural de pie (rpm) | 50.1 | 68.1 |
| Aceleración del pedaleo (rpm/s) | 0.6 | 0.77 |
| Velocidad sentada (cadencia alta sostenible) (rpm) | 81.9 | 103.9 |
| Velocidad de pie (cadencia alta sostenible) (rpm) | 57.8 | 79.8 |
| Fuerza sostenida relativa (cadencia en N4 ÷ natural sentada) (×) | 0.735 | 0.76 |
| Resistencia a la fatiga (pérdida de cadencia máx. tras N4) (% pérdida) | 6 | 6 |
| Recuperación (bajada de pulso en 60 s) (lpm) | 22 | 23 |
| Reacción técnica (transición de postura) (s) | 1.5 | 1.5 |
| Referencia sentada / de pie | 90 / 63 | 115 / 85 |

## 3. Equidad relativa (PP12): mismo escenario, mismas bestias, entrada equivalente

| Escenario | Intensidad | A relativo | B relativo | A absoluto | B absoluto |
|---|---|---|---|---|---|
| RECORRIDO-PRUEBA-02 | 0.9 | 9:28 | 9:28 | 9:55 | 8:22 |
| RECORRIDO-PRUEBA-02 | 1 | 8:53 | 8:53 | 9:13 | 7:52 |
| RECORRIDO-PRUEBA-02 | 1.1 | 8:25 | 8:25 | 8:40 | 7:32 |
| TECNICO-D03 | 0.9 | 1:55 | 1:55 | 1:55 | 1:55 |
| TECNICO-D03 | 1 | 1:55 | 1:55 | 1:55 | 1:55 |
| TECNICO-D03 | 1.1 | 1:55 | 1:55 | 1:55 | 1:55 |
| F01-FUERZA | 0.9 | 21:32 | 21:30 | 21:19 | 17:41 |
| F01-FUERZA | 1 | 20:07 | 20:05 | 19:42 | 16:39 |
| F01-FUERZA | 1.1 | 19:04 | 19:04 | 18:25 | 16:01 |

## 4. CAL-02 vs CAL-06 (PP03)

| Pérdida simulada | Pérdida medida (cadencia máx. robusta) | Media | Aceleración |
|---|---|---|---|
| 0 % | 0 % | 0 % | -3.3 % |
| 5 % | 5 % | -3.7 % | -26.7 % |
| 10 % | 9.9 % | -7.5 % | -51.7 % |
| 20 % | 19.8 % | -15.1 % | -98.3 % |

## 5. Robustez ante saltos del sensor (PP07)

| Saltos (×1,8) | Cadencia natural (real 80) | Máx. robusto CAL-03 (real 88) | Máximo de una sola muestra |
|---|---|---|---|
| 0 % | 80 | 88.1 | 89.5 |
| 1 % | 80 | 88.1 | 159.4 |
| 5 % | 80 | 88.1 | 161.1 |
| 10 % | 80 | 88.2 | 161.1 |

## 6. Adaptación progresiva (PP05, PP06): cadencia natural sentada vigente tras cada sesión

| Sesión | Cadencia observada | Vigente | Versión |
|---|---|---|---|
| 1 | 80 | 80 | v1 |
| 2 | 95 | 80 | v1 |
| 3 | 80 | 80 | v1 |
| 4 | 84 | 80 | v1 |
| 5 | 85 | 80 | v1 |
| 6 | 84 | 84 | v2 |
| 7 | 86 | 84 | v2 |
| 8 | 87 | 84 | v2 |
| 9 | 86 | 84 | v2 |
| 10 | 79 | 84 | v2 |
| 11 | 87 | 84 | v2 |

## 7. F01-FUERZA con un perfil de calibración completa (cadencias tipo Mafer)

- referencia sentada 98 rpm
- referencia de pie 69 rpm
- tolerancia de postura 2 s
- subidas: con intensidad muy alta te acercas al 90 % de tu velocidad en llano (variante)
- duraciones según tu evidencia (× 1): subida-1: 30 s en N3, el resto en N2; arena: 45 s en N3, el resto en N2; subida-2: N4 sin evidencia de pie → N3; subida-2: 30 s en N3, el resto en N2; barro: 45 s en N3, el resto en N2; subida-3a: 45 s en N3, el resto en N2; subida-3b: N4 sin evidencia de pie → N3; subida-3b: 30 s en N3, el resto en N2; raices: 30 s en N3, el resto en N2; subida-final: N4 sin evidencia de pie → N3; subida-final: 30 s en N3, el resto en N2
