# Experimentos del laboratorio de criadero

Modelo criadero-lab-0.4. Generado con `npm run experimentos-criadero`. Rutina automática, objetivo perfil fuerza, 12 semillas por fila (6 en tres años). Salvo lo que dice cada fila: 3,5 sesiones por semana, regalo en la semana 1, una compra cada 3 semanas y una plaza asistida.

Nota = media de las cuatro mejores maduras en el perfil fuerza. Potencial = media de las cuatro con más potencial en ese perfil. Categoría = la más alta que supera esa nota (media). "(n/12)" = corridas que aún tenían cuatro bestias maduras.

## Progresión objetivo

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Buen manejo: rota, cría y campamentos | 56,3 | 75,4 | 88,5 | 88,1 | 55,7 | 90,6 | 77,3 | 0,0 | 6,0 | 76,6 | 1,00 | 0,067 | 79,9 | 6,0 |
| Buen manejo, sin ninguna cría | 53,0 | 73,3 (9/12) | 82,9 (10/12) | 82,7 (10/12) | 55,7 | 90,2 | 3,9 | 25,7 | 6,0 (10/12) | 81,4 | 1,00 | 0,000 | 83,6 | 0,0 |
| Siempre las mismas, con cría y campamentos | 54,9 | 71,6 | 82,3 | 82,0 | 55,7 | 90,6 | 69,5 | 0,0 | 6,0 | 75,6 | 1,00 | 0,072 | 79,1 | 6,0 |
| Siempre las mismas, sin cría ni campamentos | 53,2 | 65,0 | 79,6 (8/12) | 78,9 (8/12) | 55,7 | 90,2 | 3,8 | 30,6 | 6,0 (8/12) | 75,8 | 0,92 | 0,000 | 85,0 | 0,0 |
| Buen manejo, sin compras | 48,8 | 68,3 | 79,1 | 77,3 | 51,3 | 87,3 | 60,1 | 0,3 | 6,0 | 68,4 | 0,92 | 0,149 | 79,0 | 7,8 |
| Sin puntos de retiro | 56,3 | 75,1 | 87,2 | 86,6 | 55,7 | 90,6 | 76,9 | 0,0 | 6,0 | 76,6 | 1,00 | 0,067 | 79,8 | 6,1 |
| 8 puntos de retiro | 56,3 | 75,2 | 87,6 | 87,2 | 55,7 | 90,6 | 76,9 | 0,0 | 6,0 | 76,6 | 1,00 | 0,068 | 79,9 | 6,1 |

## Cuándo importa criar

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Compras cada 3 semanas, con cría | 56,9 | 83,1 | 89,8 | 89,3 | 55,2 | 90,5 | 95,2 | 0,0 | 6,0 | 83,8 | 1,00 | 0,040 | 81,9 | 4,3 |
| Compras cada 3 semanas, sin ninguna cría | 58,3 | 85,9 | 91,2 | 91,6 | 55,2 | 90,5 | 18,1 | 0,0 | 6,0 | 87,0 | 1,00 | 0,000 | 89,4 | 0,0 |
| Compras cada 6 semanas, crías que no mejoran | 56,2 | 70,1 | 86,0 | 85,6 | 55,7 | 90,2 | 77,0 | 0,0 | 6,0 | 76,9 | 1,00 | 0,065 | 80,6 | 4,7 |

## Fuentes de bestias

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Solo las cuatro iniciales | 50,4 (7/12) | 44,2 (4/12) | 37,1 (6/12) | 36,3 (6/12) | 51,3 | 51,2 | 4,3 | 101,6 | 2,3 (6/12) | 49,5 | 0,00 | 0,112 | 86,1 | 2,4 |
| Compras, sin crianza asistida | 55,7 | 69,3 | 75,5 | 75,0 | 55,2 | 90,5 | 30,5 | 0,0 | 5,8 | 77,9 | 1,00 | 0,057 | 85,0 | 3,8 |
| Compras y crianza asistida (1 plaza) | 55,3 | 69,8 | 72,3 | 71,8 | 55,2 | 90,5 | 71,3 | 0,0 | 5,7 | 75,5 | 1,00 | 0,060 | 83,4 | 4,5 |
| Compras y crianza asistida (2 plazas) | 55,8 | 69,6 | 71,2 | 70,9 | 55,2 | 90,5 | 100,7 | 0,0 | 5,5 | 76,5 | 1,00 | 0,041 | 82,0 | 4,4 |
| Crianza asistida sin compras | 47,2 | 40,9 | 34,4 | 32,6 | 51,3 | 54,9 | 38,7 | 0,0 | 1,9 | 43,7 | 0,00 | 0,119 | 80,8 | 5,1 |

## Sesiones por semana

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 sesiones | 47,8 | 62,1 | 62,4 | 63,8 | 55,2 | 90,5 | 74,8 | 0,0 | 4,7 | 66,3 | 0,83 | 0,060 | 84,1 | 4,6 |
| 4 sesiones | 56,7 | 67,7 | 72,2 | 72,6 | 55,2 | 90,5 | 70,2 | 0,0 | 5,7 | 78,4 | 1,00 | 0,057 | 83,2 | 4,2 |

## Vida deportiva

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Vida 35 | 53,5 | 58,4 | 60,2 | 60,3 | 55,2 | 90,5 | 66,7 | 0,0 | 4,7 | 66,7 | 0,00 | 0,060 | 84,5 | 4,1 |
| Vida 70 | 55,9 | 77,5 | 83,1 | 82,5 | 55,2 | 90,5 | 75,4 | 0,0 | 6,0 | 78,0 | 1,00 | 0,050 | 83,7 | 3,9 |
| Vida 120 | 55,9 | 77,7 | 91,6 | 90,3 | 55,2 | 90,5 | 80,3 | 0,0 | 6,0 | 78,0 | 1,00 | 0,048 | 83,9 | 4,0 |

## Parentesco

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Buscar parientes, sin compras | 47,2 | 41,0 | 31,7 | 30,2 | 51,3 | 55,0 | 46,9 | 0,0 | 1,8 | 43,8 | 0,00 | 0,502 | 84,2 | 12,0 |
| Buscar parientes, sin riesgo por parentesco | 47,2 | 41,1 | 31,7 | 30,3 | 51,3 | 55,1 | 46,2 | 0,0 | 1,8 | 43,8 | 0,00 | 0,502 | 84,3 | 12,2 |

## Riesgo y viabilidad

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Riesgo 0 % | 55,6 | 69,3 | 71,3 | 70,9 | 55,2 | 90,5 | 77,4 | 0,0 | 5,5 | 76,7 | 1,00 | 0,057 | 83,3 | 4,5 |
| Riesgo 40 % | 54,6 | 69,1 | 73,7 | 73,1 | 55,2 | 90,5 | 66,1 | 0,0 | 5,7 | 75,4 | 1,00 | 0,058 | 83,7 | 4,2 |
| Estabilidad por bandas | 55,2 | 69,1 | 71,6 | 71,2 | 55,2 | 90,5 | 70,7 | 0,0 | 5,6 | 76,6 | 1,00 | 0,059 | 83,3 | 4,5 |

## Natural

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Natural apagada | 55,1 | 69,9 | 73,1 | 72,8 | 55,2 | 90,5 | 46,5 | 0,0 | 5,6 | 77,1 | 1,00 | 0,000 | 83,9 | 2,2 |
| Natural 10 % diario y 5 plazas | 55,3 | 69,5 | 74,5 | 74,1 | 55,2 | 90,5 | 111,5 | 0,0 | 5,8 | 76,1 | 1,00 | 0,107 | 83,5 | 5,3 |

## Desarrollo

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Desarrollo libre 70 % | 54,0 | 67,6 | 69,8 | 69,5 | 55,2 | 90,6 | 74,6 | 0,0 | 5,5 | 68,4 | 0,17 | 0,057 | 85,1 | 4,6 |
| Desarrollo libre 100 % | 55,3 | 69,4 | 71,5 | 71,2 | 55,2 | 90,5 | 70,9 | 0,0 | 5,4 | 75,6 | 1,00 | 0,060 | 83,4 | 4,4 |
| Sin límite avanzado | 55,3 | 69,9 | 72,4 | 72,0 | 55,2 | 90,5 | 71,3 | 0,0 | 5,7 | 75,8 | 1,00 | 0,060 | 83,4 | 4,5 |
| Ganancia por sesión doble | 67,6 | 86,7 | 91,1 | 90,4 | 55,2 | 90,5 | 76,2 | 0,0 | 6,0 | 85,6 | 1,00 | 0,059 | 83,7 | 4,3 |
| Campamentos automáticos | 59,2 | 75,4 | 78,2 | 77,6 | 55,2 | 90,5 | 71,8 | 0,0 | 5,8 | 79,5 | 1,00 | 0,054 | 83,1 | 3,9 |
| Campamentos automáticos, solo maduras | 56,9 | 80,6 | 90,2 | 90,1 | 55,2 | 90,5 | 75,5 | 0,0 | 6,0 | 82,8 | 1,00 | 0,054 | 83,3 | 4,3 |
| Puntos a la de mejor futuro | 62,0 | 74,7 | 74,8 | 68,8 | 55,2 | 90,5 | 71,9 | 0,0 | 5,8 | 71,9 | 1,00 | 0,056 | 83,0 | 4,0 |
| Puntos a la menos desarrollada | 52,3 | 64,1 | 65,7 | 65,6 | 55,2 | 90,5 | 72,8 | 0,0 | 5,2 | 68,7 | 0,83 | 0,059 | 84,1 | 4,3 |

## Por qué la crianza rinde poco

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Corren siempre las mejores | 54,8 | 64,3 | 73,0 | 72,7 | 55,2 | 90,6 | 70,1 | 0,0 | 5,8 | 71,4 | 1,00 | 0,056 | 83,3 | 4,2 |
| Potencial casi exacto a la vista | 55,2 | 69,4 | 73,3 | 72,9 | 55,2 | 90,5 | 72,1 | 0,0 | 5,7 | 76,7 | 1,00 | 0,056 | 83,4 | 4,7 |
| Doble variedad genética | 55,0 | 69,5 | 75,9 | 75,5 | 55,2 | 90,5 | 71,9 | 0,0 | 5,8 | 75,4 | 1,00 | 0,059 | 83,4 | 4,3 |
| Doble variedad y potencial a la vista | 55,1 | 70,4 | 77,8 | 77,2 | 55,2 | 90,5 | 72,2 | 0,0 | 5,8 | 77,0 | 1,00 | 0,058 | 83,5 | 4,4 |
| Crías nacen al 50 % de desarrollo | 55,2 | 70,3 | 71,9 | 71,1 | 55,2 | 90,5 | 70,8 | 0,0 | 5,5 | 75,7 | 1,00 | 0,056 | 83,4 | 4,3 |
| Todo lo anterior y ganancia doble | 67,6 | 86,4 | 90,9 | 90,2 | 55,2 | 90,5 | 76,5 | 0,0 | 6,0 | 85,4 | 1,00 | 0,054 | 83,8 | 4,1 |
| Lo mismo sin crianza asistida | 68,3 | 87,4 | 91,2 | 90,5 | 55,2 | 90,5 | 34,5 | 0,0 | 6,0 | 86,5 | 1,00 | 0,046 | 85,2 | 3,5 |

## Largo plazo (3 años)

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sin alteración | 56,1 | 68,5 | 67,7 | 67,4 | 54,9 | 90,6 | 233,0 | 0,0 | 5,2 | 74,3 | 1,00 | 0,051 | 86,9 | 6,0 |
| Alteración en cada cruce | 56,1 | 68,7 | 68,6 | 68,4 | 54,9 | 92,1 | 229,8 | 0,0 | 5,5 | 74,3 | 1,00 | 0,049 | 84,6 | 6,3 |
| Alteración, sin compensación ni margen | 55,7 | 68,4 | 76,2 | 75,3 | 54,9 | 100,0 | 231,7 | 0,0 | 5,8 | 74,4 | 1,00 | 0,051 | 84,7 | 5,8 |
| Con raras y excepcionales | 57,0 | 72,5 | 72,8 | 72,7 | 55,4 | 90,5 | 226,3 | 0,0 | 5,5 | 78,2 | 1,00 | 0,044 | 84,9 | 5,3 |
