/* Procedimientos propuestos: registran una revisión del usuario, no órdenes ni mejoras ejecutadas. */
(function (root) {
  'use strict';
  const MINUTE = 60000;
  const catalog = {
    'Falta de camiones': {
      cause: 'Falta de camiones', type: 'terminal', title: 'Coordina el siguiente camión y reduce la espera',
      summary: 'Confirma dónde está el transporte, acuerda una asignación y comprueba el ciclo del equipo afectado.',
      owner: 'Coordinador de transporte interno', dueMinutes: 60,
      deadlineLabel: 'Primera atención en 15 min · comprobación en 60 min',
      measure: 'Minutos de espera sin camión, viajes por hora y GMPH de la misma grúa.',
      success: 'Asignación confirmada y comprobación del ciclo registrada; cualquier mejora requiere comparar mediciones.',
      safety: 'Comprueba rutas y capacidad del patio antes de aumentar vehículos; no despaches hacia una zona sin autorización.',
      steps: [
        { title: 'Ubica la espera', detail: 'Confirma la grúa y el buque afectados, la hora de inicio y la ubicación de los camiones asignados.', byMinutes: 5 },
        { title: 'Acuerda el transporte disponible', detail: 'Contacta al despacho y confirma qué camión vacío puede atender a la grúa y cuánto tardará en llegar.', byMinutes: 15 },
        { title: 'Coordina la asignación', detail: 'Acuerda el recorrido y la recepción en patio con el supervisor; utiliza la flota autorizada y registra cualquier bloqueo.', byMinutes: 30 },
        { title: 'Comprueba y registra el resultado', detail: 'Revisa un ciclo de atención, anota la espera y los viajes realizados y compara el GMPH en un período equivalente.', byMinutes: 60 }
      ]
    },
    'Cambio de turno': {
      cause: 'Cambio de turno', type: 'terminal', title: 'Deja preparado el próximo relevo',
      summary: 'Organiza personal, pendientes y controles antes del cambio; ajusta la preparación al horario real del relevo.',
      owner: 'Supervisor de turno', dueMinutes: 45,
      deadlineLabel: 'Preparación en 45 min · ejecución según el horario del relevo',
      measure: 'Minutos de relevo, espera por personal y hora real de reinicio.',
      success: 'Personal y entrega confirmados, con responsable de medir el relevo cuando ocurra.',
      safety: 'No omitas inspecciones, descansos ni controles obligatorios para cumplir el plazo propuesto.',
      steps: [
        { title: 'Confirma el horario y el personal', detail: 'Identifica cuándo será el próximo relevo y confirma que el personal autorizado estará disponible.', byMinutes: 10 },
        { title: 'Prepara la entrega', detail: 'Anota estado del equipo, trabajo pendiente, secuencia del buque y alertas que debe conocer el nuevo turno.', byMinutes: 20 },
        { title: 'Coordina el punto de relevo', detail: 'Acuerda con supervisión el lugar, los medios de comunicación y los controles necesarios para una entrega segura.', byMinutes: 30 },
        { title: 'Define la comprobación posterior', detail: 'Confirma quién registrará inicio, fin y espera del relevo; acuerda revisar esos tiempos al terminar el cambio.', byMinutes: 45 }
      ]
    },
    'Avería': {
      cause: 'Avería', type: 'terminal', title: 'Obtén un diagnóstico y un plan de atención',
      summary: 'Coordina la revisión técnica del equipo detenido y deja definido el siguiente paso; el plazo no garantiza su reparación.',
      owner: 'Supervisor de mantenimiento', dueMinutes: 120,
      deadlineLabel: 'Diagnóstico inicial y plan de atención en 2 h',
      measure: 'Tiempo hasta el diagnóstico, horas de avería y repetición del fallo.',
      success: 'Diagnóstico o estado de la revisión registrado, con responsable, recursos y próxima actualización definidos.',
      safety: 'El aislamiento y las pruebas corresponden al personal autorizado. No reinicies la grúa sin liberación técnica.',
      steps: [
        { title: 'Notifica y asegura la situación', detail: 'Registra equipo, síntoma y hora de parada; avisa al supervisor para que personal autorizado aplique el procedimiento de seguridad.', byMinutes: 5 },
        { title: 'Solicita la revisión técnica', detail: 'Confirma técnico responsable y llegada prevista; comunica los síntomas y el historial disponible de la falla.', byMinutes: 15 },
        { title: 'Revisa diagnóstico y recursos', detail: 'Solicita el estado del diagnóstico, las piezas y el personal necesarios; registra lo que todavía no se ha confirmado.', byMinutes: 60 },
        { title: 'Acuerda el plan y la próxima revisión', detail: 'Deja documentado el plan de atención y su siguiente actualización. Cualquier retorno depende de pruebas y autorización técnica.', byMinutes: 120 }
      ]
    },
    'Tapas de escotilla': {
      cause: 'Tapas de escotilla', type: 'terminal', title: 'Coordina la secuencia de tapas y sus recursos',
      summary: 'Confirma qué tapa se moverá, qué recursos necesita y quién autoriza la secuencia de trabajo.',
      owner: 'Planificador de buque y supervisor de muelle', dueMinutes: 60,
      deadlineLabel: 'Coordinación de secuencia y recursos en 60 min',
      measure: 'Minutos de espera por tapas y cumplimiento de la secuencia acordada.',
      success: 'Secuencia, recursos y autorizaciones confirmados, o bloqueo identificado con siguiente revisión.',
      safety: 'Respeta el plan de izaje y la zona de exclusión; no sustituyas las autorizaciones por una confirmación de esta pantalla.',
      steps: [
        { title: 'Identifica la tapa y la secuencia', detail: 'Confirma con planificación y el buque la tapa que se requiere y la operación que está esperando.', byMinutes: 15 },
        { title: 'Comprueba recursos y zona de trabajo', detail: 'Solicita confirmación de equipo, aparejos, personal autorizado y zona de exclusión necesarios.', byMinutes: 30 },
        { title: 'Confirma la autorización', detail: 'Acuerda el momento de la maniobra con los responsables y registra cualquier autorización o recurso pendiente.', byMinutes: 45 },
        { title: 'Registra el estado y la siguiente revisión', detail: 'Documenta la secuencia acordada o el bloqueo. Si la maniobra se realiza, registra sus tiempos según el procedimiento autorizado.', byMinutes: 60 }
      ]
    },
    'Clima': {
      cause: 'Clima', type: 'external', title: 'Revisa las condiciones y coordina una respuesta segura',
      summary: 'Verifica límites operativos y documenta la decisión. El plazo corresponde a una revisión, no al fin del clima adverso.',
      owner: 'Supervisor de operaciones y seguridad', dueMinutes: 30,
      deadlineLabel: 'Primera revisión de condiciones en 30 min',
      measure: 'Tiempo de suspensión y tiempo entre autorización y reinicio seguro.',
      success: 'Condiciones y decisión registradas, con siguiente revisión definida si continúa la suspensión.',
      safety: 'Mantén la suspensión cuando corresponda. La reanudación requiere condiciones dentro de límites y autorización del responsable.',
      steps: [
        { title: 'Registra la condición observada', detail: 'Anota el equipo afectado, la hora y la información meteorológica autorizada disponible; no supongas que la condición ya terminó.', byMinutes: 5 },
        { title: 'Contrasta los límites operativos', detail: 'Consulta con seguridad los límites aplicables al equipo y confirma la decisión de suspensión o continuidad autorizada.', byMinutes: 10 },
        { title: 'Coordina recursos y comunicación', detail: 'Informa al personal afectado y prepara recursos sin iniciar maniobras que no estén autorizadas.', byMinutes: 15 },
        { title: 'Reevalúa y fija la siguiente revisión', detail: 'Registra la decisión del responsable. Si persiste la condición, mantén la suspensión y acuerda otro momento de revisión.', byMinutes: 30 }
      ]
    },
    'Solicitud de la línea': {
      cause: 'Solicitud de la línea', type: 'external', title: 'Confirma la instrucción o escala el pendiente',
      summary: 'Identifica qué decisión de la naviera falta, solicita respuesta y comunica el efecto en la secuencia del buque.',
      owner: 'Coordinador de agencia o línea naviera', dueMinutes: 60,
      deadlineLabel: 'Confirmación o escalamiento del pendiente en 60 min',
      measure: 'Minutos de espera por instrucciones y cambios tardíos recibidos.',
      success: 'Instrucción autorizada recibida o escalamiento documentado, con siguiente revisión acordada.',
      safety: 'No ejecutes cambios de carga o secuencia sin la autorización correspondiente de los responsables.',
      steps: [
        { title: 'Define la instrucción pendiente', detail: 'Registra qué decisión impide continuar, la escala afectada y quién tiene autoridad para responder.', byMinutes: 10 },
        { title: 'Solicita confirmación', detail: 'Envía la consulta por el canal operativo acordado y confirma quién atiende la solicitud y cuándo actualizará su estado.', byMinutes: 20 },
        { title: 'Comunica el impacto', detail: 'Informa al planificador y al supervisor sobre la espera y las operaciones que podrían verse afectadas.', byMinutes: 40 },
        { title: 'Confirma o escala y deja constancia', detail: 'Si llega la autorización, acuerda la secuencia antes de aplicarla. Si no llega, escala el pendiente y fija una nueva revisión.', byMinutes: 60 }
      ]
    }
  };
  function freeze(value) { Object.values(value).forEach(v => { if (v && typeof v === 'object') freeze(v); }); return Object.freeze(value); }
  freeze(catalog);
  const hasCause = cause => typeof cause === 'string' && Object.prototype.hasOwnProperty.call(catalog, cause);
  const validTime = v => Number.isFinite(v) && Number.isFinite(new Date(v).getTime());
  const validMinutes = v => Number.isInteger(v) && v >= 1 && v <= 10080;
  const text = v => typeof v === 'string' && v.trim().length > 0;
  function copy(value) { try { return JSON.parse(JSON.stringify(value)); } catch { return null; } }
  function validSteps(steps, progress) {
    return Array.isArray(steps) && steps.length === 4 && steps.every(s => s && text(s.title) && text(s.detail) && validMinutes(s.byMinutes) && (!progress || typeof s.done === 'boolean' && (s.done ? validTime(s.confirmedAt) : s.confirmedAt === null)));
  }
  function validState(state) {
    return !!(state && hasCause(state.cause) && text(state.scopeKey) && text(state.owner) && validTime(state.startedAt) && validTime(state.dueAt) && validMinutes(state.deadlineMinutes) && validSteps(state.steps, true) && (state.reviewedAt === null || validTime(state.reviewedAt) && state.steps.every(s => s.done)));
  }
  function list(records, model) {
    if (!Array.isArray(records) || !records.length || !model || typeof model.causes !== 'function' || typeof model.aggregate !== 'function') return [];
    let causes, aggregate;
    try { causes = model.causes(records); aggregate = model.aggregate(records); } catch { return []; }
    if (!Array.isArray(causes)) return [];
    const scopeCodes = [...new Set(records.map(r => r.code || r.callId).filter(text))];
    const baselineGmph = Number.isFinite(aggregate && aggregate.gmph) && aggregate.gmph >= 0 ? aggregate.gmph : null;
    return causes.filter(c => c && hasCause(c.cause) && c.type === catalog[c.cause].type && Number.isFinite(c.hours) && c.hours > 0 && Number.isFinite(c.percent) && c.percent >= 0 && c.percent <= 100).map(c => {
      let impacted = null, highest = 0;
      records.forEach(row => {
        const total = Array.isArray(row.delays) ? row.delays.filter(d => d.cause === c.cause && d.type === c.type && Number.isFinite(d.hours) && d.hours > 0).reduce((n, d) => n + d.hours, 0) : 0;
        if (total > highest) { highest = total; impacted = row; }
      });
      if (!impacted) return null;
      return { ...copy(catalog[c.cause]), hours: c.hours, percent: c.percent, crane: impacted.crane || impacted.id || '', vessel: impacted.vessel || impacted.vesselName || '', callId: impacted.callId || '', scopeCodes: scopeCodes.slice(), baselineGmph };
    }).filter(Boolean);
  }
  function create(recommendation, options, nowMs) {
    options = options && typeof options === 'object' ? options : {};
    const r = recommendation, entry = r && hasCause(r.cause) && catalog[r.cause];
    if (!entry || r.type !== entry.type || !text(r.title) || !validSteps(r.steps, false) || !validTime(nowMs) || !text(options.scopeKey)) return null;
    if (r.hours !== undefined && (!Number.isFinite(r.hours) || r.hours < 0) || r.percent !== undefined && (!Number.isFinite(r.percent) || r.percent < 0 || r.percent > 100) || r.baselineGmph !== undefined && r.baselineGmph !== null && (!Number.isFinite(r.baselineGmph) || r.baselineGmph < 0)) return null;
    const minutes = options.minutes === undefined ? r.dueMinutes : options.minutes;
    const owner = options.owner === undefined ? r.owner : options.owner;
    const snapshot = copy(r), dueAt = nowMs + minutes * MINUTE;
    if (!validMinutes(minutes) || !text(owner) || !snapshot || !validTime(dueAt)) return null;
    return { cause: r.cause, scopeKey: options.scopeKey, owner: owner.trim(), startedAt: nowMs, dueAt, deadlineMinutes: minutes, steps: snapshot.steps.map(s => ({ title: s.title, detail: s.detail, byMinutes: s.byMinutes, done: false, confirmedAt: null })), reviewedAt: null, recommendation: snapshot };
  }
  function markStep(state, index, done, nowMs) {
    if (!validState(state) || !Number.isInteger(index) || index < 0 || index >= state.steps.length || typeof done !== 'boolean' || !validTime(nowMs)) return state;
    const next = copy(state); if (!next) return state;
    next.steps[index].done = done;
    next.steps[index].confirmedAt = done ? state.steps[index].done ? state.steps[index].confirmedAt : nowMs : null;
    if (!done) next.reviewedAt = null;
    return next;
  }
  function finish(state, nowMs) {
    if (!validState(state) || !validTime(nowMs) || !state.steps.every(s => s.done)) return null;
    const next = copy(state); if (!next) return null;
    next.reviewedAt = nowMs; return next;
  }
  function setDeadline(state, minutes, nowMs) {
    if (!validState(state) || !validMinutes(minutes) || !validTime(nowMs) || !validTime(nowMs + minutes * MINUTE)) return state;
    const next = copy(state); if (!next) return state;
    next.deadlineMinutes = minutes; next.dueAt = nowMs + minutes * MINUTE; return next;
  }
  function status(state, nowMs) {
    if (!validState(state) || !validTime(nowMs)) return { code: 'pending', label: 'Por iniciar', remainingMinutes: null };
    if (state.reviewedAt !== null) return { code: 'reviewed', label: 'Revisión completada', remainingMinutes: null };
    const difference = state.dueAt - nowMs;
    const remainingMinutes = difference < 0 ? -Math.ceil(-difference / MINUTE) : Math.ceil(difference / MINUTE);
    return { code: difference <= 0 ? 'overdue' : 'active', label: difference <= 0 ? 'Plazo vencido' : 'En curso', remainingMinutes };
  }
  const api = { catalog, list, create, markStep, finish, setDeadline, status };
  root.PVProcedures = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
