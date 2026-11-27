'use strict';
const S={lang:'ar',ui:{},attacks:[],sim:null};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L=o=>o&&typeof o==='object'&&!Array.isArray(o)?(o[S.lang]??o.en??''):(o??'');
const T=k=>S.ui[S.lang]?.[k]??k;
const byId=id=>S.attacks.find(a=>a.id===id);
const store={
  get(){try{const p=JSON.parse(localStorage.getItem('cal_progress'));return p&&p.done?p:{done:{},log:[]}}catch{return{done:{},log:[]}}},
  set(p){try{localStorage.setItem('cal_progress',JSON.stringify(p))}catch{}}
};
const list=a=>`<ul class="clean">${(a||[]).map(x=>`<li>${esc(L(x))}</li>`).join('')}</ul>`;
const refs=a=>`<ul class="clean">${(a.references||[]).map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a></li>`).join('')}</ul>`;
const nf=()=>`<h1>${T('notfound')}</h1><a href="#/">${T('dashboard')}</a>`;

function card(a){
  const d=store.get().done[a.id];
  return `<article class="card"><span class="tag">${esc(L(a.category))}</span><h3>${esc(L(a.name))}</h3><p>${esc(L(a.summary))}</p>
  <div class="meta"><span class="badge ${esc(a.difficulty)}">${T(a.difficulty)}</span><span>${d?'✔ '+d.pct+'%':T('todo')}</span></div>
  <a class="btn" href="#/attack/${esc(a.id)}">${T('details')}</a></article>`;
}
function dashboard(){
  const p=store.get(),ids=Object.keys(p.done).filter(id=>byId(id)),n=S.attacks.length;
  const avg=ids.length?Math.round(ids.reduce((s,i)=>s+p.done[i].pct,0)/ids.length):0;
  const pct=n?Math.round(ids.length/n*100):0;
  const feat=S.attacks.filter(a=>a.featured).slice(0,3);
  const log=p.log.slice(-5).reverse().map(e=>{const a=byId(e.id);return a?`<li>${esc(L(a.name))} — ${e.pct}% <small>(${esc(new Date(e.t).toLocaleDateString(S.lang))})</small></li>`:''}).join('');
  return `<h1>${T('dashboard')}</h1>
  <div class="stats"><div class="panel stat"><b>${n}</b><span>${T('attacks')}</span></div><div class="panel stat"><b>${ids.length}</b><span>${T('done')}</span></div><div class="panel stat"><b>${avg}%</b><span>${T('avg')}</span></div></div>
  <div class="panel"><span>${T('progress')}: ${pct}%</span><div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>
  <h2>${T('featured')}</h2><div class="grid">${(feat.length?feat:S.attacks.slice(0,3)).map(card).join('')}</div>
  <h2>${T('recent')}</h2><div class="panel">${log?`<ul class="clean">${log}</ul>`:`<p>${T('none')}</p>`}</div>`;
}
function library(){
  const cats=[...new Set(S.attacks.map(a=>L(a.category)))];
  const opt=(v,l)=>`<option value="${esc(v)}">${esc(l)}</option>`;
  return `<h1>${T('library')}</h1><div class="filters">
  <input type="search" id="q" placeholder="${esc(T('search'))}" aria-label="${esc(T('search'))}">
  <select id="fc" aria-label="${T('category')}">${opt('',T('category')+': '+T('all'))}${cats.map(c=>opt(c,c)).join('')}</select>
  <select id="fd" aria-label="${T('difficulty')}">${opt('',T('difficulty')+': '+T('all'))}${['easy','medium','hard'].map(d=>opt(d,T(d))).join('')}</select>
  <select id="fs" aria-label="${T('status')}">${opt('',T('status')+': '+T('all'))}${opt('done',T('completed'))}${opt('todo',T('todo'))}</select></div>
  <div class="grid" id="res" aria-live="polite"></div>`;
}
function bindLibrary(){
  const run=()=>{
    const q=$('#q').value.trim().toLowerCase(),c=$('#fc').value,d=$('#fd').value,s=$('#fs').value,done=store.get().done;
    const r=S.attacks.filter(a=>(!q||(L(a.name)+' '+L(a.summary)+' '+(a.tags||[]).join(' ')).toLowerCase().includes(q))&&(!c||L(a.category)===c)&&(!d||a.difficulty===d)&&(!s||(s==='done')===!!done[a.id]));
    $('#res').innerHTML=r.length?r.map(card).join(''):`<p>${T('noresults')}</p>`;
  };
  ['#q','#fc','#fd','#fs'].forEach(i=>$(i).addEventListener('input',run));run();
}
function attack(id){
  const a=byId(id);if(!a)return nf();
  const sec=(k,b)=>b?`<h2>${T(k)}</h2>${b}`:'';
  return `<a href="#/library">← ${T('back')}</a><h1>${esc(L(a.name))}</h1>
  <p><span class="tag">${esc(L(a.category))}</span> <span class="badge ${esc(a.difficulty)}">${T(a.difficulty)}</span></p>
  ${sec('definition',`<p>${esc(L(a.definition))}</p>`)}${sec('objectives',list(a.objectives))}
  ${sec('lifecycle',`<ol class="life">${(a.lifecycle||[]).map(s=>`<li><b>${esc(L(s.name))}</b><br>${esc(L(s.desc))}</li>`).join('')}</ol>`)}
  ${sec('iocs',list(a.iocs))}${sec('detection',list(a.detection))}${sec('impact',`<p>${esc(L(a.impact))}</p>`)}${sec('mitigation',list(a.mitigation))}
  ${sec('mitre',list((a.mitre||[]).map(m=>m.id+' — '+m.name)))}${sec('refs',refs(a))}
  <p><a class="btn" href="#/sim/${esc(a.id)}">${T('simulate')}</a></p>`;
}
function sim(id){
  const a=byId(id);if(!a||!a.scenario?.steps?.length)return nf();
  const steps=a.scenario.steps;
  if(!S.sim||S.sim.id!==id)S.sim={id,step:steps[0].id,score:0,max:0,answers:[]};
  const st=steps.find(s=>s.id===S.sim.step);if(!st)return nf();
  return `<a href="#/attack/${esc(id)}">← ${T('back')}</a><h1>${esc(L(a.scenario.title))}</h1>
  <p class="tag">${T('step')} ${S.sim.answers.length+1}</p>
  <div class="panel"><p>${esc(L(st.context))}</p>${st.artifact?`<pre class="art">${esc(L(st.artifact))}</pre>`:''}</div>
  <div id="choices">${st.choices.map((c,i)=>`<button type="button" class="choice" data-i="${i}">${esc(L(c.text))}</button>`).join('')}</div>
  <div id="fb" aria-live="polite"></div>`;
}
function bindSim(id){
  const a=byId(id);if(!a||!$('#choices'))return;
  const st=a.scenario.steps.find(s=>s.id===S.sim.step);
  $('#choices').addEventListener('click',e=>{
    const b=e.target.closest('.choice');if(!b||b.disabled)return;
    const i=+b.dataset.i,c=st.choices[i];
    S.sim.score+=c.points||0;S.sim.max+=Math.max(...st.choices.map(x=>x.points||0));
    S.sim.answers.push({step:st.id,i,ok:!!c.correct});
    document.querySelectorAll('.choice').forEach((x,k)=>{x.disabled=true;if(st.choices[k].correct)x.classList.add('ok');else if(k===i)x.classList.add('bad')});
    const last=!c.next||c.next==='end';
    $('#fb').innerHTML=`<div class="fb ${c.correct?'ok':'bad'}"><b>${c.correct?T('correct'):T('wrong')}</b><p>${esc(L(c.feedback))}</p></div><button class="btn" id="nx" type="button">${last?T('finish'):T('next')}</button>`;
    $('#nx').focus();
    $('#nx').addEventListener('click',()=>{
      if(last){
        const pct=S.sim.max?Math.round(S.sim.score/S.sim.max*100):0,p=store.get();
        p.done[id]={pct,score:S.sim.score,max:S.sim.max,answers:S.sim.answers};
        p.log.push({id,pct,t:Date.now()});p.log=p.log.slice(-30);store.set(p);S.sim=null;location.hash='#/results/'+id;
      }else{S.sim.step=c.next;render()}
    });
  });
}
function results(id){
  const a=byId(id),d=store.get().done[id];if(!a||!d)return nf();
  const rev=d.answers.map(r=>{const st=a.scenario.steps.find(s=>s.id===r.step),c=st?.choices[r.i];if(!c)return'';
    return `<div class="fb ${r.ok?'ok':'bad'}"><p>${esc(L(st.context))}</p><p><b>${T('yours')}:</b> ${esc(L(c.text))} — ${r.ok?T('correct'):T('wrong')}</p><p>${esc(L(c.feedback))}</p></div>`}).join('');
  return `<h1>${esc(L(a.name))}</h1><div class="panel"><div class="big">${d.pct}%</div><p>${T('score')}: ${d.score}/${d.max}</p></div>
  <h2>${T('review')}</h2>${rev}<h2>${T('defense')}</h2>${list(a.scenario.defense)}<h2>${T('reading')}</h2>${refs(a)}
  <p><a class="btn" href="#/sim/${esc(id)}">${T('retry')}</a> <a class="btn ghost" href="#/library">${T('library')}</a></p>`;
}
function render(){
  const [,page,id]=(location.hash||'#/').split('/');
  if(page==='sim'&&S.sim&&S.sim.id!==id)S.sim=null;
  let h;
  switch(page){case'library':h=library();break;case'attack':h=attack(id);break;case'sim':h=sim(id);break;case'results':h=results(id);break;case'':case undefined:h=dashboard();break;default:h=nf()}
  $('#main').innerHTML=h;
  if(page==='library')bindLibrary();
  if(page==='sim')bindSim(id);
  const cur=page==='library'||page==='attack'?'library':(!page?'dashboard':'');
  $('#nav').innerHTML=[['dashboard','#/'],['library','#/library']].map(([k,u])=>`<a href="${u}" ${k===cur?'aria-current="page"':''}>${T(k)}</a>`).join('');
}
function applyLang(){
  document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';
  $('#lang').textContent=T('lang');$('#disc').textContent=T('disc');$('#reset').textContent=T('reset');$('#skip').textContent=T('skip');
  try{localStorage.setItem('cal_lang',S.lang)}catch{}
}
async function load(u){const r=await fetch(u);if(!r.ok)throw new Error(u);return r.json()}
async function boot(){
  try{S.lang=localStorage.getItem('cal_lang')==='en'?'en':'ar'}catch{}
  $('#lang').addEventListener('click',()=>{S.lang=S.lang==='ar'?'en':'ar';applyLang();render()});
  $('#reset').addEventListener('click',()=>{if(confirm(T('confirm'))){try{localStorage.removeItem('cal_progress')}catch{}S.sim=null;render()}});
  addEventListener('hashchange',()=>{render();$('#main').focus()});
  try{
    S.ui=await load('data/ui.json');applyLang();
    const man=await load('attacks/manifest.json');
    const res=await Promise.allSettled(man.attacks.map(f=>load('attacks/'+f)));
    S.attacks=res.filter(r=>r.status==='fulfilled'&&r.value?.id).map(r=>r.value);
    if(!S.attacks.length)throw new Error('empty');
    render();
  }catch(e){
    console.error(e);
    $('#main').innerHTML=`<p class="err">Could not load data — run from a local server or GitHub Pages. / تعذّر تحميل البيانات.</p>`;
  }
}
boot();
