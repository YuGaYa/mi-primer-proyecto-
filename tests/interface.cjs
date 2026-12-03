// Ejecución de la interfaz en DOM simulado; no sustituye revisión visual.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),nodes=new Map(),listeners={},handlers={},storage={};
function attributes(tag){const a={};for(const m of tag.matchAll(/([\w-]+)="([^"]*)"/g))a[m[1]]=m[2];for(const key of ['disabled','checked','hidden','data-procedure-start','data-procedure-finish','data-procedure-close','data-procedure-owner','data-procedure-minutes','data-procedure-open'])if(new RegExp('(?:^|\\s)'+key+'(?=\\s|>)').test(tag))a[key]='';return a}
function make(id,attrs={}){const n={id,value:attrs.value||'',dataset:{},textContent:'',_html:'',childrenIds:[],_events:{},disabled:Object.hasOwn(attrs,'disabled'),checked:Object.hasOwn(attrs,'checked'),hidden:Object.hasOwn(attrs,'hidden'),className:attrs.class||'',classList:{toggle(){}},hasAttribute(k){return Object.hasOwn(attrs,k)},setAttribute(k,v){this[k]=v},addEventListener(k,f){this._events[k]=f},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false;this._events.close?.({target:this})}};for(const [k,v] of Object.entries(attrs))if(k.startsWith('data-'))n.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;Object.defineProperty(n,'innerHTML',{get(){return this._html},set(html){for(const child of this.childrenIds)nodes.delete(child);this.childrenIds=[];this._html=html;for(const match of html.matchAll(/<[^>]+\bid="[^"]+"[^>]*>/g)){const a=attributes(match[0]);if(a.id!==id){nodes.set(a.id,make(a.id,a));this.childrenIds.push(a.id)}}}});return n}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');for(const m of html.matchAll(/<[^>]+\bid="[^"]+"[^>]*>/g)){const a=attributes(m[0]);nodes.set(a.id,make(a.id,a))}const nav=[...html.matchAll(/<button data-page="([^"]+)"[^>]*>/g)].map(m=>make('nav-'+m[1],{'data-page':m[1]}));const doc={querySelector:s=>nodes.get(s.slice(1))||null,querySelectorAll:s=>s==='[data-page]'?nav:s==='[data-history-host]'?(nodes.has('historyPlot')?[nodes.get('historyPlot')]:[]):[],addEventListener:(k,f)=>{(handlers[k]??=[]).push(f);listeners[k]=e=>handlers[k].forEach(fn=>fn(e))},createElement:()=>({click(){}})};
const ctx={window:{print(){}},document:doc,localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=v},console,Intl,Date,Blob,URL,setTimeout,clearTimeout};vm.createContext(ctx);for(const file of ['data.js','model.js','scene.js','live.js','action-guidance.js','learn.js','history.js','procedures.js','procedure-ui.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',file),'utf8'),ctx);ctx.PVData=ctx.window.PVData;ctx.PVModel=ctx.window.PVModel;ctx.PVScene=ctx.window.PVScene;ctx.PVLive=ctx.window.PVLive;ctx.PVAction=ctx.window.PVAction;ctx.PVLearn=ctx.window.PVLearn;ctx.PVHistory=ctx.window.PVHistory;ctx.PVProcedures=ctx.window.PVProcedures;ctx.PVProcedureUI=ctx.window.PVProcedureUI;let intervalCallback,timerId=0;const timers=new Map();ctx.setInterval=(fn,ms)=>{const id=++timerId;timers.set(id,fn);if(ms===3000)intervalCallback=fn;return id};ctx.clearInterval=id=>{if(timers.get(id)===intervalCallback)intervalCallback=null;timers.delete(id)};let sceneCallback;ctx.PVScene.bind=(host,fn)=>sceneCallback=fn;vm.runInContext(fs.readFileSync(path.join(root,'js/app.js'),'utf8'),ctx);const run=s=>vm.runInContext(s,ctx),get=id=>nodes.get(id);
for(const page of ['inicio','escalas','gruas','productividad','demoras','simulador','mejoras','informes']){run(`route('${page}')`);assert(get('content').innerHTML.length>100);assert(!get('content').innerHTML.includes('NaN'));console.log('PASS vista',page)}
run("S.shift='Noche';route('inicio')");assert(!get('content').innerHTML.includes('data-scene-crane="STS-01"'));const chosen=run("calls().find(c=>PVModel.rows([c],{shift:S.shift}).length).cranes.find(c=>c.shift==='Noche').id");sceneCallback(chosen);assert(run("S.call!=='all'"));assert.equal(run('S.crane'),chosen);
run("S.call='all';S.crane='STS-06';S.shift='all';route('escalas')");assert(run("calls().every(c=>c.cranes.some(g=>g.id==='STS-06'))"));assert(get('content').innerHTML.includes('6 grúas asignadas'));
run("S.call='all';S.crane='all';S.shift='all';S.sim={trucks:4,turnMinutes:45,breakdownReduction:0};route('simulador')");assert(run('M.simulate(simCalls(),S.sim).savedCraneHours===0'));const base=run('M.simulate(simCalls(),S.sim).base.gmph');run('S.sim.trucks=6;updateSim()');assert(run('M.simulate(simCalls(),S.sim).proposed.gmph')>base);
get('from').value='2026-01-01';get('to').value='2026-01-08';run('refreshPeriod()');assert.equal(run('S.calls.length'),8);assert(get('filterNotice').textContent.includes('simuladas'));
get('from').value='2026-02-10';get('to').value='2026-01-08';run('refreshPeriod()');assert(get('filterNotice').textContent.includes('anterior'));
run("route('demoras');S.type='external';S.cause='Clima';render()");assert(get('content').innerHTML.includes('No terminal'));assert(!get('content').innerHTML.includes('undefined'));run("showInfo('ncr')");assert(get('infoDialog').open);assert(get('dialogTitle').textContent.includes('Net Crane Rate'));
console.log('PASS filtros, alcance de escena, dotación STS-06, simulador, enero, procedimientos y plazos y ayuda KPI');

run("route('mejoras')");assert(get('content').innerHTML.includes('Ver procedimiento y plazo'));assert(!get('content').innerHTML.includes('Mis tareas para mejorar'));run("route('inicio')");assert(get('content').innerHTML.includes('Elegir buque de la escena'));const original=run('JSON.stringify(S.calls)');run('startLive()');assert(get('liveDock').innerHTML.includes('Simulación en vivo activa'));intervalCallback();assert.equal(run('liveSession.tickCount'),1);assert.notEqual(run('JSON.stringify(S.calls)'),original);assert(get('content').innerHTML.includes('Últimos eventos simulados'));run('pauseLive()');assert.equal(intervalCallback,null);assert(get('liveDock').innerHTML.includes('Simulación en pausa'));run('resetLive()');assert.equal(run('JSON.stringify(S.calls)'),original);assert.equal(run('liveSession'),null);console.log('PASS: simulación en vivo iniciar/actualizar/pausar/restaurar, barcos/grúas y procedimientos de solución');

run("S.call='all';S.crane='all';S.shift='all';route('gruas')");
assert(get('content').innerHTML.includes('pv-equipment'));
assert(get('content').innerHTML.includes('>Asignada</span>'));
assert(!get('content').innerHTML.includes('>Operando</span>'));
assert(run("equipmentCards([{id:'STS-01',moves:100,gross:5,rows:[{liveState:'demora',liveCause:'Clima'}]}])").includes('<p>Clima</p>'));
run("route('productividad')");assert(get('content').innerHTML.includes('Gross Moves Per Hour'));assert(get('historyPlot').innerHTML.includes('Actual simulado'));
run("route('informes')");assert.equal((get('content').innerHTML.match(/class="pv-learn-guide-card"/g)||[]).length,10);
run("route('mejoras')");assert(get('content').innerHTML.includes('SOLUCIONES PARA ESTA SELECCIÓN'));assert(!get('content').innerHTML.includes('Tu decisión de mejora'));assert(!get('content').innerHTML.includes('Ciclo de validación'));
run("route('inicio');startLive()");intervalCallback();intervalCallback();
assert.equal(run('PVHistory.series(historyStore,historyScope()).length'),3);
assert.equal(run('PVHistory.series(historyStore,historyScope())[2].step'),10);
const lastActual=run('PVHistory.series(historyStore,historyScope())[2].actual.gmph');
run('S.sim.trucks=8;updateSim()');
assert.equal(run('PVHistory.series(historyStore,historyScope()).length'),3);
assert.equal(run('PVHistory.series(historyStore,historyScope())[2].actual.gmph'),lastActual);
assert(get('historyPlot').innerHTML.includes('Escenario ajustado'));
run('pauseLive()');
console.log('PASS integración: fichas y causas, guía de 10 KPI, soluciones con plazo y evolución separada del escenario');

// Flujo funcional de procedimiento: apertura, plazo, confirmaciones, cierre y persistencia.
get('resetFilters').onclick();run("route('mejoras')");
const unchanged=run('JSON.stringify(S.calls)');
assert.equal((get('content').innerHTML.match(/data-procedure-open=/g)||[]).length,6);
assert(run("procedureUI.open('Falta de camiones')"));assert(get('procedureDialog').open);
assert(get('procedureBody').innerHTML.includes('Ubica la espera'));assert(get('procedureClock').innerHTML.includes('60 min')||get('procedureClock').innerHTML.includes('1 h'));
assert.equal(run('procedureUI.finish()'),false);
assert(run('procedureUI.start()'));assert.equal(get('procedureDeadlineLabel').textContent,'Reprogramar el plazo desde ahora');let plans=run('procedureUI.exportRecords()');assert.equal(plans.length,1);
assert(plans[0].dueAt>plans[0].startedAt);assert.equal(plans[0].dueAt-plans[0].startedAt,60*60000);
assert.equal(JSON.parse(storage['portvision-procedures-v1'])[Object.keys(JSON.parse(storage['portvision-procedures-v1']))[0]].steps.length,4);
for(let i=0;i<4;i++)assert(run(`procedureUI.confirmStep(${i},true)`));
assert.equal(get('procedureProgress').value,4);assert(run('procedureUI.finish()'));
assert(run("procedureUI.exportRecords()[0].reviewedAt!==null"));assert(get('procedureClock').innerHTML.includes('Revisión completada'));
run('procedureUI.close()');assert(!get('procedureDialog').open);
run("procedureUI.open('Falta de camiones')");assert.equal(get('procedureProgress').value,4);
run('procedureUI.confirmStep(0,false)');assert.equal(get('procedureProgress').value,3);assert.equal(run('procedureUI.exportRecords()[0].reviewedAt'),null);
listeners.input({target:{dataset:{procedureOwner:''},value:'Coordinación del piloto'}});assert.equal(run('procedureUI.exportRecords()[0].owner'),'Coordinación del piloto');
run('procedureUI.reschedule(120)');assert.equal(run('procedureUI.exportRecords()[0].deadlineMinutes'),120);
assert.equal(run('JSON.stringify(S.calls)'),unchanged);
run("procedureUI.close();procedureUI.open('Clima')");assert(get('procedureBody').innerHTML.includes('no al fin del clima adverso')||get('procedureBody').innerHTML.includes('Reevalúa y fija la siguiente revisión'));
assert(run('procedureUI.start()'));assert.equal(run("procedureUI.exportRecords().find(p=>p.cause==='Clima').deadlineMinutes"),30);
run('procedureUI.close()');
const click=(attributes)=>{const button=make('event-button',attributes);listeners.click({target:{closest:()=>button}})};
click({'data-procedure-open':'Falta de camiones','data-procedure-crane':'STS-06'});assert(get('procedureBody').innerHTML.includes('STS-06'));
assert.equal(get('procedureProgress').value,0);run('procedureUI.close()');
run("S.call=S.calls[0].id;fillCalls();route('mejoras');procedureUI.open('Falta de camiones');procedureUI.start()");
assert.equal(run("procedureUI.exportRecords().filter(p=>p.cause==='Falta de camiones').length"),2);run('procedureUI.close()');
run("route('simulador')");click({'data-procedure-open':''});assert(get('procedureDialog').open);run('procedureUI.close()');
assert(!get('content').innerHTML.includes('Crear esta acción y asignar un plazo'));
console.log('PASS procedimientos UI: 6 causas, modal, plazo real, pasos, cierre, persistencia, alcance por equipo y KPI intactos');

// Reapertura desde almacenamiento: no aceptar snapshots incompletos.
const intactStorage=storage['portvision-procedures-v1'];const corrupt=JSON.parse(intactStorage);
for(const state of Object.values(corrupt))state.recommendation={cause:state.cause};
storage['portvision-procedures-v1']=JSON.stringify(corrupt);
run("var reloadedProcedureUI=PVProcedureUI.create({model:M,getContext:()=>({rows:records(),key:historyScope(),label:procedureScopeLabel()})})");
assert.equal(run('reloadedProcedureUI.exportRecords().length'),0);
assert(run("reloadedProcedureUI.open('Falta de camiones')"));assert.equal(get('procedureProgress').value,0);
run('reloadedProcedureUI.close();reloadedProcedureUI.dispose()');storage['portvision-procedures-v1']=intactStorage;
console.log('PASS almacenamiento corrupto: se descarta un snapshot incompleto y se abre un procedimiento válido');

// Algunos navegadores bloquean localStorage al abrir un HTML local.
// El procedimiento debe seguir disponible en memoria y comunicar que no se guardó.
const storageDescriptor=Object.getOwnPropertyDescriptor(ctx,'localStorage');let blockedStorageReads=0;
Object.defineProperty(ctx,'localStorage',{configurable:true,get(){blockedStorageReads++;const error=new Error('Storage is unavailable for this origin');error.name='SecurityError';throw error;}});
try{
 assert.doesNotThrow(()=>run("var memoryOnlyProcedureUI=PVProcedureUI.create({model:M,getContext:()=>({rows:records(),key:historyScope(),label:procedureScopeLabel()})})"));
 assert(blockedStorageReads>0);
 assert.equal(run('memoryOnlyProcedureUI.exportRecords().length'),0);
 assert(run("memoryOnlyProcedureUI.open('Falta de camiones')"));assert(get('procedureDialog').open);
 assert(run('memoryOnlyProcedureUI.start()'));
 assert.equal(run('memoryOnlyProcedureUI.exportRecords().length'),1);
 assert.equal(run('memoryOnlyProcedureUI.exportRecords()[0].deadlineMinutes'),60);
 assert(get('procedureNotice').textContent.includes('no se pudo guardar en este navegador'));
 assert(run('memoryOnlyProcedureUI.confirmStep(0,true)'));
 assert(get('procedureNotice').textContent.includes('No se pudo guardar el cambio'));
 run("memoryOnlyProcedureUI.close();memoryOnlyProcedureUI.open('Falta de camiones')");
 assert.equal(get('procedureProgress').value,1);
 assert.equal(run('memoryOnlyProcedureUI.exportRecords()[0].steps[0].done'),true);
 run('memoryOnlyProcedureUI.close();memoryOnlyProcedureUI.dispose()');
}finally{Object.defineProperty(ctx,'localStorage',storageDescriptor);}
console.log('PASS HTML local: SecurityError de localStorage no bloquea apertura, plazo ni avance en memoria y se muestra aviso de no guardado');
