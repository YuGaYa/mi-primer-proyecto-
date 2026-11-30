/* PORTVISION — fórmulas académicas: agregación por cociente de sumas. */
(function (root) {
  'use strict';
  const HOUR = 3600000, sum = (items, pick) => items.reduce((value, item) => value + pick(item), 0);
  const ratio = (moves, time) => Number.isFinite(moves) && Number.isFinite(time) && moves >= 0 && time > 0 ? moves / time : null;
  const hours = (start, end) => (Date.parse(end) - Date.parse(start)) / HOUR;
  function validRecord(row) {
    if (![row.moves, row.grossHours].every(Number.isFinite) || row.moves < 0 || row.grossHours <= 0 || !Array.isArray(row.delays)) return false;
    if (row.startedAt || row.endedAt) {
      const begin = Date.parse(row.startedAt), finish = Date.parse(row.endedAt);
      if (!Number.isFinite(begin) || !Number.isFinite(finish) || finish <= begin || Math.abs((finish - begin) / HOUR - row.grossHours) > 1e-7) return false;
    }
    const ids = new Set(), events = row.delays.slice().sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
    let previousEnd = -Infinity, total = 0;
    for (const event of events) {
      const start = Date.parse(event.start), end = Date.parse(event.end);
      if (!event.id || ids.has(event.id) || !['terminal', 'external'].includes(event.type) || !event.cause || !Number.isFinite(start) || !Number.isFinite(end) || end <= start || start < previousEnd || !Number.isFinite(event.hours) || event.hours <= 0 || Math.abs(hours(event.start, event.end) - event.hours) > 1e-7) return false;
      if (row.startedAt && start < Date.parse(row.startedAt) || row.endedAt && end > Date.parse(row.endedAt)) return false;
      ids.add(event.id); previousEnd = end; total += event.hours;
    }
    return row.grossHours - total > 0;
  }
  function rows(calls, filters = {}) {
    const crane = filters.crane || 'all', shift = filters.shift || 'all';
    return calls.flatMap(call => call.cranes.filter(c => (crane === 'all' || c.id === crane) && (shift === 'all' || c.shift === shift)).map(c => {
      const terminal = sum(c.delays.filter(d => d.type === 'terminal'), d => d.hours), external = sum(c.delays.filter(d => d.type === 'external'), d => d.hours);
      return { ...c, crane: c.id, callId: call.id, code: call.code, vessel: call.name, vesselName: call.name, terminalHours: terminal, externalHours: external, netHours: c.grossHours - terminal - external, valid: validRecord(c) };
    }));
  }
  function aggregate(records) {
    const eventIds = records.flatMap(r => Array.isArray(r.delays) ? r.delays.map(d => d.id) : []);
    const valid = records.length > 0 && records.every(validRecord) && new Set(eventIds).size === eventIds.length;
    const moves = sum(records, r => r.moves), gross = sum(records, r => r.grossHours);
    const terminal = sum(records, r => sum(r.delays.filter(d => d.type === 'terminal'), d => d.hours));
    const external = sum(records, r => sum(r.delays.filter(d => d.type === 'external'), d => d.hours));
    const net = gross - terminal - external;
    return { moves, gross, terminal, external, net, gmph: valid ? ratio(moves, gross) : null, gcr: valid ? ratio(moves, gross - external) : null, ncr: valid ? ratio(moves, net) : null, valid, craneRecords: records.length };
  }
  function vesselMetrics(calls) {
    const a = aggregate(rows(calls)), berthHours = sum(calls, c => hours(c.atb, c.atd)), operatingHours = sum(calls, c => hours(c.commence, c.complete));
    const pre = calls.length ? sum(calls, c => hours(c.atb, c.commence)) / calls.length : null;
    const post = calls.length ? sum(calls, c => hours(c.complete, c.atd)) / calls.length : null;
    const longCraneHours = sum(calls, c => Math.max(0, ...c.cranes.map(g => g.grossHours)));
    return { bp: ratio(a.moves, berthHours), vor: ratio(a.moves, operatingHours), pre, post, intensity: ratio(a.gross, longCraneHours), moves: a.moves, berthHours, operatingHours, longCraneHours, callCount: calls.length };
  }
  function causes(records) {
    const grouped = new Map();
    records.forEach(r => r.delays.forEach(d => {
      const key = d.cause + '|' + d.type;
      if (!grouped.has(key)) grouped.set(key, { cause: d.cause, type: d.type, hours: 0, events: 0 });
      const group = grouped.get(key); group.hours += d.hours; group.events++;
    }));
    const values = [...grouped.values()], total = sum(values, d => d.hours);
    return values.sort((a, b) => b.hours - a.hours).map(d => ({ ...d, percent: total ? d.hours / total * 100 : 0 }));
  }
  function simulate(calls, options = {}) {
    const trucks = Number(options.trucks ?? 6), turnMinutes = Number(options.turnMinutes ?? 30), breakdownReduction = Number(options.breakdownReduction ?? 20);
    const parameters = { trucks, turnMinutes, breakdownReduction };
    const assumptions = [
      'Referencia académica: 4 camiones por grúa y 45 minutos por relevo.',
      'Espera de camiones propuesta = espera registrada × 4 / camiones; sensibilidad acotada a 2–10 camiones.',
      'Demora por cambio de turno propuesta = demora registrada × minutos de relevo / 45.',
      'La reducción de averías se aplica solo a horas registradas como Avería.',
      'Se conservan movimientos, tiempo de trabajo activo y demoras no terminales.',
      'El ahorro se expresa en horas-grúa, no en horas de estadía de buque; no constituye una predicción garantizada.'
    ];
    const original = rows(calls), base = aggregate(original);
    const validParameters = Number.isFinite(trucks) && trucks >= 2 && trucks <= 10 && Number.isFinite(turnMinutes) && turnMinutes >= 0 && turnMinutes <= 90 && Number.isFinite(breakdownReduction) && breakdownReduction >= 0 && breakdownReduction <= 100;
    if (!validParameters || !base.valid) return { base, proposed: { ...base, gmph: null, gcr: null, ncr: null, valid: false }, changes: [], savedCraneHours: null, deltaGmph: null, percentGain: null, parameters, assumptions, valid: false };
    const after = original.map(r => {
      let delayTotal = 0;
      const delays = r.delays.map(d => {
        let value = d.hours;
        if (d.type === 'terminal') {
          if (d.cause === 'Falta de camiones') value *= 4 / trucks;
          else if (d.cause === 'Cambio de turno') value *= turnMinutes / 45;
          else if (d.cause === 'Avería') value *= 1 - breakdownReduction / 100;
        }
        delayTotal += value;
        return { ...d, hours: value };
      });
      return { ...r, grossHours: r.netHours + delayTotal, delays };
    });
    // El escenario altera duraciones, no inventa nuevas marcas temporales de eventos.
    // Se agregan directamente sus duraciones para no tratarlas como eventos históricos.
    const terminal = sum(after, r => sum(r.delays.filter(d => d.type === 'terminal'), d => d.hours));
    const external = sum(after, r => sum(r.delays.filter(d => d.type === 'external'), d => d.hours));
    const gross = base.net + terminal + external;
    const proposed = { moves: base.moves, gross, terminal, external, net: base.net, gmph: ratio(base.moves, gross), gcr: ratio(base.moves, gross - external), ncr: ratio(base.moves, base.net), valid: true, craneRecords: base.craneRecords };
    const beforeCauses = causes(original), afterCauses = causes(after);
    const changes = beforeCauses.map(d => { const next = afterCauses.find(n => n.cause === d.cause && n.type === d.type); return { cause: d.cause, type: d.type, before: d.hours, after: next ? next.hours : 0, saved: d.hours - (next ? next.hours : 0) }; });
    const deltaGmph = proposed.gmph - base.gmph;
    return { base, proposed, changes, savedCraneHours: base.gross - proposed.gross, deltaGmph, percentGain: base.gmph ? deltaGmph / base.gmph * 100 : null, parameters, assumptions, valid: true };
  }
  const api = { rows, aggregate, vesselMetrics, causes, simulate, validRecord, ratio, hours };
  root.PVModel = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
