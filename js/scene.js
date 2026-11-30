/* Escena ilustrativa del muelle. Los valores y alertas provienen de la escala seleccionada. */
(function(root){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=v=>Number.isFinite(v)?v.toLocaleString('es-PA',{minimumFractionDigits:1,maximumFractionDigits:1}):'N/D';
  function render(call,options={}){
    if(!call||!Array.isArray(call.cranes)||!call.cranes.length)return '<section class="pv-scene pv-scene-empty"><p>Selecciona una escala para explorar el buque y sus grúas.</p></section>';
    const goal=Number.isFinite(options.goal)&&options.goal>0?options.goal:22;
    const selected=options.selectedCrane||'all';
    const cranes=call.cranes.map(c=>({...c,rate:Number.isFinite(c.moves)&&Number.isFinite(c.grossHours)&&c.grossHours>0?c.moves/c.grossHours:null}));
    const ranked=cranes.filter(c=>Number.isFinite(c.rate)).sort((a,b)=>a.rate-b.rate);
    const worst=ranked[0];
    const focus=selected!=='all'?cranes.find(c=>c.id===selected)||worst:worst;
    const below=focus&&Number.isFinite(focus.rate)&&focus.rate<goal;
    let visible=cranes.slice(0,3);
    if(focus&&!visible.some(c=>c.id===focus.id))visible=[...visible.slice(0,2),focus];
    const anchors=[{x:44.7,y:48,baseY:55},{x:65,y:62,baseY:72},{x:86.5,y:69,baseY:80}];
    const marks=visible.map((c,i)=>{
      const p=anchors[i],isFocus=focus?.id===c.id,alert=isFocus&&below,selectedClass=selected===c.id?' is-selected':'';
      return `<button class="pv-crane-hotspot ${alert?'is-alert':''}${selectedClass}" data-scene-crane="${esc(c.id)}" style="--hotspot-x:${p.x}%;--hotspot-y:${p.baseY}%" aria-label="Consultar ${esc(c.id)}, ${number(c.rate)} movimientos por hora${alert?', por debajo de la meta':''}" aria-pressed="${selected===c.id}"><span class="pv-hotspot-dot"></span><span>${esc(c.id)}</span></button>${isFocus?`<svg class="pv-scene-outline ${alert?'is-alert':''}" viewBox="0 0 1000 357" aria-hidden="true"><g transform="translate(${p.x*10} 0)"><path d="M-30 ${p.baseY*3.57-5} -23 ${p.y*3.57-120} 35 ${p.y*3.57-120} 47 ${p.baseY*3.57+4}M-23 ${p.y*3.57-120} 30 ${p.y*3.57-170} 66 ${p.y*3.57-120}M30 ${p.y*3.57-170} 32 ${p.baseY*3.57}M-70 ${p.y*3.57-120} 76 ${p.y*3.57-120}"/><ellipse cx="8" cy="${p.baseY*3.57+3}" rx="55" ry="9"/></g></svg>`:''}`;
    }).join('');
    const gap=focus&&Number.isFinite(focus.rate)?(focus.rate/goal-1)*100:null;
    const label=focus?`${number(focus.rate)} mov/h · ${below?number(Math.abs(gap))+'% bajo la meta':Number.isFinite(gap)?number(gap)+'% sobre la meta':'sin tasa válida'}`:'Sin tasa válida';
    return `<section class="pv-scene" aria-label="Escena de la escala seleccionada"><div class="pv-scene-image"><img src="assets/scene-port.png" width="2098" height="749" alt="Ilustración de un portacontenedores amarrado junto a grúas de muelle y camiones internos, generada con IA"><div class="pv-scene-shade"></div><div class="pv-scene-scale"><svg viewBox="0 0 26 24" aria-hidden="true"><path d="M3 14h21l-5 7H8zM9 5h9v9H9zM13 1v5M4 23q4-3 8 0t8 0" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Escala: <b>${esc(call.id)} · ${esc(call.name)}</b></span></div>${marks}${focus?`<div class="pv-scene-callout ${below?'is-alert':'is-good'}"><span class="pv-scene-callout-icon" aria-hidden="true">${below?'!':'✓'}</span><div><strong>${esc(focus.id)}</strong><span>${label}</span><small>${selected==='all'?'Menor GMPH de esta escala':'Grúa seleccionada'}</small></div></div>`:''}<span class="pv-scene-art-note">Representación ilustrativa · Datos simulados</span></div><div class="pv-scene-cranes"><span>${cranes.length} grúas asignadas</span><div>${cranes.map(c=>`<button data-scene-crane="${esc(c.id)}" class="${selected===c.id?'is-selected ':''}${Number.isFinite(c.rate)&&c.rate<goal?'is-below':''}" aria-pressed="${selected===c.id}" title="${esc(c.id)}: ${number(c.rate)} mov/h">${esc(c.id)}</button>`).join('')}<button data-scene-crane="all" class="${selected==='all'?'is-selected':''}" aria-pressed="${selected==='all'}">Todas</button></div></div></section>`;
  }
  function bind(container,onSelect){if(!container||typeof onSelect!=='function')return;container.querySelectorAll('[data-scene-crane]').forEach(button=>button.addEventListener('click',()=>onSelect(button.dataset.sceneCrane)));}
  root.PVScene={render,bind};
  if(typeof module!=='undefined')module.exports=root.PVScene;
})(typeof window==='undefined'?globalThis:window);
