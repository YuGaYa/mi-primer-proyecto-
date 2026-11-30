/* PORTVISION — motor de demostración en vivo, sin conexión a una terminal real.
   Cada tick avanza cinco minutos simulados; la cadencia de pantalla es independiente. */
(function (root) {
  'use strict';
  const STEP_SECONDS = 300, STEP_MS = STEP_SECONDS * 1000, HOUR_MS = 3600000;
  const clone = value => JSON.parse(JSON.stringify(value));
  const LABEL = 'Simulación en vivo';
  function create(calls) {
    if (!Array.isArray(calls)) throw new TypeError('La simulación requiere una lista de escalas.');
    const baseline = clone(calls);
    return { baseline, calls: clone(baseline), tickCount: 0, elapsedSeconds: 0, events: [], label: LABEL };
  }
  function phase(tick, callIndex, craneIndex) {
    const code = (tick + callIndex * 5 + craneIndex * 3) % 12;
    if (code === 0 || code === 1) return { kind: 'delay', cause: 'Falta de camiones', type: 'terminal' };
    if (code === 3) return { kind: 'delay', cause: 'Cambio de turno', type: 'terminal' };
    if (code === 6) return { kind: 'delay', cause: 'Avería', type: 'terminal' };
    if (code === 9) return { kind: 'delay', cause: 'Clima', type: 'external' };
    if (code === 11) return { kind: 'delay', cause: 'Solicitud de la línea', type: 'external' };
    return { kind: 'operation', cause: 'Movimiento de contenedores', type: null };
  }
  function tick(session) {
    if (!session || !Array.isArray(session.calls)) throw new TypeError('Sesión de simulación inválida.');
    const tickNumber = session.tickCount + 1, nextEvents = [];
    session.calls.forEach((call, callIndex) => {
      const oldComplete = Date.parse(call.complete), oldAtd = Date.parse(call.atd);
      const postHoursMs = oldAtd - oldComplete;
      call.cranes.forEach((crane, craneIndex) => {
        const startAt = Date.parse(crane.startedAt || call.commence);
        const previousEnd = Date.parse(crane.endedAt || new Date(startAt + crane.grossHours * HOUR_MS).toISOString());
        if (!Number.isFinite(startAt) || !Number.isFinite(previousEnd)) throw new TypeError('Una grúa no tiene marcas temporales válidas.');
        const finish = previousEnd + STEP_MS, status = phase(tickNumber, callIndex, craneIndex);
        const eventId = ['LIVE', call.id, crane.id, tickNumber].join('-');
        let movesAdded = 0;
        if (status.kind === 'delay') {
          crane.delays.push({ id: eventId, cause: status.cause, type: status.type, start: new Date(previousEnd).toISOString(), end: new Date(finish).toISOString(), hours: STEP_MS / HOUR_MS });
        } else {
          // Alternar 2 y 3 movimientos por paso conserva un ritmo activo ilustrativo de 24–36 mov/h.
          movesAdded = 2 + ((tickNumber + craneIndex + callIndex) % 2);
          crane.moves += movesAdded;
        }
        crane.startedAt = new Date(startAt).toISOString();
        crane.endedAt = new Date(finish).toISOString();
        crane.grossHours = (finish - startAt) / HOUR_MS;
        crane.liveState = status.kind === 'operation' ? 'operando' : 'demora';
        crane.liveCause = status.cause;
        nextEvents.push({
          id: eventId, tick: tickNumber, callId: call.id, code: call.code, vessel: call.name,
          craneId: crane.id, kind: status.kind, cause: status.cause, type: status.type,
          start: new Date(previousEnd).toISOString(), end: new Date(finish).toISOString(),
          hours: STEP_MS / HOUR_MS, movesAdded
        });
      });
      const latestCrane = Math.max(oldComplete, ...call.cranes.map(crane => Date.parse(crane.endedAt)));
      if (Number.isFinite(latestCrane) && latestCrane > oldComplete) {
        call.complete = new Date(latestCrane).toISOString();
        call.atd = new Date(latestCrane + postHoursMs).toISOString();
      }
    });
    session.tickCount = tickNumber;
    session.elapsedSeconds = tickNumber * STEP_SECONDS;
    session.events = session.events.concat(nextEvents).slice(-1000);
    return snapshot(session);
  }
  function snapshot(session) {
    if (!session || !Array.isArray(session.calls)) throw new TypeError('Sesión de simulación inválida.');
    const ends = session.calls.flatMap(call => call.cranes.map(crane => Date.parse(crane.endedAt || call.complete))).filter(Number.isFinite);
    const simulatedAt = ends.length ? new Date(Math.max(...ends)).toISOString() : null;
    const h = Math.floor(session.elapsedSeconds / 3600), m = Math.floor(session.elapsedSeconds / 60) % 60, s = session.elapsedSeconds % 60;
    return {
      calls: session.calls, tickCount: session.tickCount, elapsedSeconds: session.elapsedSeconds,
      stepSeconds: STEP_SECONDS, time: simulatedAt, simulatedAt,
      elapsedLabel: [h, m, s].map(value => String(value).padStart(2, '0')).join(':'),
      label: LABEL, events: session.events.slice(-10), mode: 'simulation', connectedToTerminal: false
    };
  }
  function reset(session) {
    if (!session || !Array.isArray(session.baseline)) throw new TypeError('Sesión de simulación inválida.');
    session.calls = clone(session.baseline);
    session.tickCount = 0; session.elapsedSeconds = 0; session.events = []; session.label = LABEL;
    return snapshot(session);
  }
  const api = { create, tick, snapshot, reset, stepSeconds: STEP_SECONDS };
  root.PVLive = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
