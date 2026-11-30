# Verificación manual de GMPH, GCR y NCR

## Propósito
Comprobar las fórmulas académicas con una misma base de movimientos y tiempos. El siguiente caso es didáctico, separado de las quince escalas de la muestra: **no debe añadirse como si fuera un registro de una terminal**.

## Datos del ejemplo

| Dato | Valor |
|---|---:|
| Movimientos de la misma grúa y período | 450 |
| Horas brutas de esa grúa | 18 h |
| Demoras no terminales | 2 h |
| Todas las demoras, incluidas las no terminales | 4 h |
| Trabajo neto | 18 − 4 = 14 h |

Las 2 horas no terminales ya forman parte de las 4 horas totales. No se suman nuevamente.

## Cálculos

### GMPH — Gross Moves Per Hour

`GMPH = movimientos / horas brutas = 450 / 18 = 25,00 movimientos/hora`.

Mide el ritmo de producción incluyendo todas las paradas del período. Frente a la referencia académica de 22 movimientos/hora, el ejemplo la supera en 3,00 movimientos/hora, equivalente al 13,64% por encima de la meta.

### GCR — Gross Crane Rate

`GCR = movimientos / (horas de grúa − demoras no terminales)`.

`GCR = 450 / (18 − 2) = 450 / 16 = 28,125 movimientos/hora`.

Presentación con dos decimales: **28,13 movimientos/hora**. Se excluyen únicamente las demoras externas clasificadas en el registro. No se aplica automáticamente la meta GMPH a esta tasa: es un indicador informativo mientras no se apruebe una meta específica.

### NCR — Net Crane Rate

`NCR = movimientos / (horas de grúa − todas las demoras)`.

`NCR = 450 / (18 − 4) = 450 / 14 = 32,142857… movimientos/hora`.

Presentación con dos decimales: **32,14 movimientos/hora**. Expresa la velocidad mientras existe trabajo neto. Eliminar una demora manteniendo constantes movimientos y trabajo neto no eleva automáticamente este indicador.

## Controles de coherencia
- Los tres cálculos utilizan los mismos 450 movimientos.
- Los denominadores 18, 16 y 14 horas son positivos.
- Se cumple `GMPH ≤ GCR ≤ NCR`: `25 ≤ 28,125 ≤ 32,142857…`.
- El redondeo es solo de presentación. Mantener la precisión completa en cálculos posteriores.
- Al combinar equipos, sumar sus movimientos y denominadores correspondientes; no usar la media simple de sus tasas.

## Trabajo del grupo antes de la defensa
Reproducir estos tres resultados con calculadora. Después seleccionar una escala real de la muestra del prototipo y repetir la verificación con sus datos visibles, anotando escala, grúa, movimientos y tiempos. Esta documentación explica el procedimiento; no afirma que el estudiante ya lo haya ejecutado ni que el profesor lo haya aprobado.

Fuente: documento maestro PORTVISION suministrado por el estudiante y fórmulas del proyecto académico de productividad de grúas.
