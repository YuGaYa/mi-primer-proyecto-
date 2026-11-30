// Ejecución de la interfaz en DOM simulado; no sustituye revisión visual.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),nodes=new Map(),listeners={},storage={};
function attributes(tag){const a={};for(const m of tag.matchAll(/([\w-]+)="([^"]*)"/g))a[m[1]]=m[2];return a}
function make(id,attrs={}){const n={id,value:attrs.value||'',dataset:{},textContent:'',_html:'',childrenIds:[],classList:{toggle(){}},setAttribute(k,v){this[k]=v},addEventListener(k,f){this[k]=f},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false}};for(const [k,v] of Object.entries(attrs))if(k.startsWith('data-'))n.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;Object.defineProperty(n,'innerHTML',{get(){return this._html},set(html){for(const child of this.childrenIds)nodes.delete(child);this.childrenIds=[];this._html=html;for(const match of html.matchAll(/<[^>]+\bid="[^"]+"[^>]*>/g)){const a=attributes(match[0]);if(a.id!==id){nodes.set(a.id,make(a.id,a));this.childrenIds.push(a.id)}}}});return n}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');for(const m of html.matchAll(/<[^>]+\bid="[^"]+"[^>]*>/g)){const a=attributes(m[0]);nodes.set(a.id,make(a.id,a))}const nav=[...html.matchAll(/<button data-page="([^"]+)"[^>]*>/g)].map(m=>make('nav-'+m[1],{'data-page':m[1]}));const doc={querySelector:s=>nodes.get(s.slice(1))||null,querySelectorAll:s=>s==='[data-page]'?nav:s==='[data-history-host]'?(nodes.has('historyPlot')?[nodes.get('historyPlot')]:[]):[],addEventListener:(k,f)=>listeners[k]=f,createElement:()=>({click(){}})};
const ctx={window:{print(){}},document:doc,localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=v},console,Intl,Date,Blob,URL,setTimeout,clearTimeout};vm.createContext(ctx);for(const file of ['data.js','model.js','scene.js','live.js','action-guidance.js','learn.js','history.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',file),'utf8'),ctx);ctx.PVData=ctx.window.PVData;ctx.PVModel=ctx.window.PVModel;ctx.PVScene=ctx.window.PVScene;ctx.PVLive=ctx.window.PVLive;ctx.PVAction=ctx.window.PVAction;ctx.PVLearn=ctx.window.PVLearn;ctx.PVHistory=ctx.window.PVHistory;let intervalCallback;ctx.setInterval=fn=>{intervalCallback=fn;return 1};ctx.clearInterval=()=>{intervalCallback=null};let sceneCallback;ctx.PVScene.bind=(host,fn)=>sceneCallback=fn;vm.runInContext(fs.readFileSync(path.join(root,'js/app.js'),'utf8'),ctx);const run=s=>vm.runInContext(s,ctx),get=id=>nodes.get(id);
for(const page of ['inicio','escalas','gruas','productividad','demoras','simulador','mejoras','informes']){run(`route('${page}')`);assert(get('content').innerHTML.length>100);assert(!get('content').innerHTML.includes('NaN'));console.log('PASS vista',page)}
run("S.shift='Noche';route('inicio')");assert(!get('content').innerHTML.includes('data-scene-crane="STS-01"'));const chosen=run("calls().find(c=>PVModel.rows([c],{shift:S.shift}).length).cranes.find(c=>c.shift==='Noche').id");sceneCallback(chosen);assert(run("S.call!=='all'"));assert.equal(run('S.crane'),chosen);
run("S.call='all';S.crane='STS-06';S.shift='all';route('escalas')");assert(run("calls().every(c=>c.cranes.some(g=>g.id==='STS-06'))"));assert(get('content').innerHTML.includes('6 grúas asignadas'));
run("S.call='all';S.crane='all';S.shift='all';S.sim={trucks:4,turnMinutes:45,breakdownReduction:0};route('simulador')");assert(run('M.simulate(simCalls(),S.sim).savedCraneHours===0'));const base=run('M.simulate(simCalls(),S.sim).base.gmph');run('S.sim.trucks=6;updateSim()');assert(run('M.simulate(simCalls(),S.sim).proposed.gmph')>base);
get('from').value='2026-01-01';get('to').value='2026-01-08';run('refreshPeriod()');assert.equal(run('S.calls.length'),8);assert(get('filterNotice').textContent.includes('simuladas'));
get('from').value='2026-02-10';get('to').value='2026-01-08';run('refreshPeriod()');assert(get('filterNotice').textContent.includes('anterior'));
run("addAction('Cambio de turno')");assert.equal(run('S.actions.length'),1);listeners.input({target:{dataset:{plan:'0',field:'owner'},value:'Supervisor del piloto'}});assert(JSON.parse(storage['portvision-actions-v1'])[0].owner==='Supervisor del piloto');
run("route('demoras');S.type='external';S.cause='Clima';render()");assert(get('content').innerHTML.includes('No terminal'));assert(!get('content').innerHTML.includes('undefined'));run("showInfo('ncr')");assert(get('infoDialog').open);assert(get('dialogTitle').textContent.includes('Net Crane Rate'));
console.log('PASS filtros, alcance de escena, dotación STS-06, simulador, enero, acciones persistentes y ayuda KPI');

run("route('mejoras')");assert(get('content').innerHTML.includes('ACTUAR · QUÉ HACER AHORA'));assert(get('content').innerHTML.includes('Quién atiende:'));assert(get('content').innerHTML.includes('Qué medir:'));run("route('inicio')");assert(get('content').innerHTML.includes('Elegir buque de la escena'));const original=run('JSON.stringify(S.calls)');run('startLive()');assert(get('liveDock').innerHTML.includes('Simulación en vivo activa'));intervalCallback();assert.equal(run('liveSession.tickCount'),1);assert.notEqual(run('JSON.stringify(S.calls)'),original);assert(get('content').innerHTML.includes('Últimos eventos simulados'));run('pauseLive()');assert.equal(intervalCallback,null);assert(get('liveDock').innerHTML.includes('Simulación en pausa'));run('resetLive()');assert.equal(run('JSON.stringify(S.calls)'),original);assert.equal(run('liveSession'),null);console.log('PASS: simulación en vivo iniciar/actualizar/pausar/restaurar, barcos/grúas e instrucciones de Actuar');

run("S.call='all';S.crane='all';S.shift='all';route('gruas')");
assert(get('content').innerHTML.includes('pv-equipment'));
assert(get('content').innerHTML.includes('>Asignada</span>'));
assert(!get('content').innerHTML.includes('>Operando</span>'));
assert(run("equipmentCards([{id:'STS-01',moves:100,gross:5,rows:[{liveState:'demora',liveCause:'Clima'}]}])").includes('<p>Clima</p>'));
run("route('productividad')");assert(get('content').innerHTML.includes('Gross Moves Per Hour'));assert(get('historyPlot').innerHTML.includes('Actual simulado'));
run("route('informes')");assert.equal((get('content').innerHTML.match(/class="pv-learn-guide-card"/g)||[]).length,10);
run("route('mejoras')");assert(get('content').innerHTML.includes('Mis tareas para mejorar'));assert(get('content').innerHTML.includes('para qué sirve este espacio'));
assert(run("actionResult({baseline:'',observed:'25'})").includes('Falta el GMPH antes'));
assert(run("actionResult({baseline:20,observed:25})").includes('20.0 → 25.0'));
run("route('inicio');startLive()");intervalCallback();intervalCallback();
assert.equal(run('PVHistory.series(historyStore,historyScope()).length'),3);
assert.equal(run('PVHistory.series(historyStore,historyScope())[2].step'),10);
const lastActual=run('PVHistory.series(historyStore,historyScope())[2].actual.gmph');
run('S.sim.trucks=8;updateSim()');
assert.equal(run('PVHistory.series(historyStore,historyScope()).length'),3);
assert.equal(run('PVHistory.series(historyStore,historyScope())[2].actual.gmph'),lastActual);
assert(get('historyPlot').innerHTML.includes('Escenario ajustado'));
run('pauseLive()');
console.log('PASS integración: fichas y causas, guía de 10 KPI, tareas, referencia vacía y evolución separada del escenario');
