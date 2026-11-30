const assert = require('node:assert/strict');
const D = require('../js/data.js'), M = require('../js/model.js');
const close = (a,b) => assert(Math.abs(a-b) < 1e-8, a+' != '+b);
assert.equal(D.calls.length, 15);
assert.equal(JSON.stringify(D.calls), JSON.stringify(D.generate('2026-11-01','2026-11-30')));
assert.equal(D.generate('2026-01-01','2026-01-08').length,8);
assert.equal(D.generate('2026-01-01','2026-01-01').length,1);
assert.deepEqual(D.generate('2026-01-08','2026-01-01'),[]);
assert.deepEqual(D.generate('2026-02-30','2026-03-01'),[]);
const counts = new Set(D.calls.map(c=>c.cranes.length));
assert(counts.size>1 && [...counts].every(n=>n>=2&&n<=6));
const ids = new Set();
for(const call of D.calls){
 assert(Date.parse(call.ata)<Date.parse(call.atb));
 assert(Date.parse(call.atb)<Date.parse(call.commence));
 assert(Date.parse(call.commence)<Date.parse(call.complete));
 assert(Date.parse(call.complete)<Date.parse(call.atd));
 for(const crane of call.cranes){
  assert(M.validRecord(crane));
  close(M.hours(crane.startedAt,crane.endedAt),crane.grossHours);
  for(const e of crane.delays){assert(!ids.has(e.id));ids.add(e.id);}
 }
}
function event(id,type,start,end){return {id,cause:type==='external'?'Clima':'Cambio de turno',type,start:`2026-11-01T${start}:00:00Z`,end:`2026-11-01T${end}:00:00Z`,hours:Number(end)-Number(start)}}
const example={id:'S1',moves:450,grossHours:18,delays:[event('A','external','00','02'),event('B','terminal','02','04')]};
let a=M.aggregate([example]);
close(a.gmph,25);close(a.gcr,28.125);close(a.ncr,32.142857142857146);
assert.equal(M.aggregate([]).gmph,null);
assert.equal(M.aggregate([example,example]).valid,false);
assert.equal(M.validRecord({...example,startedAt:'bad',endedAt:'bad'}),false);
assert.equal(M.aggregate([{...example,grossHours:4}]).ncr,null);
assert.equal(M.aggregate([{...example,delays:[example.delays[0],example.delays[0]]}]).valid,false);
assert.equal(M.aggregate([{...example,delays:[event('A','external','00','03'),event('B','terminal','02','04')]}]).valid,false);
for(const crane of ['all','STS-01','STS-06'])for(const shift of ['all','Día','Noche']){
 const rows=M.rows(D.calls,{crane,shift}), agg=M.aggregate(rows);
 if(!rows.length){assert(!agg.valid);continue;}
 close(agg.gmph,rows.reduce((s,r)=>s+r.moves,0)/rows.reduce((s,r)=>s+r.grossHours,0));
 assert(agg.gmph<=agg.gcr && agg.gcr<=agg.ncr);
 close(M.causes(rows).reduce((s,c)=>s+c.percent,0),100);
}
const base=M.simulate(D.calls,{trucks:4,turnMinutes:45,breakdownReduction:0});
close(base.deltaGmph,0);close(base.savedCraneHours,0);
const good=M.simulate(D.calls,{trucks:6,turnMinutes:15,breakdownReduction:20});
assert(good.proposed.gmph>good.base.gmph);assert(good.savedCraneHours>0);
close(good.proposed.moves,good.base.moves);close(good.proposed.net,good.base.net);close(good.proposed.external,good.base.external);close(good.proposed.ncr,good.base.ncr);
assert(!M.simulate(D.calls,{trucks:0}).valid);
const worse=M.simulate(D.calls,{trucks:2,turnMinutes:90,breakdownReduction:0});assert(worse.savedCraneHours<0);
const v=M.vesselMetrics(D.calls);close(v.bp,v.moves/v.berthHours);close(v.vor,v.moves/v.operatingHours);
console.log('PASS PORTVISION: 15 escalas, semilla, fechas, 2–6 grúas, eventos sin solapes, tres KPI manuales, agregación ponderada y simulador consistente.');
