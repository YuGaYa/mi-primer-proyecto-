/* PORTVISION — historial de la demostración y de sus escenarios.
   La línea observada pertenece a datos simulados; un escenario nunca se registra como mejora aplicada. */
(function (root) {
  'use strict';
  const MAX_POINTS = 60, MAX_SCOPES = 8;
  const copy = value => JSON.parse(JSON.stringify(value));
  const finite = value => Number.isFinite(value) && value >= 0;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const format = (value, digits = 1) => Number.isFinite(value) ? value.toLocaleString('es-PA', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : 'N/D';
  function create() { return { scopes: Object.create(null), order: [], maxPoints: MAX_POINTS, maxScopes: MAX_SCOPES }; }
  function keyOf(scope) { return String(scope ?? 'all'); }
  function parameterSnapshot(input) {
    const result = {};
    Object.keys(input || {}).sort().forEach(key => {
      const value = input[key];
      if (typeof value === 'number' && Number.isFinite(value) || typeof value === 'string' || typeof value === 'boolean' || value === null) result[key] = value;
    });
    return result;
  }
  function aggregateSnapshot(input) {
    const source = input || {}, result = {};
    for (const key of ['gmph', 'gcr', 'ncr', 'moves', 'gross', 'terminal', 'external', 'net']) result[key] = Number.isFinite(source[key]) ? source[key] : null;
    result.valid = source.valid !== false && finite(result.gmph);
    if (!result.valid) result.gmph = null;
    return result;
  }
  function capture(store, entry) {
    if (!store || !store.scopes || !Array.isArray(store.order)) throw new TypeError('Historial inválido.');
    if (!entry || !Number.isFinite(entry.step) || entry.step < 0) return null;
    const scope = keyOf(entry.scope), parameters = parameterSnapshot(entry.parameters), signature = JSON.stringify(parameters);
    if (!Object.prototype.hasOwnProperty.call(store.scopes, scope)) store.scopes[scope] = [];
    store.order = store.order.filter(key => key !== scope); store.order.push(scope);
    while (store.order.length > MAX_SCOPES) delete store.scopes[store.order.shift()];
    const points = store.scopes[scope], existing = points.find(point => point.step === entry.step);
    const point = {
      step: entry.step, actual: aggregateSnapshot(entry.actual), projected: aggregateSnapshot(entry.projected),
      parameters, signature, manuallyAdjusted: !!existing && (existing.manuallyAdjusted || existing.signature !== signature), annotation: null
    };
    if (existing) points[points.indexOf(existing)] = point;
    else points.push(point);
    points.sort((a, b) => a.step - b.step);
    if (points.length > MAX_POINTS) points.splice(0, points.length - MAX_POINTS);
    points.forEach((value, index) => {
      value.annotation = value.manuallyAdjusted || index > 0 && points[index - 1].signature !== value.signature ? 'Escenario ajustado' : null;
    });
    return copy(point);
  }
  function series(store, scope) {
    if (!store || !store.scopes) return [];
    const key = keyOf(scope);
    return Object.prototype.hasOwnProperty.call(store.scopes, key) ? copy(store.scopes[key]) : [];
  }
  const css = `<style>
.pv-history{border:1px solid #245679;border-radius:14px;background:linear-gradient(135deg,#0a2440,#081c34);padding:20px;color:#d9edff;min-width:0;margin-top:18px}.pv-history *{box-sizing:border-box}.pvh-head{display:flex;gap:18px;justify-content:space-between;align-items:flex-start}.pvh-head h2{font-size:18px;margin:0 0 5px}.pvh-head p{font-size:13px;color:#9fc1dc;margin:0;line-height:1.5}.pvh-mode{white-space:nowrap;font-size:11px;padding:5px 9px;border-radius:5px;background:#163f50;color:#8eefd0;border:1px solid #27676d}.pvh-legend{display:flex;flex-wrap:wrap;gap:18px;margin:18px 0 6px;font-size:12px;color:#c7dff3}.pvh-legend span{display:inline-flex;align-items:center;gap:7px}.pvh-legend i{display:inline-block;width:24px;border-top:3px solid #2bc5ff}.pvh-legend .projected{border-color:#55e3aa;border-top-style:dashed}.pvh-legend .target{border-color:#f1f5fa;border-top:2px dashed #f1f5fa}.pvh-legend .adjusted{width:9px;height:9px;background:#d6a2ff;border:0;transform:rotate(45deg)}.pvh-chart{display:block;width:100%;height:auto;min-width:0;max-height:320px;margin:7px 0 5px}.pvh-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;background:#102e47;border:1px solid #234b68;border-radius:9px;padding:14px;margin-top:12px}.pvh-summary span{display:block;color:#a9c5dd;font-size:12px}.pvh-summary strong{display:block;color:#eaf8ff;font-size:20px;margin-top:3px}.pvh-summary .up{color:#69e9b4}.pvh-summary .down{color:#ffc079}.pvh-observation{font-size:13px;color:#b5d0e4;line-height:1.6;margin:12px 0 0}.pvh-event-list{padding:10px 0 0;margin:0;list-style:none;font-size:12px;color:#c3a8e7}.pvh-event-list li{margin:4px 0}.pvh-note{font-size:11px;color:#8baec9;line-height:1.5;margin:10px 0 0}.pvh-empty{padding:28px 18px;margin-top:17px;text-align:center;border:1px dashed #345c7b;border-radius:9px;color:#aec9dd}.pvh-empty b{display:block;color:#def1ff;margin-bottom:8px}.pvh-empty p{font-size:14px;margin:0;line-height:1.5}@media(max-width:650px){.pv-history{padding:15px}.pvh-head{display:block}.pvh-mode{display:inline-block;margin-top:9px}.pvh-head h2{font-size:17px}.pvh-legend{gap:10px;font-size:11px}.pvh-summary{gap:9px;padding:11px}.pvh-summary strong{font-size:17px}.pvh-summary span{font-size:11px}.pvh-chart{min-height:170px}.pvh-observation{font-size:12px}}@media print{.pv-history{background:white;color:#123;border-color:#8ca6b9}.pvh-summary{background:#eef5f9}.pvh-summary strong,.pvh-head p,.pvh-observation,.pvh-note{color:#123}}
</style>`;
  function parameterText(parameters) {
    const labels = { trucks: 'camiones/grúa', turnMinutes: 'min de relevo', breakdownReduction: '% de reducción de averías' };
    return Object.entries(parameters).map(([key, value]) => escape(value) + ' ' + escape(labels[key] || key)).join(' · ');
  }
  function render(store, options = {}) {
    const points = series(store, options.scope), goal = finite(options.goal) && options.goal > 0 ? options.goal : 22;
    const header = `<div class="pvh-head"><div><h2>Patrones y evolución de la productividad</h2><p>Distingue lo que cambia en la demostración de lo que solo se estima.</p></div><span class="pvh-mode">Historial simulado</span></div>`;
    if (!points.length) return css + `<section class="pv-history" aria-label="Historial de productividad">${header}<div class="pvh-empty"><b>Aún no hay una evolución que comparar</b><p>Inicia la simulación en vivo para registrar puntos. Un escenario propuesto no equivale a una mejora aplicada.</p></div></section>`;
    const observed = points.filter(p => finite(p.actual.gmph)), estimates = points.filter(p => finite(p.projected.gmph));
    const first = observed[0], last = observed[observed.length - 1], width = 900, height = 270, left = 46, right = 18, top = 34, bottom = 49;
    const start = points[0].step, finish = Math.max(start + 5, points[points.length - 1].step), maximum = Math.max(5, Math.ceil(Math.max(goal, ...observed.map(p => p.actual.gmph), ...estimates.map(p => p.projected.gmph)) * 1.18 / 5) * 5);
    const x = step => left + (step - start) / (finish - start) * (width - left - right), y = value => top + (1 - value / maximum) * (height - top - bottom);
    const pathFor = field => { let continuing = false; return points.map(p => { const value = p[field].gmph; if (!finite(value)) { continuing = false; return ''; } const cmd = continuing ? 'L' : 'M'; continuing = true; return cmd + x(p.step).toFixed(2) + ' ' + y(value).toFixed(2); }).join(' '); };
    const ticks = Array.from({ length: 5 }, (_, i) => start + (finish - start) * i / 4);
    const events = points.filter(p => p.annotation), delta = first && last ? last.actual.gmph - first.actual.gmph : null;
    const percentage = first && first.actual.gmph > 0 && Number.isFinite(delta) ? delta / first.actual.gmph * 100 : null;
    const status = observed.length < 2 ? 'Punto inicial' : Math.abs(delta) < 0.005 ? 'Sin cambio apreciable' : delta > 0 ? 'Subió en la simulación' : 'Bajó en la simulación';
    const firstRise = observed.find((p, i) => i > 0 && p.actual.gmph - observed[i - 1].actual.gmph > 0.005);
    const firstDrop = observed.find((p, i) => i > 0 && observed[i - 1].actual.gmph - p.actual.gmph > 0.005);
    const pattern = observed.length < 2 ? 'Solo hay un punto de referencia. Inicia o continúa la simulación en vivo para observar una evolución; todavía no hay un patrón.' : firstRise ? 'Primer aumento observado en el minuto ' + format(firstRise.step, 0) + ': ' + format(firstRise.actual.gmph) + ' mov/h. Describe una variación de la demostración; no demuestra que una acción real haya causado la mejora.' : firstDrop ? 'Se observa un descenso desde el minuto ' + format(firstDrop.step, 0) + '. Revisa las demoras registradas en ese intervalo; no se atribuye causalidad automáticamente.' : 'La productividad simulada no presenta variaciones apreciables en los puntos registrados. No se inventa una tendencia.';
    const summaryText = first && last ? `${status}: ${format(first.actual.gmph)} a ${format(last.actual.gmph)} movimientos por hora, entre los minutos ${format(first.step, 0)} y ${format(last.step, 0)}.` : 'No hay valores observados válidos para calcular una tendencia.';
    const svg = `<svg class="pvh-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(summaryText)} Línea azul: actual simulado. Línea verde discontinua: escenario estimado. Meta: ${goal} movimientos por hora."><title>Evolución de GMPH: actual simulado y escenario estimado</title><desc>${escape(pattern)}</desc>${Array.from({ length: 5 }, (_, i) => { const value = maximum * i / 4; return `<line x1="${left}" x2="${width - right}" y1="${y(value)}" y2="${y(value)}" stroke="#204564"/><text x="5" y="${y(value) + 4}" fill="#9cbdd8" font-size="12">${format(value, 0)}</text>`; }).join('')}${ticks.map(step => `<text x="${x(step)}" y="${height - 22}" text-anchor="middle" fill="#a9c6de" font-size="12">${format(step, Number.isInteger(step) ? 0 : 1)}</text>`).join('')}<text x="${left}" y="16" fill="#cce2f5" font-size="12">GMPH · mov/h</text><text x="${width - right}" y="${height - 3}" text-anchor="end" fill="#9bbbd5" font-size="12">Minutos simulados transcurridos</text><line x1="${left}" x2="${width - right}" y1="${y(goal)}" y2="${y(goal)}" stroke="#eef6ff" stroke-width="1.5" stroke-dasharray="7 5"/><text x="${width - right}" y="${y(goal) - 7}" text-anchor="end" fill="#dceafa" font-size="11">Meta ${format(goal, 0)}</text><path d="${pathFor('actual')}" fill="none" stroke="#2bc5ff" stroke-width="3" stroke-linejoin="round"/><path d="${pathFor('projected')}" fill="none" stroke="#55e3aa" stroke-width="2.5" stroke-dasharray="7 5" stroke-linejoin="round"/>${points.map(p => `${finite(p.actual.gmph) ? `<circle cx="${x(p.step)}" cy="${y(p.actual.gmph)}" r="3.5" fill="#2bc5ff"><title>Min ${format(p.step, 0)} · Actual simulado: ${format(p.actual.gmph, 2)} mov/h</title></circle>` : ''}${finite(p.projected.gmph) ? `<circle cx="${x(p.step)}" cy="${y(p.projected.gmph)}" r="2.7" fill="#55e3aa"><title>Min ${format(p.step, 0)} · Escenario estimado: ${format(p.projected.gmph, 2)} mov/h</title></circle>` : ''}`).join('')}${events.map(p => { const py = y(finite(p.projected.gmph) ? p.projected.gmph : goal); return `<line x1="${x(p.step)}" x2="${x(p.step)}" y1="${top}" y2="${height - bottom}" stroke="#b78bdf" stroke-opacity=".45" stroke-dasharray="3 4"/><path d="M${x(p.step)} ${py - 6}l6 6-6 6-6-6z" fill="#d6a2ff"><title>Min ${format(p.step, 0)} · Escenario ajustado: ${parameterText(p.parameters)}. No indica una mejora aplicada.</title></path>`; }).join('')}</svg>`;
    return css + `<section class="pv-history" aria-label="Historial de productividad">${header}<div class="pvh-legend"><span><i></i>Actual simulado</span><span><i class="projected"></i>Escenario estimado</span><span><i class="target"></i>Meta ${format(goal, 0)}</span><span><i class="adjusted"></i>Ajuste del escenario</span></div>${svg}<div class="pvh-summary"><div><span>Primer valor observado</span><strong>${first ? format(first.actual.gmph) : 'N/D'} mov/h</strong></div><div><span>Último valor observado</span><strong>${last ? format(last.actual.gmph) : 'N/D'} mov/h</strong></div><div><span>${status}</span><strong class="${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}">${Number.isFinite(delta) ? (delta > 0 ? '+' : '') + format(delta, 2) : 'N/D'} mov/h${Number.isFinite(percentage) ? ' (' + (percentage > 0 ? '+' : '') + format(percentage) + '%)' : ''}</strong></div></div><p class="pvh-observation">${escape(pattern)}</p>${events.length ? `<ul class="pvh-event-list">${events.slice(-3).map(p => `<li>Min ${format(p.step, 0)} · Escenario ajustado: ${parameterText(p.parameters)}.</li>`).join('')}</ul>` : ''}<p class="pvh-note">Los ajustes de parámetros modifican la estimación verde; no registran por sí solos una mejora real o una acción ejecutada. Se conservan hasta 60 puntos por selección y ocho selecciones recientes.</p></section>`;
  }
  const api = { create, capture, series, render };
  root.PVHistory = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
