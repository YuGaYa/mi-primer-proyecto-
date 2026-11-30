# Fichas técnicas de KPI · PORTVISION

## Convenciones comunes
- **Fuente de las fórmulas:** documento maestro PORTVISION suministrado por el estudiante, basado en la guía académica «La grúa que no llega a la meta». No se sustituyen por definiciones de otros sistemas.
- **Fuente numérica:** registros sintéticos de la muestra común de PORTVISION; quince escalas iniciales, semilla base 2026. No son registros reales de un puerto.
- **M:** movimientos de contenedores; no TEU. **H:** horas, con minutos convertidos dividiendo entre 60 cuando corresponda.
- **H brutas de grúa:** ventana de tiempo asignada al registro de grúa. **H netas:** H brutas menos todas las demoras aplicables.
- **Demoras totales:** terminales más no terminales, sin duplicación. Cada evento pertenece a una grúa, escala y período.
- **Agregación:** tasas = suma de movimientos / suma de los denominadores correspondientes. Evitar el promedio simple de tasas por grúa.
- **Frecuencia de este prototipo:** recálculo al cambiar filtros o controles; no existe alimentación en tiempo real.
- **Condición sin dato:** si faltan registros válidos o el denominador es cero/negativo, mostrar N/D o aviso; no atribuir un valor de rendimiento.
- **Metas:** solo GMPH tiene la referencia académica inicial 22 movimientos/hora. Los demás KPI son informativos hasta que el grupo o la terminal aprueben una meta sustentada. Informativo no significa que un valor sea bueno o malo por sí mismo.

## 1. GMPH — Gross Moves Per Hour
- **Nombre claro:** productividad bruta de la grúa.
- **Propósito:** conocer el ritmo real incluyendo todas las paradas de la ventana asignada.
- **Fórmula:** `M / H brutas de grúa`.
- **Unidad:** movimientos/hora (mov/h; la sigla mph del curso significa movimientos por hora).
- **Meta:** 22 mov/h, referencia académica del documento maestro; no estándar universal.
- **Fuente del dato:** movimientos y horas brutas del mismo registro de grúa/escala.
- **Frecuencia:** al filtrar; en una operación real se revisaría por turno y cierre de escala con datos validados.
- **Filtros aplicables:** período, escala, buque, grúa y grupo de turno, cuando el registro los contenga.
- **Interpretación:** por debajo de 22 hay brecha frente a la referencia; 22 la alcanza; por encima la supera. La señal debe incluir texto además del color.
- **Limitaciones:** resume pérdidas, pero no identifica por sí solo la causa. No combinar movimientos de varias grúas con horas de una sola.
- **Decisión que apoya:** priorizar qué equipo o escala investigar y comparar el efecto de reducir demoras.

## 2. GCR — Gross Crane Rate
- **Nombre claro:** productividad excluyendo demoras no terminales.
- **Propósito:** observar el rendimiento retirando únicamente tiempos externos clasificados.
- **Fórmula:** `M / (H brutas de grúa − H de demoras no terminales)`.
- **Unidad:** mov/h.
- **Meta:** informativo; pendiente de sustento del grupo. No aplicar automáticamente la meta GMPH.
- **Fuente del dato:** movimientos, horas brutas y eventos marcados no terminales del mismo equipo y período.
- **Frecuencia:** al filtrar; revisión propuesta por turno y escala.
- **Filtros aplicables:** los mismos registros coherentes de escala, grúa, buque, período y turno.
- **Interpretación:** la diferencia frente a GMPH refleja el efecto de retirar demoras externas del denominador, no movimientos adicionales realizados.
- **Limitaciones:** una clasificación errónea terminal/no terminal cambia la lectura. Si se filtra una causa en el registro de eventos, no se deben retirar otros tiempos del denominador ni cambiar las fórmulas de forma silenciosa.
- **Decisión que apoya:** separar qué pérdidas podría controlar la terminal y cuáles requieren coordinación externa.

## 3. NCR — Net Crane Rate
- **Nombre claro:** velocidad durante el trabajo neto.
- **Propósito:** distinguir ejecución lenta de una operación con muchas paradas.
- **Fórmula:** `M / (H brutas de grúa − todas las H de demora registradas)`.
- **Unidad:** mov/h.
- **Meta:** informativo hasta contar con objetivo aprobado.
- **Fuente del dato:** movimientos y todos los eventos de demora del mismo registro. Las demoras no terminales ya forman parte del total y no se restan dos veces.
- **Frecuencia:** al filtrar; revisión propuesta por turno y escala.
- **Filtros aplicables:** escala, buque, grúa, período y turno con correspondencia de movimientos y horas.
- **Interpretación:** expresa el ritmo cuando la grúa trabaja. Con datos coherentes se espera `GMPH ≤ GCR ≤ NCR`, como control, no sustituto de validación.
- **Limitaciones:** eliminar una demora sin cambiar movimientos y trabajo neto no aumenta NCR. No mide toda la experiencia del buque.
- **Decisión que apoya:** revisar método, secuencia y ejecución del trabajo activo, además de las demoras.

## 4. BP — Berth Productivity
- **Nombre claro:** productividad del buque durante su permanencia en muelle.
- **Propósito:** evaluar el volumen movido respecto al tiempo total amarrado.
- **Fórmula:** `Movimientos del buque / tiempo en muelle`, donde `tiempo en muelle = ATD − ATB`.
- **Unidad:** mov/h de buque.
- **Meta:** informativo; requiere objetivo sustentado.
- **Fuente del dato:** suma de movimientos de todas las grúas del buque y marcas ATB/ATD.
- **Frecuencia:** al filtrar; cierre de cada escala.
- **Filtros aplicables:** escala, buque y período. Un filtro parcial de grúa no debe convertirse en BP del buque completo sin explicar el cambio de alcance.
- **Interpretación:** incorpora preparación, operación y liberación posterior; permite comparar el uso total de la ventana de muelle.
- **Limitaciones:** horas de buque no equivalen a suma de horas de grúa. El tamaño/carga del buque y el alcance de la visita afectan la comparación.
- **Decisión que apoya:** investigar dónde se concentra tiempo de la escala y planificar atención de visitas comparables.

## 5. VOR — Vessel Operation Rate
- **Nombre claro:** ritmo de operación del buque.
- **Propósito:** evaluar el volumen trabajado durante la ventana operativa.
- **Fórmula:** `Movimientos del buque / tiempo operativo del buque`, donde `tiempo operativo = Complete − Commence`.
- **Unidad:** mov/h de buque.
- **Meta:** informativo, pendiente de aprobación.
- **Fuente del dato:** movimientos completos del buque y marcas Commence/Complete.
- **Frecuencia:** al filtrar; cierre de escala.
- **Filtros aplicables:** escala, buque y período; mantener completo el alcance del buque.
- **Interpretación:** se concentra en la ventana desde inicio hasta fin de trabajo; difiere de BP porque excluye Pre/Post-PCAT.
- **Limitaciones:** no divide entre suma de horas-grúa. Sus marcas deben definirse con el mismo criterio entre escalas.
- **Decisión que apoya:** revisar el ritmo conjunto de atención del buque y la coordinación durante la operación.

## 6. Pre-PCAT
- **Nombre claro:** tiempo entre atraque e inicio de operación.
- **Propósito:** identificar preparación o espera previa al trabajo de carga.
- **Fórmula:** `Commence − ATB`.
- **Unidad:** horas de reloj de la escala.
- **Meta:** informativo; el grupo debe sustentar cualquier límite.
- **Fuente del dato:** ATB y Commence de la misma visita.
- **Frecuencia:** por escala y al filtrar; promedio de escalas si se presenta un agregado, identificado como tal.
- **Filtros aplicables:** buque, escala y período.
- **Interpretación:** muestra cuánto tiempo transcurre amarrado antes del inicio del trabajo.
- **Limitaciones:** no demuestra que toda la ventana sea desperdicio evitable; puede incluir actividades necesarias de seguridad y preparación. Una duración negativa indica dato incoherente.
- **Decisión que apoya:** coordinar preparación de personal, equipos e instrucciones antes del inicio, respetando seguridad.

## 7. Post-PCAT
- **Nombre claro:** tiempo entre fin de operación y salida.
- **Propósito:** identificar la ventana posterior al trabajo de carga.
- **Fórmula:** `ATD − Complete`.
- **Unidad:** horas de reloj de la escala.
- **Meta:** informativo hasta que exista límite sustentado.
- **Fuente del dato:** Complete y ATD de la misma visita.
- **Frecuencia:** por escala y al filtrar; promedio de escalas cuando se indique expresamente.
- **Filtros aplicables:** buque, escala y período.
- **Interpretación:** observa la liberación posterior; no tiene la misma causa que una parada de grúa durante operación.
- **Limitaciones:** puede incluir servicios y procedimientos necesarios; no todo el tiempo es recuperable. No atribuirlo automáticamente al personal de la terminal.
- **Decisión que apoya:** coordinar documentación, servicios y preparación de salida con responsables correspondientes.

## 8. Crane Intensity
- **Nombre claro:** intensidad de grúas en la operación.
- **Propósito:** describir la relación entre trabajo acumulado de equipos y la ventana de la grúa de referencia Long Crane.
- **Fórmula del curso:** `Tiempo total de trabajo / tiempo de trabajo de la grúa Long Crane`.
- **Unidad:** grúas equivalentes (relación adimensional expresada como grúas).
- **Meta:** informativo, pendiente de definición por el grupo.
- **Fuente del dato:** tiempos de trabajo por grúa y la identificación de Long Crane de cada escala.
- **Frecuencia:** cierre de escala y recálculo del filtro de buques/escalas.
- **Filtros aplicables:** escala, buque y período; evitar recalcular una intensidad de buque completo con una selección de equipos incompleta sin indicarlo.
- **Interpretación:** no es simplemente el conteo de grúas físicas. Long Crane debe identificarse con la misma convención de trabajo que utiliza el numerador.
- **Limitaciones:** la definición de working time debe confirmarse con el profesor. El prototipo utiliza ventanas brutas asignadas: suma de horas brutas de todas las grúas / suma de la ventana bruta Long Crane de cada escala. Mantiene la misma base en ambos términos; confirmar esta convención con el profesor. No intercambiar definiciones para mejorar un resultado.
- **Decisión que apoya:** revisar la distribución de trabajo y la coordinación entre equipos, sin asumir que añadir grúas siempre aumenta la productividad.

## 9. Demoras por causa
- **Nombre claro:** participación de cada causa en las demoras.
- **Propósito:** priorizar la investigación con un Pareto y separar responsabilidad terminal/no terminal.
- **Fórmula:** `H de demora de una causa / H totales de demora × 100`.
- **Unidad:** porcentaje y horas-grúa asociadas a la causa.
- **Meta:** informativo; priorizar causas de mayor duración. Una meta de reducción requiere línea base y acuerdo del grupo.
- **Fuente del dato:** eventos con causa, tipo, inicio, fin, escala y grúa; duración calculada de inicio/fin.
- **Frecuencia:** al filtrar; revisión propuesta por turno, escala y seguimiento del piloto.
- **Filtros aplicables:** período, buque, escala, grúa, turno, tipo y causa en el registro de demoras. Explicar el denominador del porcentaje al filtrar.
- **Interpretación:** el Pareto ordena dónde se acumula tiempo; no demuestra causalidad ni convertibilidad inmediata en ahorro.
- **Limitaciones:** eventos duplicados o solapados pueden inflar horas. Varias grúas pueden detenerse simultáneamente: las horas-grúa no son horas de buque. Si no hay demora total, mostrar sin datos/0 horas sin dividir entre cero.
- **Decisión que apoya:** elegir la causa a investigar y asignar contramedida y seguimiento; causas externas se gestionan por coordinación/contingencia, no se atribuyen sin evidencia a la terminal.

## 10. Camiones internos por grúa
- **Nombre claro:** dotación de transporte interno por equipo.
- **Propósito:** describir el recurso asignado y explorar su relación con las esperas.
- **Fórmula:** `Camiones asignados / grúas trabajando`.
- **Unidad:** camiones/grúa.
- **Meta:** informativo; referencia de simulación inicial de 4 camiones/grúa, no dotación óptima validada. El control permite explorar una alternativa.
- **Fuente del dato:** asignación simulada de camiones y número de grúas de cada escala; la propuesta usa el control de recursos del escenario.
- **Frecuencia:** al seleccionar escala o modificar el simulador; en operación real, al cambiar asignaciones.
- **Filtros aplicables:** escala, buque y escenario. Un agregado debe indicar si utiliza suma de camiones/suma de equipos o una relación de una escala específica.
- **Interpretación:** más camiones pueden reducir espera bajo el supuesto del modelo, pero no garantizan mayor producción real.
- **Limitaciones:** falta considerar ciclos de viaje, circulación, congestión, disponibilidad y capacidad del patio. La relación del simulador requiere calibración y no sustituye un modelo operativo de transporte.
- **Decisión que apoya:** diseñar un piloto de asignación de transporte sin prometer una cantidad óptima ni omitir restricciones de seguridad.

## Comprobación de tres KPI
El procedimiento numérico se documenta en `verificacion_manual.md`. El grupo debe reproducirlo con calculadora y realizar también una comprobación trazable sobre un registro de la muestra antes de la defensa.
