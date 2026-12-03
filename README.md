# PORTVISION

**De los datos a las decisiones.** Prototipo académico de inteligencia operativa para productividad de grúas de muelle, demoras de la escala y comparación de mejoras.

Proyecto independiente de la versión anterior PORT PERFORMANCE 360. Su dirección visual y funcional se basa en el documento suministrado por el estudiante: **PORTVISION — Documento maestro del producto, experiencia visual y plan de desarrollo, versión visual actualizada, noviembre de 2026**.

## Problema y alcance
La grúa no alcanza la meta y la operación del buque puede prolongarse. PORTVISION permite detectar la brecha, revisar qué demoras la explican, evaluar una alternativa y registrar una acción para comprobarla después.

**Detectar · Diagnosticar · Simular · Actuar · Medir**

Incluye cinco áreas funcionales: escala del buque; productividad por grúa; registro y Pareto de demoras; simulador de decisiones; plan de mejora. Inicio e informes reúnen los resultados. No es un sistema de garita, patio, inventario ni mantenimiento predictivo.

## Cómo abrir
1. Descargar el proyecto completo y extraerlo.
2. Abrir `index.html` con doble clic en Chrome o Edge.
3. Conservar `css/`, `js/`, `assets/` y `data/` junto al HTML.

La consulta del dashboard no requiere servidor, instalación ni claves. Los archivos JavaScript se cargan como scripts locales; no depende de solicitar el JSON con `fetch` al abrir mediante `file://`. Node.js solo se necesita para regenerar archivos de datos o ejecutar las pruebas de desarrollo, no para usar la página.

### Entrega HTML autónoma
`assets/descargas/PORTVISION.html` contiene todos los estilos y scripts en un solo archivo y se puede abrir sin internet. `assets/descargas/PORTVISION-proyecto-completo.zip` incluye el código editable, la copia autónoma, las pruebas, la documentación y el informe PDF. El archivo `assets/descargas/descargar.html` ofrece los botones de descarga.

Para regenerar ambas entregas, ejecuta `python scripts/exportar-html.py`. Los procedimientos de la copia local se guardan en su propio navegador; el progreso de la web publicada no se incorpora al archivo. Si el navegador bloquea el almacenamiento local, el procedimiento sigue funcionando en memoria mientras la página permanezca abierta y muestra un aviso al intentar guardarlo.

### Informe académico en PDF
El documento principal está en `assets/documentos/PORTVISION-Informe-Academico.pdf`. Es un informe de análisis con introducción, metodología, fundamentos, resultados, discusión, recomendaciones, conclusiones y referencias. Conserva 18 páginas, los logos institucionales y de PORTVISION, texto justificado y once capturas con su interpretación inmediatamente debajo. No contiene guion, preguntas de defensa ni instrucciones de instalación. Los enlaces anteriores de informe también remiten a esta revisión. El ZIP incorpora únicamente el PDF académico vigente para evitar copias repetidas.

## Datos de demostración
**Datos simulados para fines académicos.** No existe integración en tiempo real con una terminal y los nombres de buques no representan una flota validada.

- Muestra inicial: 15 escalas sintéticas en el período del 1 al 30 de noviembre de 2026.
- Semilla base: `2026`; la generación debe ser determinista para reproducir el mismo período.
- Dotación simulada: entre 2 y 6 grúas por buque. Es un supuesto de la demostración, no una regla de dimensionamiento de una terminal real.
- Cada escala incluye ATA, ATB, Commence, Complete, ATD, movimientos y registros por grúa.
- Cada demora tiene identificador, causa, clasificación, inicio, fin y duración; se conserva la separación terminal/no terminal.
- Los filtros y las cifras parten del mismo conjunto de registros. Cambiar el período de demostración no recupera registros reales del puerto.

El generador se encuentra en `data/generar.cjs`. Ejecutarlo desde la raíz del proyecto con `node data/generar.cjs`. El modelo de cálculo se encuentra en `js/model.js`; sus pruebas, en `tests/model.cjs`.

## Cálculos y lectura
La meta académica inicial de GMPH es **22 movimientos por hora**. Es una referencia del documento maestro, no un estándar universal de la industria. Los otros KPI son informativos mientras el grupo o la terminal no aprueben y justifiquen una meta.

Las tasas agregadas son **suma de movimientos dividida entre suma de los tiempos correspondientes**. No se promedian tasas individuales sin ponderación. Los denominadores cero, negativos o incoherentes deben producir una condición sin dato válido, no un rendimiento aparente.

Para Crane Intensity, el prototipo interpreta working time como la ventana bruta asignada: suma de horas brutas / suma de la ventana bruta más larga de cada escala. Confirmar esa convención con el profesor antes de la entrega.

Las horas de demora acumuladas entre equipos son **horas-grúa**. Pueden ocurrir al mismo tiempo y no equivalen a horas transcurridas del buque. BP utiliza ATB–ATD; VOR utiliza Commence–Complete. Las demoras no terminales están incluidas una sola vez dentro del total de demoras.

Ver las diez fichas técnicas en `docs/fichas_kpi.md` y los tres cálculos didácticos comprobables en `docs/verificacion_manual.md`.

## Simulador y supuestos
La situación actual procede de las escalas seleccionadas. La propuesta modifica únicamente las demoras terminales relacionadas con los controles:

- Disponibilidad de camiones internos: referencia de 4 camiones por grúa. Espera propuesta = espera registrada × 4 / camiones, dentro del rango exploratorio de 2–10 camiones por grúa. Es un supuesto de sensibilidad, no un modelo de colas calibrado.
- Relevo de turno: referencia de 45 minutos; el control aplica un factor a la demora de relevo registrada.
- Reducción de averías: porcentaje supuesto sobre la demora clasificada como avería terminal.

Se conservan movimientos, trabajo neto y demoras externas. El escenario compara productividad, horas-grúa y la brecha frente a la meta. Reducir demora puede aumentar GMPH y GCR; no mejora automáticamente NCR cuando la velocidad de trabajo neta permanece fija.

Los resultados **no garantizan ahorros**. No se convierte una hora-grúa recuperada en una hora de estadía del buque. La permanencia del buque depende de concurrencia de equipos, secuencia, bahías y restricciones que requieren un modelo específico. Antes de una aplicación comercial deben calibrarse el generador, la disponibilidad, las metas y los efectos de las intervenciones con datos de una terminal.

## Calidad y verificación
La validación debe comprobar orden temporal, duraciones positivas, eventos sin duplicación ni solapamiento que produzca doble conteo, tasas coherentes, filtros e invariantes del simulador.

Comandos de desarrollo:

```sh
node tests/model.cjs
```

Abrir también `index.html` en navegador para comprobar navegación, estados vacíos, filtros, etiquetas, controles y legibilidad en escritorio y móvil. La ejecución de pruebas automáticas no sustituye la revisión visual ni la defensa del grupo.

## Estructura

```text
index.html
css/
js/                 # Datos, fórmulas y presentación
assets/             # Recursos visuales del prototipo
data/               # Generador y archivos de muestra
docs/               # Fichas, cálculos y bitácora de IA
presentacion/       # Guion de demostración y defensa
tests/              # Verificación del modelo
```

## Equipo y entrega (completar)
- Integrantes: pendiente.
- Grupo: pendiente.
- Profesor/curso: Medición y Rendimiento de Terminales Portuarias; confirmar datos de entrega con el grupo.
- Fecha de entrega: pendiente.
- Reparto de módulos y revisiones: pendiente.

Cada integrante debe aportar sus propios commits y revisiones. El prototipo no acredita participación, presentación, aprobación docente ni validación operacional ya realizada. No se incluyen contraseñas, tokens ni claves en el código.

## Entrega y límites de verificación
PORTVISION es un proyecto nuevo, separado del dashboard PORT PERFORMANCE anterior. En GitHub se guarda en la rama `portvision`; `main` conserva la versión previa. La publicación de PORTVISION utiliza su propia identidad de Sites.

Verificación: `node tests/model.cjs` y `node tests/interface.cjs`. La segunda usa DOM simulado y comprueba las ocho vistas, alcance de filtros/escena, escenario base, fechas de enero, persistencia de acciones y ayuda de KPI. No sustituye una revisión visual completa en navegador.

Para compartir trabajo del plan entre computadoras, descarga su respaldo JSON; el almacenamiento de acciones en esta entrega es local al navegador. No hay integración real con una terminal ni usuarios/roles operativos compartidos.

## Simulación en vivo y Actuar
Pulsa **Iniciar** en la consola de simulación. Cada 3 segundos de la aplicación avanza un paso de 5 minutos simulados; los movimientos, los eventos y los indicadores se actualizan. **Pausar** detiene los pasos y **Restaurar muestra** recupera el punto de partida sin modificar los datos originales. Cambiar de período crea una sesión nueva. No se recibe telemetría de un puerto real.

Las opciones de buque y grúa están junto a la escena. El dibujo usa exactamente los equipos de la escala (2–6), con plumas y carga sobre la cubierta, y mantiene la fase de animación entre actualizaciones. La preferencia de movimiento reducido del dispositivo se respeta.

**Actuar / Soluciones** muestra procedimientos por causa para la selección actual: equipo/buque afectado, cuatro pasos, responsable propuesto, plazo e indicador de comprobación. El procedimiento se abre en una ventana; Iniciar fija una fecha y hora límite real. Las recomendaciones no ejecutan órdenes sobre una terminal real. Mientras se consulta un procedimiento, el refresco automático no reemplaza su ventana; «Actualizar diagnóstico» permite refrescarlo cuando se necesite.

Pruebas adicionales: `node tests/live.cjs` (100 pasos coherentes y restauración) y `node tests/action-guidance.cjs` (instrucciones para las seis causas).

## Vista desde el muelle, aprendizaje y evolución
La escena principal ocupa el ancho disponible: el puerto y sus carriles están en primer plano, con el buque y el mar al fondo. Cada grúa visible tiene un ciclo ilustrativo de recogida en cubierta, transferencia, depósito en el tractor, salida cargada y llegada vacía. La simulación mantiene los ciclos entre refrescos y detiene individualmente equipos que registran demora; una pausa global congela todos. El movimiento no representa telemetría ni cada movimiento contabilizado del motor de datos.

Grúas incluye una ficha ilustrada por identificador de equipo y conserva su estado/causa de demora. Antes de iniciar, muestra Asignada. Productividad explica GMPH, GCR y NCR con lecturas sencillas, tiempos y detalles desplegables. Informes contiene diez fichas educativas con significado, utilidad, fórmula, unidad y alcance.

Soluciones con plazo reemplaza las secciones «Tu decisión de mejora», «Ciclo de validación» y «Mis tareas para mejorar». Cada solución abre cuatro pasos y permite iniciar, confirmar avances, reprogramar el plazo y guardar la revisión. Las confirmaciones son manuales y no cambian los KPI ni acreditan mejora operacional.

Evolución muestra hasta 60 puntos de cada selección durante la sesión. Separa el GMPH actual simulado del escenario estimado; cambiar un control solo cambia la proyección. Los ajustes quedan señalados. El gráfico describe cambios, sin atribuirlos automáticamente a una acción. Cambiar de período o restaurar la muestra reinicia la serie; no es un historial persistente entre dispositivos.

Verificación adicional: tests/scene.cjs, tests/history.cjs y tests/learn.cjs. La prueba de interfaz cubre la integración de fichas, diez KPI, procedimientos, referencia vacía y evolución de dos pasos.

## Procedimientos y plazos de atención
Las seis causas tienen instrucciones específicas: transporte 60 min, preparación de relevo 45 min, diagnóstico/plan de avería 2 h, coordinación de tapas 60 min, revisión de clima 30 min y confirmación/escalamiento de naviera 60 min. Son plazos propuestos de atención o revisión, no garantías de eliminación de la demora. Clima exige condiciones y autorización antes de reanudar; una avería requiere liberación técnica.

El botón «Ver procedimiento y plazo» abre una ventana con alcance, pasos, tiempos orientativos y forma de comprobar el resultado. «Iniciar procedimiento» fija la fecha y hora límite desde ese momento; las fechas se muestran en hora de Panamá. Los plazos usan tiempo real y no el reloj acelerado de la simulación. Se puede ajustar el responsable y ampliar/reprogramar el plazo. La revisión se guarda después de confirmar los cuatro pasos.

La clave de almacenamiento nueva es portvision-procedures-v1. Cada procedimiento queda separado por período, buque, grúa, turno y causa; las entradas desde una ficha de grúa limitan su alcance a ese equipo. Los datos del antiguo plan no se borran del navegador, aunque su interfaz ya no se muestra. El respaldo del informe JSON incluye los procedimientos; no hay sincronización entre navegadores ni órdenes a una terminal.

Pruebas: tests/procedures.cjs comprueba catálogo, contexto, inmutabilidad, fechas, vencimientos y revisión. tests/interface.cjs recorre apertura, inicio, plazo, confirmación, persistencia, alcance por equipo y conservación de los KPI. Las otras seis suites del dashboard permanecen aprobadas.
