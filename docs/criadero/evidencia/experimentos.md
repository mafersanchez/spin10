# Experimentos del laboratorio de criadero

Modelo criadero-lab-0.3.1. Generado con `npm run experimentos-criadero`. Rutina automática, objetivo perfil fuerza, 12 semillas por fila (6 en tres años). Salvo lo que dice cada fila: 3,5 sesiones por semana, regalo en la semana 1, una compra cada 3 semanas y una plaza asistida.

Nota = media de las cuatro mejores maduras en el perfil fuerza. Potencial = media de las cuatro con más potencial en ese perfil. Categoría = la más alta que supera esa nota (media). "(n/12)" = corridas que aún tenían cuatro bestias maduras.

## Progresión objetivo

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Buen manejo: rota, cría y campamentos | 53,1 | 69,4 | 76,8 | 75,1 | 56,6 | 90,2 | 72,4 | 0,0 | 5,8 | 74,5 | 1,00 | 0,062 | 80,1 | 5,2 |
| Buen manejo, sin ninguna cría | 51,1 | 70,9 (9/12) | 82,9 (8/12) | 82,4 (8/12) | 56,6 | 90,5 | 3,9 | 31,4 | 6,0 (8/12) | 78,1 | 1,00 | 0,000 | 82,0 | 0,0 |
| Siempre las mismas, con cría y campamentos | 51,9 | 63,5 | 73,1 | 72,4 | 56,6 | 90,1 | 69,1 | 0,0 | 5,8 | 73,4 | 1,00 | 0,065 | 80,1 | 5,3 |
| Siempre las mismas, sin cría ni campamentos | 53,9 | 66,6 | 80,1 (8/12) | 79,0 (8/12) | 56,6 | 89,7 | 3,8 | 30,5 | 6,0 (8/12) | 76,3 | 0,92 | 0,000 | 84,8 | 0,0 |
| Buen manejo, sin compras | 46,3 | 63,9 | 64,3 | 62,5 | 51,3 | 88,1 | 58,5 | 0,5 | 4,9 | 67,1 | 0,58 | 0,167 | 80,8 | 7,4 |
| Sin puntos de retiro | 53,1 | 68,6 | 74,5 | 73,1 | 56,6 | 89,9 | 72,2 | 0,0 | 5,8 | 74,4 | 1,00 | 0,064 | 80,5 | 5,4 |
| 8 puntos de retiro | 53,1 | 68,8 | 75,3 | 73,5 | 56,6 | 89,9 | 72,2 | 0,0 | 5,8 | 74,4 | 0,92 | 0,065 | 80,4 | 5,3 |

## Cuándo importa criar

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Compras cada 3 semanas, con cría | 53,3 | 70,9 | 76,8 | 76,1 | 54,8 | 90,5 | 94,0 | 0,0 | 6,0 | 73,9 | 1,00 | 0,038 | 81,9 | 4,2 |
| Compras cada 3 semanas, sin ninguna cría | 50,2 | 71,9 | 86,9 | 86,8 | 54,8 | 90,5 | 14,8 | 0,4 | 6,0 | 74,2 | 1,00 | 0,000 | 88,3 | 0,0 |
| Compras cada 6 semanas, crías que no mejoran | 53,3 | 65,6 | 70,2 | 68,8 | 56,6 | 89,4 | 72,0 | 0,0 | 5,5 | 75,9 | 1,00 | 0,067 | 80,8 | 4,5 |

## Fuentes de bestias

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Solo las cuatro iniciales | 50,1 (7/12) | 43,7 (4/12) | 37,6 (6/12) | 36,7 (6/12) | 51,3 | 51,2 | 4,3 | 101,6 | 2,3 (6/12) | 48,6 | 0,00 | 0,112 | 86,1 | 2,4 |
| Compras, sin crianza asistida | 54,1 | 66,4 | 74,0 | 73,3 | 54,8 | 90,4 | 30,7 | 0,0 | 5,8 | 72,9 | 1,00 | 0,062 | 84,9 | 3,6 |
| Compras y crianza asistida (1 plaza) | 53,4 | 67,3 | 78,5 | 77,2 | 54,8 | 90,5 | 73,3 | 0,0 | 5,9 | 72,2 | 1,00 | 0,058 | 83,6 | 4,3 |
| Compras y crianza asistida (2 plazas) | 53,9 | 66,6 | 75,9 | 75,0 | 54,8 | 90,5 | 102,2 | 0,0 | 5,8 | 72,2 | 1,00 | 0,044 | 82,3 | 4,5 |
| Crianza asistida sin compras | 48,2 | 41,0 | 36,9 | 35,1 | 51,3 | 54,9 | 37,7 | 0,0 | 2,3 | 46,4 | 0,00 | 0,108 | 81,0 | 4,7 |

## Sesiones por semana

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 sesiones | 46,1 | 59,3 | 63,7 | 64,4 | 54,8 | 89,3 | 76,8 | 0,0 | 4,9 | 63,2 | 0,33 | 0,065 | 85,0 | 4,8 |
| 4 sesiones | 54,8 | 64,6 | 74,9 | 75,2 | 54,8 | 90,4 | 71,9 | 0,0 | 5,8 | 72,9 | 1,00 | 0,060 | 83,6 | 4,3 |

## Vida deportiva

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Vida 35 | 50,9 | 55,1 | 57,1 | 57,1 | 54,8 | 88,8 | 66,3 | 0,0 | 4,0 | 62,9 | 0,00 | 0,064 | 84,8 | 4,3 |
| Vida 70 | 54,3 | 73,6 | 83,3 | 81,9 | 54,8 | 90,6 | 77,6 | 0,0 | 6,0 | 73,0 | 1,00 | 0,050 | 83,8 | 4,4 |
| Vida 120 | 54,3 | 73,6 | 87,6 | 85,2 | 54,8 | 90,6 | 81,8 | 0,0 | 6,0 | 73,0 | 1,00 | 0,047 | 84,1 | 4,7 |

## Parentesco

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Buscar parientes, sin compras | 48,3 | 40,2 | 36,9 | 34,8 | 51,3 | 54,9 | 47,3 | 0,0 | 2,3 | 46,5 | 0,00 | 0,502 | 84,3 | 12,4 |
| Buscar parientes, sin riesgo por parentesco | 48,3 | 40,3 | 37,6 | 35,6 | 51,3 | 55,1 | 46,9 | 0,0 | 2,3 | 46,5 | 0,00 | 0,505 | 84,3 | 12,3 |

## Riesgo y viabilidad

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Riesgo 0 % | 53,7 | 66,5 | 76,0 | 75,2 | 54,8 | 90,4 | 78,6 | 0,0 | 5,8 | 72,6 | 1,00 | 0,057 | 83,3 | 4,3 |
| Riesgo 40 % | 53,1 | 67,3 | 75,5 | 74,4 | 54,8 | 90,5 | 67,3 | 0,0 | 5,9 | 72,3 | 1,00 | 0,058 | 84,2 | 4,1 |
| Estabilidad por bandas | 53,3 | 66,6 | 75,9 | 75,0 | 54,8 | 90,5 | 71,0 | 0,0 | 5,8 | 72,4 | 1,00 | 0,059 | 83,7 | 4,3 |

## Natural

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Natural apagada | 53,4 | 67,4 | 75,0 | 74,0 | 54,8 | 90,4 | 47,8 | 0,0 | 5,8 | 73,0 | 1,00 | 0,000 | 84,4 | 2,2 |
| Natural 10 % diario y 5 plazas | 53,6 | 67,0 | 73,2 | 72,5 | 54,8 | 90,5 | 111,2 | 0,0 | 5,6 | 71,9 | 1,00 | 0,102 | 83,5 | 5,1 |

## Desarrollo

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Desarrollo libre 70 % | 52,2 | 64,9 | 69,0 | 66,8 | 54,8 | 89,4 | 75,8 | 0,0 | 5,3 | 64,2 | 0,00 | 0,055 | 84,6 | 4,6 |
| Desarrollo libre 100 % | 53,5 | 66,0 | 74,7 | 73,9 | 54,8 | 90,1 | 72,9 | 0,0 | 5,7 | 72,8 | 0,92 | 0,056 | 83,6 | 4,3 |
| Sin límite avanzado | 53,4 | 67,6 | 78,6 | 77,5 | 54,8 | 90,5 | 73,1 | 0,0 | 5,9 | 72,9 | 1,00 | 0,057 | 83,6 | 4,3 |
| Ganancia por sesión doble | 64,6 | 80,8 | 88,2 | 87,1 | 54,8 | 90,5 | 78,1 | 0,0 | 6,0 | 78,0 | 1,00 | 0,055 | 83,6 | 4,9 |
| Campamentos automáticos | 54,2 | 68,1 | 74,3 | 73,5 | 54,8 | 90,5 | 73,1 | 0,0 | 5,8 | 72,1 | 1,00 | 0,058 | 83,5 | 4,3 |
| Campamentos automáticos, solo maduras | 53,9 | 68,8 | 74,9 | 74,5 | 54,8 | 90,4 | 69,7 | 0,0 | 5,8 | 72,9 | 1,00 | 0,051 | 84,1 | 3,8 |
| Puntos a la de mejor futuro | 59,7 | 72,3 | 80,5 | 74,6 | 54,8 | 90,5 | 73,6 | 0,0 | 6,0 | 68,5 | 1,00 | 0,055 | 83,5 | 4,3 |
| Puntos a la menos desarrollada | 50,4 | 61,0 | 63,1 | 62,5 | 54,8 | 89,7 | 74,1 | 0,0 | 4,8 | 65,1 | 0,50 | 0,056 | 84,5 | 4,3 |

## Por qué la crianza rinde poco

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Corren siempre las mejores | 53,0 | 62,1 | 71,8 | 70,5 | 54,8 | 90,5 | 70,9 | 0,0 | 5,6 | 66,7 | 1,00 | 0,060 | 83,4 | 4,1 |
| Potencial casi exacto a la vista | 53,4 | 66,9 | 78,4 | 77,4 | 54,8 | 90,4 | 73,6 | 0,0 | 5,8 | 72,6 | 1,00 | 0,062 | 83,9 | 4,3 |
| Doble variedad genética | 53,2 | 66,3 | 77,6 | 76,2 | 54,8 | 90,4 | 73,5 | 0,0 | 6,0 | 72,3 | 1,00 | 0,054 | 83,6 | 4,1 |
| Doble variedad y potencial a la vista | 53,5 | 67,0 | 75,1 | 74,0 | 54,8 | 90,4 | 72,8 | 0,0 | 5,8 | 72,1 | 1,00 | 0,055 | 83,7 | 4,2 |
| Crías nacen al 50 % de desarrollo | 53,4 | 68,4 | 77,5 | 76,1 | 54,8 | 90,5 | 72,8 | 0,0 | 5,9 | 72,2 | 1,00 | 0,056 | 83,6 | 4,3 |
| Todo lo anterior y ganancia doble | 64,6 | 80,3 | 87,2 | 86,3 | 54,8 | 90,5 | 79,1 | 0,0 | 6,0 | 78,6 | 1,00 | 0,056 | 83,7 | 4,4 |
| Lo mismo sin crianza asistida | 65,2 | 81,3 | 87,0 | 86,0 | 54,8 | 90,5 | 33,8 | 0,0 | 6,0 | 79,0 | 1,00 | 0,038 | 85,8 | 3,6 |

## Largo plazo (3 años)

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sin alteración | 53,9 | 67,0 | 75,7 | 74,9 | 54,5 | 90,5 | 232,8 | 0,0 | 5,8 | 71,6 | 1,00 | 0,047 | 85,9 | 5,5 |
| Alteración en cada cruce | 53,9 | 67,0 | 73,1 | 72,4 | 54,5 | 91,9 | 232,0 | 0,0 | 5,7 | 71,5 | 1,00 | 0,049 | 84,0 | 5,7 |
| Alteración, sin compensación ni margen | 54,0 | 66,2 | 76,3 | 75,5 | 54,5 | 99,8 | 233,7 | 0,0 | 5,8 | 71,5 | 1,00 | 0,053 | 84,3 | 5,5 |
| Con raras y excepcionales | 55,9 | 69,9 | 71,2 | 70,9 | 55,2 | 90,5 | 229,7 | 0,0 | 5,5 | 74,0 | 1,00 | 0,046 | 85,3 | 5,5 |
