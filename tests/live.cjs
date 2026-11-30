const assert = require('node:assert/strict');
const D = require('../js/data.js'), M = require('../js/model.js'), L = require('../js/live.js');
const original = JSON.stringify(D.calls), initialMoves = M.aggregate(M.rows(D.calls)).moves;
const session = L.create(D.calls);
assert.notEqual(session.calls, D.calls); assert.notEqual(session.baseline, D.calls); assert.notEqual(session.calls, session.baseline);
assert.equal(L.snapshot(session).label, 'Simulación en vivo');
assert.equal(L.snapshot(session).connectedToTerminal, false);
assert.equal(L.snapshot(session).elapsedLabel, '00:00:00');
let foundOperation = false, foundTerminal = false, foundExternal = false;
for (let tick = 1; tick <= 100; tick++) {
 const before = M.aggregate(M.rows(session.calls)), beforeComplete = new Map(session.calls.map(c => [c.id, c.complete]));
 const shot = L.tick(session), after = M.aggregate(M.rows(session.calls));
 assert.equal(shot.tickCount, tick); assert.equal(shot.elapsedSeconds, tick * 300); assert(shot.events.length <= 10);
 assert(after.valid); assert(after.moves >= before.moves); assert(after.gross > before.gross);
 for (const call of session.calls) {
  assert(Date.parse(call.complete) >= Date.parse(beforeComplete.get(call.id)));
  assert(Date.parse(call.atb) < Date.parse(call.commence));
  assert(Date.parse(call.commence) < Date.parse(call.complete));
  assert(Date.parse(call.complete) < Date.parse(call.atd));
  for (const crane of call.cranes) assert(M.validRecord(crane));
 }
 for (const event of shot.events) {
  if (event.kind === 'operation') { foundOperation = true; assert(event.movesAdded > 0); assert.equal(event.type, null); }
  else { assert.equal(event.movesAdded, 0); if (event.type === 'terminal') foundTerminal = true; else if (event.type === 'external') foundExternal = true; else assert.fail('Tipo de demora desconocido'); }
 }
 assert.equal(JSON.stringify(D.calls), original);
 assert.equal(JSON.stringify(session.baseline), original);
}
assert(foundOperation && foundTerminal && foundExternal);
assert(M.aggregate(M.rows(session.calls)).moves > initialMoves);
assert.equal(L.snapshot(session).elapsedLabel, '08:20:00');
assert(session.events.length <= 1000);
L.reset(session); assert.equal(JSON.stringify(session.calls), original); assert.equal(session.tickCount, 0); assert.equal(session.events.length, 0);
const a = L.create([D.calls[0]]), b = L.create([D.calls[0]]);
for (let n = 0; n < 12; n++) { L.tick(a); L.tick(b); }
assert.equal(JSON.stringify(a.calls), JSON.stringify(b.calls));
assert.equal(JSON.stringify(a.events), JSON.stringify(b.events));
const noCalls = L.create([]); L.tick(noCalls); assert.equal(L.snapshot(noCalls).time, null);
console.log('PASS LIVE: determinismo, datos originales intactos, 5 min por tick, 100 pasos válidos, clasificaciones, ventanas y reinicio.');
