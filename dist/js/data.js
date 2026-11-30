/* PORTVISION — datos sintéticos reproducibles. No representa una terminal real. */
(function (root) {
  'use strict';
  const HOUR = 3600000, DAY = 86400000, SEED = 2026;
  const vessels = [
    ['Ocean Star', 4, 'Post-Panamax', 9800, 300],
    ['Pacific Horizon', 3, 'Panamax', 5200, 265],
    ['Istmo Express', 2, 'Alimentador', 2400, 185],
    ['Atlantic Crown', 5, 'Neopanamax', 14200, 360],
    ['Mar Caribe', 3, 'Panamax', 6000, 275],
    ['Blue Meridian', 6, 'Gran portacontenedores', 18600, 395],
    ['Canal Voyager', 4, 'Post-Panamax', 10500, 315],
    ['Bahía Serena', 2, 'Alimentador', 2800, 195],
    ['Port Explorer', 5, 'Neopanamax', 13600, 350],
    ['Costa Aurora', 3, 'Panamax', 5600, 270],
    ['Horizon Panamá', 6, 'Gran portacontenedores', 19000, 398],
    ['Coral Wind', 4, 'Post-Panamax', 9600, 305],
    ['Estrella del Sur', 3, 'Panamax', 5800, 270],
    ['Marea Norte', 5, 'Neopanamax', 14800, 365],
    ['Pacific Pearl', 4, 'Post-Panamax', 10000, 310]
  ];
  const causes = [
    ['Falta de camiones', 'terminal'], ['Cambio de turno', 'terminal'],
    ['Avería', 'terminal'], ['Tapas de escotilla', 'terminal'],
    ['Clima', 'external'], ['Solicitud de la línea', 'external']
  ];
  function dateValue(text) {
    if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return NaN;
    const value = Date.parse(text + 'T00:00:00Z');
    return Number.isFinite(value) && new Date(value).toISOString().slice(0, 10) === text ? value : NaN;
  }
  function makeRandom(seed) {
    let value = seed >>> 0;
    return function () { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
  }
  function generate(from, to) {
    const start = dateValue(from), end = dateValue(to);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) return [];
    const days = Math.round((end - start) / DAY) + 1, count = Math.min(15, days);
    return Array.from({ length: count }, function (_, index) {
      const date = start + (count === 1 ? 0 : Math.floor(index * (days - 1) / (count - 1))) * DAY;
      const random = makeRandom((SEED ^ (date / DAY) ^ Math.imul(index + 1, 2654435761)) >>> 0);
      const vessel = vessels[index % vessels.length];
      const dateKey = new Date(date).toISOString().slice(0, 10);
      const id = 'E-' + dateKey.replace(/-/g, '');
      const ata = date + (5 + random() * 2) * HOUR;
      const atb = ata + (0.7 + random() * 1.8) * HOUR;
      const commence = Math.round(atb + (0.5 + random() * 1.4) * HOUR);
      const cranes = Array.from({ length: vessel[1] }, function (_, craneIndex) {
        const craneId = 'STS-' + String(craneIndex + 1).padStart(2, '0');
        const activeRate = 29.5 + random() * 5;
        const activeHours = 11 + random() * 8;
        const moves = Math.round(activeRate * activeHours);
        const netMs = Math.round(moves / activeRate * HOUR);
        const severity = (craneIndex === 2 ? 1.25 : 0.85) * (0.7 + random() * 0.6);
        const durations = [
          (2.8 + random() * 2.8) * severity,
          (1.4 + random() * 1.4) * severity,
          (0.6 + random() * 1.3) * severity,
          (0.4 + random() * 0.7) * severity,
          (0.5 + random() * 0.7),
          (0.25 + random() * 0.65)
        ].map(function (h) { return Math.max(60000, Math.round(h * HOUR)); });
        const workGap = Math.floor(netMs / 7);
        let cursor = commence + workGap;
        const delays = causes.map(function (cause, eventIndex) {
          const begin = cursor, finish = begin + durations[eventIndex];
          cursor = finish + workGap;
          return {
            id: id + '-' + craneId + '-D' + (eventIndex + 1), cause: cause[0], type: cause[1],
            start: new Date(begin).toISOString(), end: new Date(finish).toISOString(),
            hours: durations[eventIndex] / HOUR
          };
        });
        const grossMs = netMs + durations.reduce(function (a, b) { return a + b; }, 0);
        return {
          id: craneId, shift: craneIndex % 2 === 0 ? 'Día' : 'Noche', working: true, status: 'operativa',
          moves: moves, grossHours: grossMs / HOUR,
          startedAt: new Date(commence).toISOString(), endedAt: new Date(commence + grossMs).toISOString(),
          delays: delays
        };
      });
      const complete = Math.max.apply(null, cranes.map(function (c) { return Date.parse(c.endedAt); }));
      const atd = complete + (0.5 + random() * 1.2) * HOUR;
      return {
        id: id, code: 'E' + String(index + 1).padStart(2, '0'), name: vessel[0],
        sizeClass: vessel[2], capacityTEU: vessel[3], lengthMeters: vessel[4],
        ata: new Date(ata).toISOString(), atb: new Date(atb).toISOString(),
        commence: new Date(commence).toISOString(), complete: new Date(complete).toISOString(),
        atd: new Date(atd).toISOString(), trucksPerCrane: 4, cranes: cranes
      };
    });
  }
  const api = { seed: SEED, from: '2026-11-01', to: '2026-11-30', generate: generate };
  api.calls = generate(api.from, api.to);
  root.PVData = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
