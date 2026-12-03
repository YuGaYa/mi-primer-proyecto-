# Bitácora de IA · PORTVISION

## Reinicio del proyecto
El estudiante pidió empezar desde cero y adjuntó `PORTVISION_documento_maestro_visual_actualizado.pdf`, indicando que el producto debía seguir su idea y la imagen incluida. El proyecto anterior permanece separado; esta entrega implementa una nueva identidad y estructura.

## Requisitos adoptados
- Marca PORTVISION y guía «De los datos a las decisiones».
- Navegación horizontal, cuatro KPI principales, escena central de buque/grúas/camiones y diagnóstico asociado a las demoras.
- Cinco módulos funcionales: escalas, productividad de grúas, demoras, simulación y mejora; inicio e informes como vistas de apoyo.
- Meta GMPH de 22 movimientos/hora como referencia académica; otros KPI informativos salvo meta sustentada.
- Quince escalas sintéticas reproducibles con semilla base 2026; clasificación separada de eventos terminales y no terminales.
- Datos y cálculos funcionales; no copiar los valores de la imagen como resultados estáticos.

## Decisiones metodológicas
Las tasas agregadas deben ser cocientes de sumas. GCR excluye solo demoras no terminales. NCR excluye todas las demoras, contabilizando las no terminales una sola vez. Las ventanas BP y VOR son diferentes.

El simulador conserva movimientos y trabajo neto, modifica demoras terminales según camiones, relevo y reducción supuesta de averías, y conserva las demoras externas. No equipara horas-grúa recuperadas con horas de estadía del buque ni garantiza resultados operativos.

## Controles previstos
Verificar fórmulas con el ejemplo 450 movimientos, 18 horas brutas, 2 horas externas y 4 horas totales. Revisar cronología, duplicación, solapamientos, agregaciones, filtros y conservación del volumen. La ejecución y el resultado de las pruebas deben registrarse conforme se realicen; este documento no inventa pruebas ya aprobadas ni participación estudiantil.

## Pendientes del grupo
Completar integrantes y reparto; revisar los tres cálculos manualmente; justificar o aprobar las metas; validar los supuestos con el profesor; aportar commits reales de cada integrante; ensayar la exposición y documentar evidencia de cualquier piloto. Si se usa fuera del aula, integrar datos autorizados de una terminal y calibrar el modelo.

## Integración y verificación
Se implementan navegación horizontal y ocho vistas que cubren los cinco módulos, escena de escala con alerta calculada, KPI explicados mediante ayuda, Pareto y eventos, Decision Lab con tres controles y comparación, Action Center editable con causa/responsable/plazo/evidencia y medición antes/después, informes y descarga de datos.

La revisión detectó y corrigió dos incoherencias: al elegir una grúa de la escena se selecciona también su escala; el filtro de turno se aplica a la escena y el detalle de escala no muestra un buque sin el equipo filtrado.

Pruebas ejecutadas: tests/model.cjs y tests/interface.cjs. La interfaz se ejecuta en un DOM simulado: no equivale a comprobación visual en navegador. El entorno no ofreció la herramienta de navegador para QA, por lo que se omitió la vista previa conforme al flujo de Sites. Publicación verificada por el servicio de alojamiento.

PORTVISION se conserva como proyecto nuevo. El sitio anterior y su rama main permanecen disponibles. Rama de trabajo prevista para el nuevo código: portvision.

## Simulación en vivo, Actuar y escena sobre el buque
El usuario solicitó información en vivo y confirmó explícitamente «Por ahora, usar simulación en vivo». Se incorpora un motor de pasos deterministas, separado de los datos originales, con iniciar/pausar/restaurar, movimientos y demoras clasificados y trazabilidad de los últimos eventos. No se afirma conexión real.

Actuar muestra la principal causa de la selección, tres pasos concretos, responsable, medición y control. Puede convertirse en acción editable. La escena coloca 2–6 grúas y sus cargas sobre la cubierta, con selectores de buque/equipo y animación opcional. Se validan secuencias, estados, filtros, restauración y fórmulas con pruebas; no se presenta el DOM simulado como una revisión visual completa.

## Revisión solicitada: vista puerto a mar y lectura sencilla
Se amplió la escena para mostrar la carga desde el buque hacia tractores en primer plano, con ciclos coordinados por equipo y detención individual por demora simulada. Se añadieron fichas ilustradas de grúas, explicaciones sencillas de productividad, diez fichas educativas KPI, instrucciones de tareas y comparación antes/después con referencia obligatoria.

Se incorporó una serie temporal por selección: datos actuales simulados frente al escenario estimado. Los ajustes del simulador no se presentan como mejoras ejecutadas. La gráfica señala el primer aumento observado en la simulación y explica el límite de interpretación causal.

Revisión independiente y siete pruebas aprobadas: model, live, action-guidance, scene, history, learn e interface. La revisión corrigió el estado de equipo antes de iniciar y la conversión errónea de referencia vacía a cero. Se comprobó el alcance de filtros, pausa y continuidad de fase, ciclo camión-carga, guía de diez KPI, almacenamiento local y separación entre serie y proyección. No se realizó QA visual porque no hay herramienta de navegador disponible; no se afirma validación portuaria real.

## Simplificación de Soluciones y procedimientos con plazo
A solicitud del usuario se retiran los bloques Tu decisión de mejora, Ciclo de validación y Mis tareas para mejorar. La vista Soluciones presenta tarjetas por las seis causas, con instrucciones concretas, responsable propuesto y plazo. El botón abre un procedimiento de cuatro pasos; el usuario lo inicia, confirma avances y guarda la revisión. La fecha límite se fija al iniciar y puede reprogramarse; el reloj utiliza tiempo real en hora de Panamá.

Las recomendaciones desde Demoras, Grúas y Simulador abren la misma ventana con su causa y alcance. El caso de una tarjeta de grúa se limita a ese identificador. Se conserva el modelo KPI y no se atribuyen mejoras por marcar casillas. Los plazos de clima/naviera son de revisión o coordinación; avería plantea diagnóstico/plan, sin garantizar reparación. Los registros antiguos no se eliminan del almacenamiento del navegador.

Se verifican ocho suites: model, live, action-guidance, scene, history, learn, procedures e interface. Las nuevas pruebas cubren inicio, plazo, pasos, cierre, reapertura, persistencia y alcance sin modificar los registros de producción.
