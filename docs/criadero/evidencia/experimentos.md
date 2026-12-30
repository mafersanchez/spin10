# Experimentos del laboratorio de criadero

Modelo criadero-lab-0.7. Generado con `npm run experimentos-criadero`. Rutina automática, objetivo perfil fuerza, 12 semillas por fila (6 en tres años). Salvo lo que dice cada fila: 3,5 sesiones por semana, regalo en la semana 1, una compra cada 3 semanas y una plaza asistida.

Nota = media de las cuatro mejores maduras en el perfil fuerza. Potencial = media de las cuatro con más potencial en ese perfil. Categoría = la más alta que supera esa nota (media). "(n/12)" = corridas que aún tenían cuatro bestias maduras.

## Progresión objetivo

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Buen manejo: rota, cría y campamentos | 58,1 | 77,3 | 89,6 | 89,0 | 55,7 | 90,5 | 83,0 | 0,0 | 6,0 | 78,6 | 1,00 | 0,069 | 78,9 | 6,4 |
| Buen manejo, sin ninguna cría | 57,8 | 72,6 | 85,5 (9/12) | 85,9 (9/12) | 55,7 | 88,4 | 4,6 | 4,5 | 6,0 (9/12) | 81,4 | 1,00 | 0,000 | 84,8 | 0,0 |
| Siempre las mismas, con cría y campamentos | 57,5 | 62,9 | 84,0 | 83,8 | 55,7 | 90,5 | 76,0 | 0,0 | 6,0 | 72,2 | 1,00 | 0,065 | 78,2 | 6,3 |
| Siempre las mismas, sin cría ni campamentos | 57,0 | 71,7 | 89,1 (10/12) | 88,4 (10/12) | 55,7 | 90,4 | 4,1 | 28,2 | 6,0 (10/12) | 81,4 | 1,00 | 0,000 | 82,8 | 0,0 |
| Buen manejo, sin compras | 53,2 | 69,7 | 84,5 | 81,9 | 51,3 | 88,2 | 68,8 | 0,0 | 6,0 | 70,8 | 1,00 | 0,163 | 82,0 | 9,9 |
| Sin puntos de retiro | 58,1 | 76,9 | 89,4 | 88,7 | 55,7 | 90,5 | 82,3 | 0,0 | 6,0 | 78,3 | 1,00 | 0,068 | 79,0 | 6,3 |
| 8 puntos de retiro | 58,1 | 76,9 | 89,7 | 89,1 | 55,7 | 90,5 | 82,4 | 0,0 | 6,0 | 78,4 | 1,00 | 0,069 | 79,0 | 6,3 |

## Cuándo importa criar

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Compras cada 3 semanas, con cría | 63,5 | 84,9 | 91,1 | 90,7 | 55,2 | 90,5 | 101,8 | 0,0 | 6,0 | 84,5 | 1,00 | 0,041 | 82,1 | 4,6 |
| Compras cada 3 semanas, sin ninguna cría | 62,9 | 84,3 | 91,3 | 90,9 | 55,2 | 90,5 | 18,9 | 0,0 | 6,0 | 84,1 | 1,00 | 0,000 | 89,1 | 0,0 |
| Compras cada 6 semanas, crías que no mejoran | 57,3 | 72,7 | 87,9 | 87,6 | 55,7 | 90,4 | 82,4 | 0,0 | 6,0 | 80,0 | 1,00 | 0,067 | 79,1 | 5,3 |

## Fuentes de bestias

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Solo las cuatro iniciales | 53,1 (7/12) | 46,8 (4/12) | 47,7 (6/12) | 46,8 (6/12) | 51,3 | 51,2 | 4,4 | 101,6 | 3,3 (6/12) | 50,4 | 0,00 | 0,117 | 86,0 | 2,4 |
| Compras, sin crianza asistida | 65,6 | 85,7 | 90,5 | 89,8 | 55,2 | 90,5 | 33,5 | 0,0 | 6,0 | 84,7 | 1,00 | 0,049 | 84,9 | 3,7 |
| Compras y crianza asistida (1 plaza) | 65,0 | 84,6 | 90,7 | 90,1 | 55,2 | 90,5 | 75,1 | 0,0 | 6,0 | 84,3 | 1,00 | 0,057 | 83,2 | 4,3 |
| Compras y crianza asistida (2 plazas) | 65,4 | 84,6 | 90,6 | 89,9 | 55,2 | 90,5 | 104,3 | 0,0 | 6,0 | 84,4 | 1,00 | 0,042 | 82,2 | 4,3 |
| Crianza asistida sin compras | 52,0 | 52,7 | 48,6 | 46,4 | 51,3 | 54,1 | 37,3 | 0,0 | 3,4 | 49,5 | 0,00 | 0,111 | 80,6 | 4,9 |

## Sesiones por semana

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 sesiones | 55,6 | 74,1 | 80,0 | 81,4 | 55,2 | 90,5 | 75,0 | 0,0 | 5,9 | 78,7 | 1,00 | 0,059 | 83,5 | 4,4 |
| 4 sesiones | 65,5 | 84,5 | 89,6 | 90,0 | 55,2 | 90,5 | 73,8 | 0,0 | 6,0 | 84,7 | 1,00 | 0,057 | 83,6 | 4,1 |

## Vida deportiva

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Vida 35 | 64,6 | 71,2 | 71,7 | 70,9 | 55,2 | 90,5 | 66,4 | 0,0 | 5,5 | 82,5 | 1,00 | 0,063 | 83,0 | 4,2 |
| Vida 70 | 66,0 | 85,0 | 91,2 | 90,7 | 55,2 | 90,5 | 78,6 | 0,0 | 6,0 | 84,0 | 1,00 | 0,053 | 83,2 | 4,3 |
| Vida 120 | 66,0 | 85,0 | 91,7 | 91,3 | 55,2 | 90,6 | 80,4 | 0,0 | 6,0 | 84,0 | 1,00 | 0,052 | 83,1 | 4,3 |

## Parentesco

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Buscar parientes, sin compras | 52,0 | 52,6 | 48,2 | 45,5 | 51,3 | 54,5 | 47,2 | 0,0 | 3,4 | 49,6 | 0,00 | 0,510 | 84,6 | 11,8 |
| Buscar parientes, sin riesgo por parentesco | 52,0 | 52,8 | 45,6 | 43,1 | 51,3 | 55,2 | 46,7 | 0,0 | 3,3 | 49,7 | 0,00 | 0,500 | 84,6 | 11,9 |

## Riesgo y viabilidad

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Riesgo 0 % | 65,4 | 85,3 | 90,2 | 89,6 | 55,2 | 90,5 | 80,8 | 0,0 | 6,0 | 84,6 | 1,00 | 0,059 | 83,3 | 4,6 |
| Riesgo 40 % | 64,3 | 84,6 | 90,4 | 89,8 | 55,2 | 90,5 | 69,2 | 0,0 | 6,0 | 84,0 | 1,00 | 0,053 | 83,3 | 4,3 |
| Estabilidad por bandas | 65,0 | 84,5 | 90,1 | 89,6 | 55,2 | 90,5 | 73,4 | 0,0 | 6,0 | 84,2 | 1,00 | 0,055 | 83,5 | 4,1 |

## Natural

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Natural apagada | 65,0 | 83,7 | 90,8 | 90,4 | 55,2 | 90,5 | 50,2 | 0,0 | 6,0 | 84,1 | 1,00 | 0,000 | 84,1 | 2,1 |
| Natural 10 % diario y 5 plazas | 65,1 | 84,1 | 90,3 | 89,7 | 55,2 | 90,5 | 113,1 | 0,0 | 6,0 | 84,3 | 1,00 | 0,103 | 83,2 | 5,1 |

## Desarrollo

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Desarrollo libre 70 % | 58,8 | 69,4 | 71,7 | 71,3 | 55,2 | 90,5 | 77,8 | 0,0 | 5,8 | 70,5 | 0,08 | 0,054 | 84,7 | 4,3 |
| Desarrollo libre 100 % | 64,9 | 83,6 | 89,0 | 89,3 | 55,2 | 90,5 | 73,3 | 0,0 | 6,0 | 85,6 | 1,00 | 0,059 | 83,2 | 4,5 |
| Sin límite avanzado | 65,5 | 85,8 | 91,0 | 90,7 | 55,2 | 90,5 | 73,8 | 0,0 | 6,0 | 85,9 | 1,00 | 0,057 | 83,2 | 4,3 |
| Ganancia por sesión doble | 72,2 | 88,3 | 90,7 | 90,5 | 55,2 | 90,5 | 76,9 | 0,0 | 6,0 | 87,8 | 1,00 | 0,050 | 83,4 | 4,4 |
| Campamentos automáticos | 63,6 | 84,4 | 90,1 | 89,4 | 55,2 | 90,5 | 75,0 | 0,0 | 6,0 | 83,8 | 1,00 | 0,059 | 83,5 | 4,3 |
| Campamentos automáticos, solo maduras | 63,0 | 83,8 | 91,2 | 90,7 | 55,2 | 90,5 | 77,3 | 0,0 | 6,0 | 83,3 | 1,00 | 0,051 | 83,5 | 4,3 |
| Puntos a la de mejor futuro | 67,6 | 84,7 | 86,9 | 84,7 | 55,2 | 90,5 | 73,8 | 0,0 | 6,0 | 82,2 | 1,00 | 0,054 | 83,2 | 4,3 |
| Puntos a la menos desarrollada | 62,3 | 79,3 | 84,0 | 83,8 | 55,2 | 90,5 | 72,2 | 0,0 | 5,9 | 82,4 | 1,00 | 0,056 | 83,5 | 4,1 |

## Por qué la crianza rinde poco

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Corren siempre las mejores | 61,2 | 76,4 | 83,4 | 83,2 | 55,2 | 90,5 | 69,3 | 0,0 | 5,9 | 81,4 | 1,00 | 0,057 | 82,8 | 4,5 |
| Potencial casi exacto a la vista | 65,1 | 84,1 | 90,6 | 90,1 | 55,2 | 90,5 | 75,8 | 0,0 | 6,0 | 84,0 | 1,00 | 0,052 | 83,3 | 4,3 |
| Doble variedad genética | 65,0 | 83,8 | 90,7 | 90,3 | 55,2 | 90,5 | 74,8 | 0,0 | 6,0 | 83,9 | 1,00 | 0,055 | 83,3 | 4,2 |
| Doble variedad y potencial a la vista | 65,4 | 83,8 | 90,7 | 90,2 | 55,2 | 90,5 | 75,7 | 0,0 | 6,0 | 83,6 | 1,00 | 0,055 | 83,5 | 4,3 |
| Crías nacen al 50 % de desarrollo | 65,0 | 84,5 | 90,3 | 89,5 | 55,2 | 90,5 | 75,2 | 0,0 | 6,0 | 84,3 | 1,00 | 0,056 | 83,2 | 4,2 |
| Todo lo anterior y ganancia doble | 72,7 | 88,0 | 90,5 | 90,5 | 55,2 | 90,5 | 78,2 | 0,0 | 6,0 | 88,0 | 1,00 | 0,051 | 83,7 | 4,3 |
| Lo mismo sin crianza asistida | 72,4 | 89,1 | 90,6 | 90,3 | 55,2 | 90,5 | 35,1 | 0,0 | 6,0 | 88,5 | 1,00 | 0,037 | 85,4 | 3,3 |

## Largo plazo (3 años)

| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sin alteración | 66,1 | 84,2 | 90,4 | 89,5 | 54,9 | 90,5 | 232,7 | 0,0 | 6,0 | 84,2 | 1,00 | 0,049 | 86,2 | 5,8 |
| Alteración en cada cruce | 66,1 | 84,2 | 89,3 | 88,7 | 54,9 | 92,1 | 234,2 | 0,0 | 6,0 | 84,2 | 1,00 | 0,049 | 84,4 | 5,8 |
| Alteración, sin compensación ni margen | 66,1 | 84,2 | 99,8 | 98,4 | 54,9 | 100,0 | 233,7 | 0,0 | 6,0 | 83,5 | 1,00 | 0,049 | 84,4 | 5,7 |
| Con raras y excepcionales | 67,6 | 86,7 | 90,2 | 89,7 | 55,4 | 90,5 | 229,5 | 0,0 | 6,0 | 85,8 | 1,00 | 0,051 | 84,9 | 5,7 |
