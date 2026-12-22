'use strict';
const G=JSON.parse(document.getElementById('data').textContent);
const KEY='terraria-yoyo-progress-v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const E=G.E,byId=Object.fromEntries(E.map(e=>[e.id,e]));
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const CLS=['y','m','r','g','s'];

/* ---------- Bilder & Schrift als CSS-Variablen ---------- */
for(const [k,v] of [['font','font'],['s0','s0'],['s1','s1'],['s2','s2'],['moon','moon']])document.documentElement.style.setProperty('--'+k,`url(${G.IMG[v]})`);
function T(txt,tag='span'){ // Text in der Original-Schrift
  const F=G.F,ls=F.ls,out=[];
  for(const w of String(txt).replace(/–/g,'-').split(/\s+/)){
    let s='';
    for(const c of w){const g=F.g[c];if(!g)continue;const [x,y,gw,gh,px,py,kl,kw,kr]=g,u=n=>(n/ls).toFixed(3)+'em';
      s+=`<i style="width:${u(gw)};height:${u(gh)};margin:${u(py)} ${u(kw+kr-px-gw)} 0 ${u(px+(s?kl:Math.max(0,kl)))};-webkit-mask-size:${u(F.w)} ${u(F.h)};mask-size:${u(F.w)} ${u(F.h)};-webkit-mask-position:${u(-x)} ${u(-y)};mask-position:${u(-x)} ${u(-y)}"></i>`;}
    out.push(`<span>${s}</span>`);
  }
  return `<${tag} class="tf" role="img" aria-label="${esc(txt)}">${out.join('')}</${tag}>`;
}

/* ---------- Spielstand ---------- */
const fresh=name=>({id:uid(),name,mode:'Classic',evil:'R',phase:0,build:'balanced',done:{},ingredients:{},cls:'y',ing:{},have:{},cnt:{},tries:{},notes:{},pin:{},v:{}});
function fix(p){ // ergänzt fehlende Felder und übernimmt alte Zutaten-Häkchen
  const d=fresh(p.name||'?');for(const k in d)if(p[k]===undefined||p[k]===null||(typeof d[k]==='object'&&(typeof p[k]!=='object'||Array.isArray(p[k]))))p[k]=d[k];
  p.phase=Math.min(9,Math.max(0,+p.phase||0));
  if(!['Classic','Expert','Master'].includes(p.mode))p.mode='Classic';
  if(!['R','C','B'].includes(p.evil))p.evil='R';
  if(!['balanced','dps','survival'].includes(p.build))p.build='balanced';
  if(!p.mig){for(const [id,o] of Object.entries(p.ingredients||{}))for(const [ix,on] of Object.entries(o||{})){const it=G.OI[id]?.[ix];if(on&&it)(p.ing[id]??={})[it]=true;}p.mig=1;}
  for(const [id,max] of Object.entries(CNT))if(p.done[id]&&!p.cnt[id])p.cnt[id]=max;
  return p;
}
const CNT={life:15,fruit:20,mana:9,cobweb:30};
const RATE={cascade:.25,amarok:.33,hel:.25,yelets:.5};
const validB=b=>b&&typeof b.id==='string'&&typeof b.name==='string'&&CLS.includes(b.base)&&Array.isArray(b.slots)&&b.slots.length===10&&b.slots.every(s=>Array.isArray(s)&&s.length===4&&s.every(a=>Array.isArray(a)&&a.every(x=>typeof x==='string')));
let state,lang,p,storageOk=true;
try{state=JSON.parse(localStorage.getItem(KEY));if(!Array.isArray(state?.profiles)||!state.profiles.length)throw 0;}
catch{const n=fresh('Meine Welt');state={current:n.id,profiles:[n],lang:'de'};}
function boot(){state.builds=(state.builds||[]).filter(validB);state.profiles.forEach(fix);lang=state.lang==='en'?'en':'de';p=state.profiles.find(x=>x.id===state.current)||state.profiles[0];state.current=p.id;if(!CLS.includes(p.cls)&&!state.builds.some(b=>b.id===p.cls))p.cls='y';}
boot();
function save(){state.lang=lang;try{localStorage.setItem(KEY,JSON.stringify(state));storageOk=true;}catch{if(storageOk)say(t('Speichern nicht möglich. Sichere deinen Stand über „Welt“ als Datei.','Could not save. Export your progress via "World".'),{c:'bad'});storageOk=false;}}
const li=()=>lang==='de'?0:1,t=(d,e)=>lang==='de'?d:e;

/* ---------- Daten-Helfer ---------- */
const custom=()=>state.builds.find(b=>b.id===p.cls);
const base=()=>custom()?.base||(CLS.includes(p.cls)?p.cls:'y');
const slotsFor=ph=>custom()?custom().slots[ph]:G.B[base()][ph];
const inWorld=e=>!(e.x&&p.mode==='Classic')&&!(e.ev&&p.evil!=='B'&&e.ev!==p.evil);
function vi(e){ // gewählte Variante
  if(e.ve)return p.v[e.id]??(p.evil==='C'?0:1);
  return Math.min(p.v[e.id]||0,Math.max(0,e.it.length-1));
}
function items(e){const a=(e.it[vi(e)]||[]).slice();const h=e.hd?.[base()];if(h&&a.length)a[0]=h;return a;}
const iname=i=>G.I[i]?.n[li()]||'?';
function name(e){const a=items(e);if((e.ve&&p.evil!=='B')||(e.hd&&a.length===1))return iname(a[0]);return e.n[li()];}
const isrc=i=>G.I[i]?.s||'';
function icon(e){if(e.npc)return G.IMG[e.npc[0]==='h'?e.npc:'n'+e.npc];return isrc(items(e)[0]);}
const RAR={'-1':'#a0a0a0',0:'#fff',1:'#a5a8ff',2:'#a8ffa8',3:'#ffcf9c',4:'#ff9c9c',5:'#ffa8ff',6:'#d9b0ff',7:'#b4ff2b',8:'#ffff3c',9:'#3fd4ff',10:'#ff6f9a',11:'#cf7bff','-12':'#ffd84a','-13':'#ffa03c','-11':'#ffbf4a'};
const col=e=>e.c==='boss'||e.c==='event'?'var(--boss)':icol(items(e)[0]);
const icol=i=>i&&G.I[i]?RAR[G.I[i].r]||'#fff':'#fff';
const DER={mech:()=>['destroyer','twins','prime'].some(k=>p.done[k]),allmech:()=>['destroyer','twins','prime'].every(k=>p.done[k])};
const done=id=>DER[id]?DER[id]():!!p.done[id];
const own={};for(const e of E){for(const v of e.it)for(const i of v)own[i]??=e.id;for(const i of Object.values(e.hd||{}))own[i]??=e.id;}
for(const i of [1503])own[i]='spectrearm';
const single=i=>{const e=byId[own[i]];return e&&e.it.every(v=>v.length===1)?e:null;}; // Item entspricht genau einem Eintrag
let memo={};
function inBuild(){ // Einträge des gewählten Builds samt Voraussetzungen
  const k=p.cls+p.mode+p.evil+JSON.stringify(custom()?.slots||0);if(memo.k===k)return memo.s;
  const s=new Set(),add=id=>{if(s.has(id)||!byId[id])return;s.add(id);byId[id].d.forEach(add);};
  const b=base(),c=custom();
  for(const e of E)if(c?e.b==='*':(e.b==='*'||e.b.includes(b)))add(e.id);
  if(c)c.slots.flat(2).forEach(add);
  memo={k,s};return s;
}
const picked=()=>{const c=custom();return c?new Set(c.slots.flat(2)):null;};
function prio(e){return picked()?.has(e.id)?'core':e.r;}
const route=()=>{const s=inBuild();return E.filter(e=>s.has(e.id)&&inWorld(e));};
const coreOf=l=>l.filter(e=>prio(e)==='core'&&!['buff','opt','arena'].includes(e.c));
function stat(l){let n=0,k=0;const c=coreOf(l),seen=new Set();for(const e of c){const g=G.ALT.find(a=>a.includes(e.id));if(g){if(seen.has(g))continue;seen.add(g);k++;if(g.some(done))n++;}else{k++;if(done(e.id))n++;}}return{n,k,f:k?n/k:0};}
const altDone=e=>{const g=G.ALT.find(a=>a.includes(e.id));return g?.find(x=>x!==e.id&&done(x));};
const evilLoc=l=>l==='evil'?(p.evil==='C'?['corruption']:p.evil==='R'?['crimson']:['corruption','crimson']):l==='uevil'?(p.evil==='C'?['ucorruption']:p.evil==='R'?['ucrimson']:['ucorruption','ucrimson']):[l];
const wrongEvil=l=>(p.evil==='C'&&/crimson$/.test(l))||(p.evil==='R'&&/corruption$/.test(l));
function locs(e){let l=e.l.flatMap(evilLoc);const f=l.filter(x=>!wrongEvil(x));return [...new Set(f.length?f:l)];}
const lname=l=>G.L[l]?.[li()+1]||'';
/* Rezept-Variante: passend zum Weltbiom, sonst selbst gewählt */
function evilItem(i,n=0){const m=G.M[i];if(m)return wrongEvil(m[0]);const r=G.R[i];return n<6&&!!r?.length&&r.every(y=>y[2].some(b=>evilItem(b[0],n+1)));}
function recs(i){const r=G.R[i]||[],f=r.filter(x=>!x[2].some(a=>evilItem(a[0])));return f.length?f:r;}
const rix=i=>Math.min(p.v['r'+i]||0,Math.max(0,recs(i).length-1));
const rec=i=>recs(i)[rix(i)];
const ingOk=(id,i)=>!!p.ing[id]?.[i];
function has(id,i){const e=single(i);return e&&e.id!==id?done(e.id)||ingOk(id,i):ingOk(id,i);}
function drops(i){const d=G.D[i];if(!d)return[];if(p.mode==='Classic')return d.filter(x=>x[4]!==2);const s=d.filter(x=>x[4]!==1);return s.length?s:d.map(x=>[...x,1]);}
const nname=n=>G.N[n]?.[li()]||'?';
const pct=x=>x.toLocaleString(lang==='de'?'de-DE':'en-US',{maximumFractionDigits:2})+' %';
function price(c){const v=[[1e6,'c4',t('Platin','platinum')],[1e4,'c3','Gold'],[100,'c2',t('Silber','silver')],[1,'c1',t('Kupfer','copper')]];let s='';for(const [d,k,n] of v){const q=Math.floor(c/d);c%=d;if(q)s+=`<span>${q}<img src="${G.IMG[k]}" alt="${n}"></span>`;}return `<span class="coins">${s}</span>`;}
/* kurze Herkunft für Listenzeilen */
function way(e){
  const i=items(e)[0];
  if(CNT[e.id]&&!done(e.id))return `${p.cnt[e.id]||0} / ${CNT[e.id]}`;
  if(i&&G.S[i])return t('Kaufen: ','Buy: ')+nname(G.S[i][0]);
  if(i&&rec(i)&&!CNT[e.id])return t('Herstellen: ','Craft: ')+(G.ST[rec(i)[1]]?.[li()+1]||'');
  return e.h[li()][0];
}
const short=(s,n=95)=>{s=s||'';return s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+' …':s;};

/* ---------- Ansicht ---------- */
const ui={view:'route',sel:null,q:'',f:'all',all:false,scope:'phase',edit:false};
const VIEWS=()=>[['route',t('Route','Route')],['gear',t('Ausrüstung','Loadout')],['places',t('Fundorte','Locations')],['mats',t('Materialien','Materials')],['coll',t('Sammlung','Collection')],['recipes',t('Rezepte','Recipes')]];
const bossOf=['king','eoc','skeletron','wof','queenslime','destroyer','plantera','golem','cultist','moonlord'];
function bmeta(id){const c=state.builds.find(b=>b.id===id);const m=G.BM[c?c.base:id];if(!c)return{n:m[li()+1],s:m[li()+3],i:m[0]};
  const w=[9,8,7,6,5,4,3,2,1,0].map(x=>c.slots[x][0][0]).find(Boolean);return{n:c.name,s:t('Eigener Build','Custom build')+' · '+m[li()+1],i:w?items(byId[w])[0]:m[0]};}
const slot=(src,o={})=>`<span class="slot ${o.c||''}">${src?`<img src="${src}" alt="">`:''}${o.q>1?`<b class="q">${o.q}</b>`:''}</span>`;
const chk=(on,act,label,o={})=>`<button class="chk" role="checkbox" aria-checked="${!!on}" data-a="${act}" data-k="${act}${o.k||''}" aria-label="${esc(label)}" ${o.off?'disabled':''}><span aria-hidden="true">✓</span></button>`;
const chkE=(e,k='')=>chk(done(e.id),'done:'+e.id,name(e)+' '+t('erledigt','done'),{off:!!DER[e.id],k});

function top_(){
  const s=stat(route()),b=bmeta(p.cls),h=s.f*20;
  $('#top').innerHTML=`<h1>${T('Terraria Tracker')}</h1>
  <div class="life" title="${t('Gesamtfortschritt des Builds','Overall build progress')}"><div><b>${s.n} / ${s.k}</b><span class="two"><small>${t('Pflichtziele','Core goals')}</small></span></div>
  <div class="hearts" role="img" aria-label="${Math.round(s.f*100)} %">${Array.from({length:20},(_,i)=>`<img src="${G.IMG[s.f===1?'heart2':'heart']}" alt="" class="${i<Math.floor(h+1e-9)?'':'off'}">`).join('')}</div></div>
  <div class="topbtns">
  <button class="btn gold" data-a="builds" data-k="builds"><img src="${isrc(b.i)}" alt=""><span class="two"><small>Build</small>${esc(b.n)}</span></button>
  <button class="btn" data-a="world" data-k="world"><img src="${G.IMG.n17}" alt=""><span class="two"><small>${{Classic:t('Klassisch','Classic'),Expert:t('Experte','Expert'),Master:t('Meister','Master')}[p.mode]} · ${{R:t('Purpur','Crimson'),C:t('Verderben','Corruption'),B:t('Beide','Both')}[p.evil]}</small>${esc(p.name)}</span></button>
  <button class="btn" data-a="lang" data-k="lang" aria-label="${t('Switch to English','Auf Deutsch umstellen')}">${t('EN','DE')}</button></div>`;
}
function phases_(){
  const r=route();
  $('#phases').setAttribute('aria-label',t('Phasen','Phases'));
  $('#phases').innerHTML='<ol>'+G.P.map((x,i)=>{const s=stat(r.filter(e=>e.p===i)),b=byId[i===2?'skeletron':i===3?'wof':i===4?'queenslime':bossOf[i]];
    const pic=[icon(byId.king),icon(byId.eoc),icon(byId.skeletron),icon(byId.wof),icon(byId.queenslime),icon(byId.destroyer),icon(byId.plantera),icon(byId.golem),icon(byId.cultist),icon(byId.moonlord)][i];
    return `<li><button class="ph ${s.k&&s.n===s.k?'full':''}" data-a="phase:${i}" data-k="phase:${i}" ${p.phase===i?'aria-current="step"':''}><span class="no">${(i+1)%10}</span><img src="${pic}" alt=""><span>${x[li()]}</span><span class="bar ${s.n===s.k?'done':''}" role="img" aria-label="${s.n} / ${s.k}"><i style="width:${s.f*100}%"></i></span></button></li>`;}).join('')+'</ol>';
}
const tabs=()=>`<div class="tabs" role="tablist">${VIEWS().map(([k,n])=>`<button class="btn" role="tab" aria-selected="${ui.view===k}" data-a="view:${k}" data-k="view:${k}">${n}</button>`).join('')}</div>`;
function next(){ // nächster offener Pflichtschritt; fehlt eine Voraussetzung, kommt sie zuerst
  const s=inBuild(),miss=e=>e.d.map(d=>byId[d]).filter(d=>inWorld(d)&&s.has(d.id)&&!done(d.id)&&!altDone(d));
  const o=coreOf(route()).filter(e=>!done(e.id)&&!altDone(e)).sort((a,b)=>(a.p-b.p)||((a.c==='boss')-(b.c==='boss')));
  const near=o.filter(e=>e.p<=p.phase);let e=near.find(x=>!miss(x).length)||near[0]||o.find(x=>!miss(x).length)||o[0];
  for(let i=0;e&&i<20;i++){const m=DER[e.id]&&!e.d.length?['destroyer','twins','prime'].map(x=>byId[x]).filter(x=>!done(x.id)):miss(e);if(!m.length)break;e=m[0];}
  return e;
}
function row(e){
  const l=locs(e),d=done(e.id),pr=prio(e),ad=!d&&altDone(e);
  const tag=ad?t('durch Alternative erledigt','covered by alternative'):pr==='alt'?t('Alternative','Alternative'):pr==='opt'?'Optional':pr==='col'?t('Sammlung','Collection'):'';
  return `<li class="row ${d?'done':''} ${ui.sel===e.id?'sel':''}">${slot(icon(e),{c:d?'ok':''})}<button class="open" data-a="open:${e.id}" data-k="open:${e.id}"><span class="nm" style="color:${col(e)}">${esc(name(e))}${tag?`<span class="tag">${tag}</span>`:''}${p.pin[e.id]?`<span class="tag">★</span>`:''}${ui.q&&e.p!==p.phase?`<span class="tag">${G.P[e.p][li()]}</span>`:''}</span><span class="sub">${l.length?esc(l.map(lname).join(', '))+' · ':''}${esc(short(way(e)))}</span></button>${chkE(e)}</li>`;
}
const GROUPS=()=>[[['boss','event'],t('Bosse & Ereignisse','Bosses & events')],[['weapon','minion','ammo'],t('Waffen','Weapons')],[['armor'],t('Rüstung','Armor')],[['acc','mob'],t('Zubehör & Bewegung','Accessories & movement')],[['station','mat','tool','npc','mile','perm'],t('Material, Stationen & Freischaltungen','Materials, stations & unlocks')],[['buff','arena','opt'],t('Tränke, Arena & Feinschliff','Potions, arena & fine-tuning')]];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
const hay={};for(const e of E)hay[e.id]=norm([...e.n,...e.h[0],...e.h[1],...e.it.flat().concat(Object.values(e.hd||{})).flatMap(i=>G.I[i]?.n||[]),...e.l.flatMap(l=>G.L[l]?[G.L[l][1],G.L[l][2]]:[])].join(' '));
function route_(){
  const P=G.P[p.phase],q=norm(ui.q.trim()),r=ui.all?E.filter(inWorld):route();
  let l=q?(ui.all?E.filter(inWorld):route()).filter(e=>hay[e.id].includes(q)):ui.f==='pin'?r.filter(e=>p.pin[e.id]):r.filter(e=>e.p===p.phase);
  if(ui.f==='open')l=l.filter(e=>!done(e.id)&&!altDone(e));if(ui.f==='done')l=l.filter(e=>done(e.id));
  const s=stat(route().filter(e=>e.p===p.phase)),n=next();
  const mats=q.length>1?Object.keys(G.I).filter(i=>!single(i)&&G.I[i].n.some(x=>norm(x).includes(q))).slice(0,12):[];
  let h=`<section class="panel head"><h2>${T(P[li()])}</h2><p>${P[li()+2]}</p><div class="bar ${s.n===s.k?'done':''}" role="img" aria-label="${s.n} / ${s.k}" style="height:12px"><i style="width:${s.f*100}%"></i></div>`;
  if(n)h+=`<div class="next">${slot(icon(n),{c:'big'})}<div><small>${t('Als Nächstes','Up next')}${n.p!==p.phase?' · '+G.P[n.p][li()]:''}</small><span class="nm" style="color:${col(n)}">${esc(name(n))}</span><p>${esc(short(n.h[li()][0]||'',140))}</p></div><button class="btn gold" data-a="open:${n.id}" data-k="next">${t('Wo & wie','Where & how')}</button></div>`;
  else h+=`<div class="next">${slot(isrc(bmeta(p.cls).i),{c:'big ok'})}<div><span class="nm">${t('Build vollendet. Alle Pflichtziele sind erledigt.','Build complete. Every core goal is done.')}</span></div></div>`;
  h+=`<div class="tools"><input type="search" id="q" data-k="q" value="${esc(ui.q)}" placeholder="${t('Gegenstand, Boss oder Ort suchen','Search item, boss or place')}" aria-label="${t('Suche','Search')}">${[['all',t('Alle','All')],['open',t('Offen','Open')],['done',t('Erledigt','Done')],['pin','★ '+t('Gemerkt','Pinned')]].map(([k,x])=>`<button class="btn small" aria-pressed="${ui.f===k}" data-a="f:${k}" data-k="f:${k}">${x}</button>`).join('')}<button class="btn small" aria-pressed="${ui.all}" data-a="allb" data-k="allb">${t('Auch andere Builds','Include other builds')}</button></div></section>`;
  let any=false;
  for(const [c,n2] of GROUPS()){const g=l.filter(e=>c.includes(e.c)).sort((a,b)=>a.p-b.p||'core alt opt col'.indexOf(prio(a))-'core alt opt col'.indexOf(prio(b)));if(!g.length)continue;any=true;
    h+=`<section class="panel grp"><h3><span>${n2}</span><small>${g.filter(e=>done(e.id)).length} / ${g.length}</small></h3><ul class="rows">${g.map(row).join('')}</ul></section>`;}
  if(mats.length){any=true;h+=`<section class="panel grp"><h3>${t('Materialien und Bauteile','Materials and parts')}</h3><ul class="rows">${mats.map(i=>`<li class="row">${slot(isrc(i))}<button class="open" data-a="open:#${i}" data-k="open:#${i}"><span class="nm" style="color:${icol(i)}">${esc(iname(i))}</span><span class="sub">${esc(srcText(i))}</span></button><span></span></li>`).join('')}</ul></section>`;}
  if(!any)h+=`<p class="panel empty">${q?t('Nichts gefunden. „Auch andere Builds“ durchsucht den ganzen Katalog.','Nothing found. "Include other builds" searches the whole catalog.'):ui.f==='pin'?t('Noch nichts gemerkt. Öffne einen Gegenstand und tippe auf „Merken“.','Nothing pinned yet. Open an item and choose "Pin".'):t('Hier ist nichts offen.','Nothing here.')}</p>`;
  return h;
}
/* ---------- Ausrüstung ---------- */
const nslots=()=>p.mode==='Master'?(done('demon')?7:6):p.mode==='Expert'?(done('demon')?6:5):5;
const EX=[['wings','frozenw','fishw','solw','starboard'],['boots','spectre','lightning','frostspark','terraspark'],['moonstone','celstone','celshell'],['warrior','rangeremb','sorcemb','summemb'].slice(0,0),['string','strung','bag','magicbag'],['power','bers','mechanical','fire','feral'],['cloud'],['bers']];
function loadout(ph){
  const s=slotsFor(ph).map(a=>a.filter(x=>byId[x]&&inWorld(byId[x])));
  if(custom())return s;
  let [w,a,c,b]=s.map(x=>x.slice());
  const D=G.DEF;
  if(p.build==='survival')c.sort((x,y)=>D.includes(y)-D.includes(x));if(p.build==='dps')c.sort((x,y)=>D.includes(x)-D.includes(y));
  const best=a.find(x=>done(x))||(p.build==='survival'?a.find(x=>D.includes(x)):0)||a[0];a=best?[best]:[];
  const out=[];for(const x of c){const g=EX.find(z=>z.includes(x)&&z.some(y=>out.includes(y)));if(!g)out.push(x);}
  return [w.slice(0,4),a,out.slice(0,nslots()),b];
}
function gear_(){
  const s=loadout(p.phase),c=custom(),ed=c&&ui.edit,b=bmeta(p.cls);
  const L=[t('Waffen & Munition','Weapons & ammo'),t('Rüstung','Armor'),t('Zubehör','Accessories')+` (${s[2].length}/${nslots()})`,t('Tränke & Hilfen','Potions & aids')],MAX=[4,1,nslots(),8];
  const all=s.flat(),n=all.filter(done).length;
  const def=s[1].flatMap(x=>items(byId[x])).reduce((a,i)=>a+(G.I[i].f||0),0);
  let h=`<section class="panel head"><h2>${T(b.n)}</h2><p>${esc(b.s)}</p><div class="stats"><span>${G.P[p.phase][li()]}</span><span><b>${n} / ${all.length}</b> ${t('ausgerüstet','equipped')}</span>${def?`<span><b>${def}</b> ${t('Verteidigung durch Rüstung','defense from armor')}</span>`:''}</div><div class="tools">`;
  if(!c)h+=[['balanced',t('Ausgewogen','Balanced')],['dps',t('Schaden','Damage')],['survival',t('Überleben','Survival')]].map(([k,x])=>`<button class="btn small" aria-pressed="${p.build===k}" data-a="style:${k}" data-k="style:${k}">${x}</button>`).join('')+`<button class="btn small gold" data-a="fork:${p.cls}" data-k="fork">${t('Als eigenen Build anpassen','Customize as my build')}</button>`;
  else h+=`<button class="btn small ${ed?'':'gold'}" aria-pressed="${ed}" data-a="edit" data-k="edit">${ed?t('Fertig','Done'):t('Bearbeiten','Edit')}</button>${ed&&p.phase?`<button class="btn small" data-a="copyprev" data-k="copyprev">${t('Von vorheriger Phase übernehmen','Copy previous phase')}</button>`:''}${ed?`<button class="btn small" data-a="rename:${c.id}" data-k="rename">${t('Umbenennen','Rename')}</button>`:''}`;
  h+=`</div></section><div class="load">`;
  s.forEach((a,k)=>{h+=`<section class="panel grp"><h3>${L[k]}</h3><div class="lcol">${a.map((x,j)=>{const e=byId[x],d=done(x);return `<div class="lrow">${slot(icon(e),{c:d?'ok':''})}<button class="open" data-a="${ed?`pick:${k}:${j}`:'open:'+x}" data-k="g${k}${j}"><span class="nm" style="color:${col(e)}">${esc(name(e))}</span><span class="sub">${ed?t('Tippen zum Tauschen','Select to swap'):esc(locs(e).map(lname).join(', ')||short(way(e),60))}</span></button>${ed?`<button class="btn small danger" data-a="rm:${k}:${j}" data-k="rm${k}${j}" aria-label="${esc(name(e))} ${t('entfernen','remove')}">×</button>`:chkE(e,'g')}</div>`;}).join('')}${ed&&a.length<MAX[k]?`<button class="btn" data-a="pick:${k}:${a.length}" data-k="add${k}">+ ${t('Hinzufügen','Add')}</button>`:''}${!a.length&&!ed?`<p class="sub">${t('Noch leer.','Empty.')}</p>`:''}</div></section>`;});
  return h+'</div>';
}
/* ---------- Materialien ---------- */
function scopeList(){const r=route();if(ui.scope==='pin')return r.concat(E.filter(e=>p.pin[e.id]&&!r.includes(e))).filter(e=>p.pin[e.id]);
  const lo=new Set(loadout(p.phase).flat());return r.filter(e=>e.p===p.phase&&(prio(e)==='core'||lo.has(e.id))||lo.has(e.id));}
function materials(){
  const l=scopeList().filter(e=>!done(e.id)&&!altDone(e)),ids=new Set(l.map(e=>e.id)),need={};
  const seenAlt=new Set();
  const add=(i,q,e)=>{const n=need[i]??={q:0,f:new Set()};n.q+=q;n.f.add(e.id);};
  const walk=(i,q,e,dep)=>{
    const s=single(i);
    if(dep){if(has(e.id,i))return;if(s&&s.id!==e.id&&(done(s.id)||ids.has(s.id)))return;}
    const r=!CNT[s?.id]&&rec(i);
    if(r&&dep<9){const m=Math.ceil(q/r[0]);for(const [a,b] of r[2])walk(a,m*b,e,dep+1);}
    else if(dep||G.M[i])add(i,q,e);
  };
  for(const e of l){const g=G.ALT.find(a=>a.includes(e.id));if(g){if(seenAlt.has(g))continue;seenAlt.add(g);}
    if(CNT[e.id])continue;
    for(const i of [...items(e),...(e.su?[e.su]:[])])if(!ingOk(e.id,i))walk(i,1,e,0);}
  return need;
}
function srcText(i){
  const m=G.M[i];if(m)return m[li()+1];
  if(G.S[i])return nname(G.S[i][0]);
  const oe=byId[own[i]];if(oe?.l.length&&!rec(i))return locs(oe).map(lname).join(', ');
  const d=drops(i);if(d.length)return nname(d[0][0])+(d[0][5]?'':' ('+pct(d[0][3])+')');
  const e=single(i);if(e)return locs(e).map(lname).join(', ')||way(e);
  const r=rec(i);if(r)return t('Herstellen: ','Craft: ')+(G.ST[r[1]]?.[li()+1]||'');
  return '';
}
const mloc=i=>{const m=G.M[i];if(m)return evilLoc(m[0])[0];const e=byId[own[i]];return e?locs(e)[0]||'':G.S[i]?'town':'';};
const scopeBtns=()=>`<div class="tools">${[['phase',t('Aktuelle Phase','Current phase')],['pin','★ '+t('Gemerkte Ziele','Pinned goals')]].map(([k,x])=>`<button class="btn small" aria-pressed="${ui.scope===k}" data-a="scope:${k}" data-k="scope:${k}">${x}</button>`).join('')}</div>`;
function mrow(i,n){const h=+p.have[i]||0,ok=h>=n.q;return `<li class="mrow ${ok?'ok':''}">${slot(isrc(i),{c:'sm '+(ok?'ok':'')})}<button class="open link" style="text-decoration:none" data-a="open:#${i}" data-k="m:${i}"><span class="nm" style="color:${icol(i)}">${esc(iname(i))}</span><span class="sub" style="color:var(--sub);font-weight:400;font-size:13px">${esc(srcText(i))} · ${t('für','for')} ${esc([...n.f].slice(0,3).map(x=>name(byId[x])).join(', '))}${n.f.size>3?' +'+(n.f.size-3):''}</span></button><label class="need"><input type="number" min="0" inputmode="numeric" value="${h||''}" placeholder="0" data-have="${i}" data-k="have${i}" aria-label="${esc(iname(i))}: ${t('vorhanden','owned')}"> / ${n.q}</label></li>`;}
function mats_(){
  const n=materials(),by={};for(const i in n)(by[mloc(i)]??=[]).push(i);
  const ks=Object.keys(by).sort((a,b)=>by[b].length-by[a].length);
  let h=`<section class="panel head"><h2>${T(t('Materialien','Materials'))}</h2><p>${t('Alles, was du für die offenen Ziele noch sammeln musst, bis auf die Grundstoffe heruntergerechnet. Trage ein, was in deinen Truhen liegt.','Everything you still need for your open goals, broken down to raw materials. Enter what you already have in your chests.')}</p>${scopeBtns()}</section>`;
  if(!ks.length)return h+`<p class="panel empty">${ui.scope==='pin'?t('Keine offenen gemerkten Ziele.','No open pinned goals.'):t('Für diese Phase fehlt kein Material.','No materials missing for this phase.')}</p>`;
  for(const k of ks)h+=`<section class="panel grp"><h3>${lname(k)||t('Sonstiges','Other')}</h3><ul class="rows">${by[k].map(i=>mrow(i,n[i])).join('')}</ul></section>`;
  return h;
}
/* ---------- Fundorte ---------- */
function pic(l){const m=G.L[l][0];return l==='meteor'?[G.IMG.m1,G.IMG.ometeor]:l==='eclipse'?[G.IMG.m27,G.IMG.oeclipse]:l==='town'?[G.IMG.m1]:[G.IMG['m'+m]];}
const place=l=>`<figure class="place">${pic(l).map(s=>`<img src="${s}" alt="">`).join('')}<figcaption>${lname(l)}<small>${G.L[l][li()+3]}</small></figcaption></figure>`;
function mini(e){return `<li class="mini ${done(e.id)?'done':''}">${slot(icon(e),{c:'sm '+(done(e.id)?'ok':'')})}<button class="open" data-a="open:${e.id}" data-k="p:${e.id}"><span class="nm" style="color:${col(e)}">${esc(name(e))}</span><span class="sub">${esc(short(way(e),60))}</span></button>${chkE(e,'p')}</li>`;}
function places_(){
  const l=(ui.scope==='pin'?scopeList():route().filter(e=>e.p===p.phase||(e.p<p.phase&&!done(e.id)&&prio(e)==='core'&&!altDone(e)))),n=materials(),M={};
  for(const i in n)(M[mloc(i)]??=[]).push(i);
  const keys=Object.keys(G.L).map(k=>({k,e:l.filter(e=>locs(e).includes(k)),m:M[k]||[]})).filter(x=>x.e.length||x.m.length).sort((a,b)=>b.e.filter(e=>!done(e.id)).length-a.e.filter(e=>!done(e.id)).length);
  let h=`<section class="panel head"><h2>${T(t('Fundorte','Locations'))}</h2><p>${t('Alles, was sich pro Gebiet gerade lohnt. So nimmst du auf einem Ausflug gleich alles mit.','Everything worth grabbing per area right now, so one trip covers it all.')}</p>${scopeBtns()}</section>`;
  if(!keys.length)return h+`<p class="panel empty">${t('Hier ist nichts offen.','Nothing here.')}</p>`;
  return h+'<div class="biomes">'+keys.map(x=>`<section class="panel biome">${place(x.k)}<div class="in"><ul class="rows">${x.e.sort((a,b)=>done(a.id)-done(b.id)).map(mini).join('')}</ul>${x.m.length?`<div class="mats"><h4>${t('Materialien mitnehmen','Materials to bring back')}</h4><div class="chips">${x.m.map(i=>`<button class="chip ${(+p.have[i]||0)>=n[i].q?'ok':''}" data-a="open:#${i}" data-k="pm:${x.k}${i}"><img src="${isrc(i)}" alt="">${n[i].q} ${esc(iname(i))}</button>`).join('')}</div></div>`:''}</div></section>`).join('')+'</div>';
}
/* ---------- Sammlung ---------- */
function coll_(){
  const y=Object.keys(G.Y).map(Number).map(i=>byId[own[i]]).filter(Boolean),bo=E.filter(e=>e.c==='boss'&&(p.evil==='B'||!e.ev||e.ev===p.evil));
  const w=route().filter(e=>['weapon','minion'].includes(e.c)&&!G.Y[items(e)[0]]);
  const grid=l=>`<div class="coll">${l.map(e=>`<button class="card ${done(e.id)?'ok':'no'}" data-a="open:${e.id}" data-k="c:${e.id}"><img src="${icon(e)}" alt=""><span class="nm" style="color:${col(e)}">${esc(name(e))}</span></button>`).join('')}</div>`;
  const cnt=l=>`<small>${l.filter(e=>done(e.id)).length} / ${l.length}</small>`;
  return `<section class="panel grp"><h3><span>${T(t('Trophäen','Trophies'))}</span>${cnt(bo)}</h3>${grid(bo)}</section>`+(w.length?`<section class="panel grp"><h3><span>${T(t('Waffen deines Builds','Your build\'s weapons'))}</span>${cnt(w)}</h3>${grid(w)}</section>`:'')+
  `<section class="panel grp"><h3><span>${T(t('Alle Jojos','All yoyos'))}</span>${cnt(y)}</h3>${grid(y)}<div class="scroll" style="margin-top:12px"><table class="tbl"><thead><tr><th>${t('Jojo','Yoyo')}</th><th class="n">${t('Schaden','Damage')}</th><th class="n">${t('Krit','Crit')}</th><th class="n">${t('Reichweite','Range')}</th><th class="n">${t('Drehzeit','Spin time')}</th></tr></thead><tbody>${y.slice().sort((a,b)=>G.I[items(a)[0]].d-G.I[items(b)[0]].d).map(e=>{const i=items(e)[0],s=G.Y[i];return `<tr><td><button class="link nm" style="font-size:14px;color:${col(e)}" data-a="open:${e.id}" data-k="y:${e.id}">${done(e.id)?'✓ ':''}${esc(name(e))}</button></td><td class="n">${G.I[i].d}</td><td class="n">${G.I[i].k+4} %</td><td class="n">${(s[1]/16).toLocaleString(lang,{maximumFractionDigits:1})} ${t('Blöcke','tiles')}</td><td class="n">${s[0]<0?t('unbegrenzt','unlimited'):s[0]+' s'}</td></tr>`;}).join('')}</tbody></table></div></section>`;
}
/* ---------- Detail: Wo & Wie ---------- */
function node(e,i,q,path,any){
  const s=single(i),linked=s&&s.id!==e.id,ok=has(e.id,i),r=path.includes(i)?null:rec(i),n=recs(i).length;
  const src=r?'':srcText(i);
  let h=`<li><div class="node ${ok?'ok':''}">${slot(isrc(i),{c:'sm '+(ok?'ok':''),q})}<button class="open" data-a="open:${linked?s.id:'#'+i}" data-k="n:${path.join('.')}.${i}"><span class="nm" style="color:${icol(i)}">${esc(iname(i))}${any?` <span class="tag">${t('oder gleichwertig','or equivalent')}</span>`:''}</span>${src?`<span class="sub">${esc(src)}</span>`:''}</button>${chk(ok,linked?'done:'+s.id:`ing:${e.id}:${i}`,iname(i)+' '+t('vorhanden','owned'),{k:path.join('.')})}</div>`;
  if(r&&!ok&&!CNT[s?.id]){const m=Math.ceil(q/r[0]);h+=`<ul>${stationLine(r,i,n)}${r[2].map(a=>node(e,a[0],a[1]*m,[...path,i],a[2])).join('')}</ul>`;}
  return h+'</li>';
}
function stationLine(r,i,n){const s=G.ST[r[1]]||[0,'?','?'],cn={Water:t('am Wasser','near water'),Honey:t('am Honig','near honey'),Lava:t('an Lava','near lava'),GraveyardBiome:t('im Friedhof','in a graveyard'),SnowBiome:t('im Schneebiom','in the snow biome')};
  return `<li class="station">${s[0]?`<img src="${isrc(s[0])}" alt="">`:''}<span>${esc(s[li()+1])}${r[3]?', '+r[3].map(x=>cn[x]||x).join(', '):''}${r[0]>1?` · ${t('ergibt','makes')} ${r[0]}`:''}</span>${n>1?`<button class="btn small" data-a="var:r${i}:${n}" data-k="var:${i}">${t('Anderes Rezept','Other recipe')} (${rix(i)+1}/${n})</button>`:''}</li>`;}
function dropTable(i){const d=drops(i);if(!d.length)return'';return `<table class="tbl"><tbody>${d.map(x=>`<tr><td>${esc(nname(x[0]))}${x[5]?` <span class="tag">${t('Schatzbeutel','Treasure Bag')}</span>`:''}</td><td class="n">${x[1]===x[2]?x[1]>1?x[1]+'×':'':x[1]+'–'+x[2]+'×'}</td><td class="n">${x[5]?t('ca. ','approx. '):''}${pct(x[3])}</td></tr>`).join('')}</tbody></table>`;}
const shopLine=i=>G.S[i]?`<p class="tools">${slot(G.IMG['n'+G.S[i][0]]||'',{c:'sm'})}<span>${esc(nname(G.S[i][0]))}</span>${price(G.S[i][1])}</p>`:'';
const MOON=()=>[t('Vollmond','Full Moon'),t('abnehmend','Waning Gibbous'),t('Halbmond','Third Quarter'),t('Sichel ab','Waning Crescent'),t('Neumond','New Moon'),t('Sichel zu','Waxing Crescent'),t('Halbmond zu','First Quarter'),t('zunehmend','Waxing Gibbous')];
const moonTable=()=>{const c=[3310,3313,3312,3311];return `<div class="moons">${MOON().map((m,k)=>`<div><i style="background-position:0 ${-k*38}px"></i><span>${m}</span><img src="${isrc(c[k%4])}" alt="${esc(iname(c[k%4]))}" title="${esc(iname(c[k%4]))}"></div>`).join('')}</div>`;};
const LOOT={king:[50],eoc:[4],eater:[13,14,15],brain:[266],queenbee:[222],skeletron:[35],wof:[113],destroyer:[134],twins:[125,126],prime:[127],plantera:[262],golem:[245],fishron:[370],empress:[636],cultist:[439],moonlord:[398],deerclops:[668],queenslime:[657],eclipse:[477,159,158,461,463],pumpkin:[325,327],frost:[344,345],martian:[392,395],goblin:[471]};
function sect(h,b){return b?`<section class="sec"><h3>${h}</h3>${b}</section>`:'';}
function stats(i){const x=G.I[i],o=[];if(x.d)o.push(`<span><b>${x.d}</b> ${t('Schaden','damage')}</span>`,`<span><b>${x.k+4} %</b> ${t('Krit','crit')}</span>`);if(x.f)o.push(`<span><b>${x.f}</b> ${t('Verteidigung','defense')}</span>`);
  const y=G.Y[i];if(y)o.push(`<span><b>${(y[1]/16).toLocaleString(lang,{maximumFractionDigits:1})}</b> ${t('Blöcke Reichweite','tiles range')}</span>`,`<span><b>${y[0]<0?'∞':y[0]+' s'}</b> ${t('Drehzeit','spin time')}</span>`);return o.length?`<div class="stats">${o.join('')}</div>`:'';}
const placesH=l=>l.length?`<div class="places ${l.length>1?'multi':''}">${l.slice(0,4).map(place).join('')}</div>`:'';
const closeB=()=>`<button class="btn small close" data-a="close" data-k="close" aria-label="${t('Schließen','Close')}">×</button>`;
function detail_(){
  let id=ui.sel;if(!id||!(id[0]==='#'?G.I[id.slice(1)]:byId[id]))id=(next()||route()[0]).id;
  if(id[0]==='#')return itemDetail(id.slice(1));
  const e=byId[id],a=items(e),i=a[0],d=done(id),ls=locs(e);
  const CATN={weapon:t('Waffe','Weapon'),minion:t('Diener','Minion'),ammo:t('Munition','Ammo'),armor:t('Rüstung','Armor'),acc:t('Zubehör','Accessory'),mob:t('Bewegung','Movement'),boss:'Boss',event:t('Ereignis','Event'),mat:'Material',station:'Station',buff:t('Stärkung','Buff'),perm:t('Dauerhaft','Permanent'),mile:t('Meilenstein','Milestone'),npc:'NPC',tool:t('Werkzeug','Tool'),opt:t('Feinschliff','Fine-tuning'),arena:'Arena'};
  let h=placesH(ls)+`<div class="pad"><div class="dhead">${slot(icon(e),{c:'big '+(d?'ok':'')})}<div><h2 style="color:${col(e)}">${esc(name(e))}</h2><p class="meta">${CATN[e.c]} · ${G.P[e.p][li()]}</p></div>${closeB()}</div>`;
  h+=`<div class="dact">${DER[id]?'':`<button class="btn ${d?'':'gold'}" data-a="done:${id}" data-k="dd">${d?t('Doch nicht erledigt','Mark as not done'):e.c==='boss'||e.c==='event'?t('Besiegt','Defeated'):t('Hab ich','Got it')}</button>`}<button class="btn" aria-pressed="${!!p.pin[id]}" data-a="pin:${id}" data-k="pin">★ ${p.pin[id]?t('Gemerkt','Pinned'):t('Merken','Pin')}</button></div>`;
  if(CNT[id])h+=`<div class="cnt"><button class="btn" data-a="cnt:${id}:-1" data-k="c-" aria-label="−1">−</button><b>${p.cnt[id]||0} / ${CNT[id]}</b><button class="btn" data-a="cnt:${id}:1" data-k="c+" aria-label="+1">+</button><button class="btn" style="width:auto;padding:0 10px" data-a="cnt:${id}:5" data-k="c5" aria-label="+5">+5</button></div>`;
  h+=sect(t('So bekommst du es','How to get it'),`<ol class="steps ${e.h[li()].length<2?'one':''}">${e.h[li()].map(x=>`<li><span>${esc(x)}</span></li>`).join('')}</ol>`);
  const miss=e.d.map(x=>byId[x]).filter(x=>x&&inWorld(x)&&!done(x.id)&&!altDone(x));
  if(miss.length&&!d)h+=sect(t('Vorher nötig','Required first'),`<div class="chips">${miss.map(x=>`<button class="chip" data-a="open:${x.id}" data-k="r:${x.id}"><img src="${icon(x)}" alt="">${esc(name(x))}</button>`).join('')}</div>`);
  if(e.it.length>1&&!(e.ve&&p.evil!=='B'))h+=sect(t('Varianten','Variants'),`<div class="chips">${e.it.map((v,k)=>`<button class="chip ${vi(e)===k?'ok':''}" aria-pressed="${vi(e)===k}" data-a="vset:${id}:${k}" data-k="v${k}"><img src="${isrc(v[0])}" alt="">${esc(iname(v[0]))}</button>`).join('')}</div>`);
  if(i&&!CNT[id]){
    const st=a.length>1?`<div class="stats"><span><b>${a.reduce((s,x)=>s+(G.I[x].f||0),0)}</b> ${t('Verteidigung gesamt','total defense')}</span></div>`:stats(i);
    h+=sect(t('Werte','Stats'),st+(G.I[i].t&&a.length===1?`<p class="tip">${esc(G.I[i].t[li()])}</p>`:''));
  }
  const craft=a.filter(x=>rec(x));
  if(craft.length&&!CNT[id]){
    const r=rec(i);
    h+=sect(t('Herstellung','Crafting'),`<ul class="tree">${a.length>1?a.map(x=>node(e,x,1,[])).join(''):stationLine(r,i,recs(i).length)+r[2].map(x=>node(e,x[0],x[1],[i],x[2])).join('')}</ul>`);
  }
  if(e.su)h+=sect(t('Beschwören mit','Summon with'),`<ul class="tree">${node(e,e.su,1,[])}</ul>`);
  h+=sect(t('Beim Händler','From the vendor'),a.map(shopLine).join(''));
  const rate=RATE[id]||0,dt=[...new Set(a)].map(dropTable).join('');
  h+=sect(t('Dropchancen','Drop chances'),dt+(a.length===1&&!d?luck(id,rate||drops(i)[0]?.[3]):''));
  if(id==='counter'||id==='merchant')h+=sect(t('Farbe nach Mondphase','Color by moon phase'),moonTable());
  if(LOOT[id]){const ns=new Set(LOOT[id].map(n=>G.N[n]?.[1])),s=inBuild(),lo=E.filter(x=>s.has(x.id)&&inWorld(x)&&x.id!==id&&x.it.flat().some(k=>(G.D[k]||[]).some(z=>ns.has(G.N[z[0]]?.[1]))));
    h+=sect(t('Beute für deinen Build','Loot for your build'),lo.length?`<div class="chips">${lo.map(x=>`<button class="chip ${done(x.id)?'ok':''}" data-a="open:${x.id}" data-k="l:${x.id}"><img src="${icon(x)}" alt="">${esc(name(x))}</button>`).join('')}</div>`:'');}
  h+=sect(t('Wird gebraucht für','Used for'),usedIn(a,id));
  h+=sect(t('Notiz','Note'),`<textarea data-note="${id}" data-k="note" aria-label="${t('Notiz','Note')}" placeholder="${t('Truhe, Koordinaten, Erinnerung','Chest, coordinates, reminder')}">${esc(p.notes[id]||'')}</textarea>`);
  h+=`<p><a href="https://terraria.wiki.gg/${lang==='de'&&a.length===1?'de/wiki/'+encodeURIComponent(iname(i).replace(/ /g,'_')):'wiki/'+e.w}" target="_blank" rel="noopener noreferrer">${t('Im Terraria-Wiki öffnen','Open in the Terraria Wiki')}</a></p></div>`;
  return h;
}
function luck(id,r){if(!r||r>=100)return'';const n=p.tries[id]||0,c=(1-Math.pow(1-r/100,n))*100,half=Math.ceil(Math.log(.5)/Math.log(1-r/100));
  return `<div class="luck" style="margin-top:8px"><div class="cnt"><button class="btn" data-a="try:${id}:-1" data-k="t-" aria-label="−1">−</button><b>${n}</b><button class="btn" data-a="try:${id}:1" data-k="t+" aria-label="+1">+</button><button class="btn" style="width:auto;padding:0 10px" data-a="try:${id}:10" data-k="t10" aria-label="+10">+10</button><span>${t('Versuche','attempts')}</span></div><span>${RATE[id]?t('Chance pro Gegner: ','Chance per enemy: ')+pct(r)+'. ':''}${n?t(`Mit so vielen Versuchen hätten es ${pct(Math.round(c*10)/10)} der Spieler schon.`,`${pct(Math.round(c*10)/10)} of players would have it by now.`):t(`Nach ${half} Versuchen hat es die Hälfte der Spieler.`,`Half of all players have it after ${half} attempts.`)}</span></div>`;}
function usedIn(a,id){const s=inBuild(),u=E.filter(x=>x.id!==id&&s.has(x.id)&&inWorld(x)&&x.it.flat().concat(x.su||[]).some(k=>(G.R[k]||[]).some(r=>r[2].some(z=>a.includes(z[0])))));return u.length?`<div class="chips">${u.slice(0,14).map(x=>`<button class="chip ${done(x.id)?'ok':''}" data-a="open:${x.id}" data-k="u:${x.id}"><img src="${icon(x)}" alt="">${esc(name(x))}</button>`).join('')}</div>`:'';}
function itemDetail(i){
  i=+i;const s=single(i);if(s){ui.sel=s.id;return detail_();}
  const m=G.M[i],r=rec(i),l=m?evilLoc(m[0]):G.S[i]?['town']:[],pe=byId[own[i]];
  let h=placesH(l)+`<div class="pad"><div class="dhead">${slot(isrc(i),{c:'big'})}<div><h2 style="color:${icol(i)}">${esc(iname(i))}</h2><p class="meta">${pe?t('Teil von ','Part of ')+esc(name(pe)):r?t('Zwischenprodukt','Component'):'Material'}</p></div>${closeB()}</div>`;
  if(m)h+=sect(t('Woher','Source'),`<p style="font-weight:400">${esc(m[li()+1])}</p>`);
  h+=sect(t('Werte','Stats'),stats(i)+(G.I[i].t?`<p class="tip">${esc(G.I[i].t[li()])}</p>`:''));
  if(r)h+=sect(t('Herstellung','Crafting'),`<ul class="tree">${stationLine(r,i,recs(i).length)}${r[2].map(x=>node({id:'#'+i},x[0],x[1],[i],x[2])).join('')}</ul>`);
  h+=sect(t('Beim Händler','From the vendor'),shopLine(i))+sect(t('Dropchancen','Drop chances'),dropTable(i))+sect(t('Wird gebraucht für','Used for'),usedIn([i],pe?.id));
  return h+`<p><a href="https://terraria.wiki.gg/${lang==='de'?'de/wiki/':'wiki/'}${encodeURIComponent(iname(i).replace(/ /g,'_'))}" target="_blank" rel="noopener noreferrer">${t('Im Terraria-Wiki öffnen','Open in the Terraria Wiki')}</a></p></div>`;
}
/* ---------- Zeichnen ---------- */
let lastSel;
function render(keep=true){foot();
  const ae=document.activeElement,k=ae?.dataset?.k,inDet=ae?.closest?.('#detail'),pos=ae&&ae.selectionStart!=null&&ae.type!=='number'?ae.selectionStart:null,det=$('#detail'),st=det.scrollTop;
  document.documentElement.lang=lang;
  document.title='Terraria Tracker · '+bmeta(p.cls).n;
  let bg=G.P[p.phase][4];if(bg==='evil')bg=p.evil==='C'?'bg8':'bg7';if(p.phase===9)bg='bg7';
  const u=`url(${G.IMG[bg]})`;if(render.bg!==u){$('#bg').style.backgroundImage=u;render.bg=u;}
  top_();phases_();
  $('#main').innerHTML=tabs()+{route:route_,gear:gear_,places:places_,mats:mats_,coll:coll_,recipes:()=>recipes_()}[ui.view]();
  det.className='panel';det.setAttribute('aria-label',t('Wo & wie','Where & how'));det.innerHTML=ui.view==='recipes'?recDetail():detail_();
  const sk=ui.view==='recipes'?'r'+ui.rsel:ui.sel;if(keep&&lastSel===sk)det.scrollTop=st;else det.scrollTop=0;lastSel=sk;
  if(k){const c=[...document.querySelectorAll(`[data-k="${CSS.escape(k)}"]`)];const x=c.find(z=>!!z.closest('#detail')===!!inDet)||c[0];if(x){x.focus({preventScroll:true});if(pos!=null&&x.setSelectionRange)x.setSelectionRange(pos,pos);}}
}
function say(txt,o={}){const d=document.createElement('div');d.className='msg '+(o.c||'');d.innerHTML=(o.i?`<img src="${o.i}" alt="">`:'')+`<span>${esc(txt)}</span>`;if(o.b){const b=document.createElement('button');b.className='btn small';b.textContent=o.b;b.onclick=()=>{d.remove();o.f();};d.append(b);}$('#chat').append(d);while($('#chat').children.length>4)$('#chat').firstChild.remove();setTimeout(()=>d.remove(),o.b?9000:4000);}
/* ---------- Aktionen ---------- */
function parts(e,s=new Set()){ // Bauteile, die beim Abhaken automatisch miterledigt sind
  for(const i of items(e)){const r=!CNT[e.id]&&rec(i);if(!r)continue;const w=j=>{const x=single(j);if(x&&x.id!==e.id&&!s.has(x.id)&&inWorld(x)){s.add(x.id);parts(x,s);}else if(!x&&rec(j)&&!G.M[j])for(const a of rec(j)[2])w(a[0]);};for(const a of r[2])w(a[0]);}
  return s;
}
function setDone(id,on){
  const e=byId[id];if(!e||DER[id])return;
  const before=JSON.stringify([p.done,p.cnt]),ph=stat(route().filter(x=>x.p===e.p)),m0=DER.mech(),m1=DER.allmech();
  const undo=()=>{[p.done,p.cnt]=JSON.parse(before);save();render();};
  if(on){p.done[id]=true;if(CNT[id])p.cnt[id]=CNT[id];
    const auto=[...parts(e)].filter(x=>!done(x)&&byId[x].c!=='station'&&!DER[x]);auto.forEach(x=>{p.done[x]=true;if(CNT[x])p.cnt[x]=CNT[x];});
    const boss=e.c==='boss';
    say(boss?t(`${name(e)} wurde besiegt!`,`${name(e)} has been defeated!`):name(e),{i:icon(e),c:boss?'boss':'good',b:t('Rückgängig','Undo'),f:undo});
    if(auto.length)say(t(`Bauteile mit abgehakt: ${auto.map(x=>name(byId[x])).join(', ')}`,`Parts also ticked: ${auto.map(x=>name(byId[x])).join(', ')}`));
    if(!m0&&DER.mech())say(t('Lebensfrüchte wachsen jetzt im Untergrunddschungel.','Life Fruit now grows in the Underground Jungle.'),{c:'good'});
    if(!m1&&DER.allmech())say(t('Der Dschungel wird unruhig: Planteras Knospen erscheinen.','The jungle grows restless: Plantera\'s Bulbs appear.'),{c:'good'});
    const s=stat(route().filter(x=>x.p===e.p));
    if(s.k&&s.n===s.k&&ph.n<ph.k)say(t(`Phase „${G.P[e.p][0]}“ geschafft!`,`Phase "${G.P[e.p][1]}" complete!`),{c:'boss',i:G.IMG.heart2,...(e.p<9?{b:t('Weiter','Continue'),f:()=>go(e.p+1)}:{})});
  }else{delete p.done[id];if(CNT[id])p.cnt[id]=0;}
  save();render();
}
function go(i){p.phase=i;ui.q='';if(ui.f==='pin')ui.f='all';save();render();$('.ph[aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});}
let opener;
const narrow=()=>matchMedia('(max-width:1120px)').matches;
function openD(id){ui.sel=id;opener??=document.activeElement?.dataset?.k;render();if(narrow()){$('#shell').classList.add('show');document.body.style.overflow='hidden';$('.close')?.focus();}}
function closeD(){$('#shell').classList.remove('show');document.body.style.overflow='';const k=opener;opener=null;if(k)document.querySelector(`#main [data-k="${CSS.escape(k)}"]`)?.focus({preventScroll:true});}
const A={
  phase:i=>go(+i),view:v=>{ui.view=v;render();},f:v=>{ui.f=v;render();},allb:()=>{ui.all=!ui.all;render();},scope:v=>{ui.scope=v;render();},
  open:id=>openD(id),close:closeD,lang:()=>{lang=lang==='de'?'en':'de';save();render();},
  done:id=>setDone(id,!done(id)),
  ing:(id,i)=>{const o=p.ing[id]??={};if(o[i])delete o[i];else o[i]=true;save();render();},
  pin:id=>{if(p.pin[id])delete p.pin[id];else p.pin[id]=true;save();render();},
  cnt:(id,n)=>{const v=Math.min(CNT[id],Math.max(0,(p.cnt[id]||0)+ +n));if(v===CNT[id]&&!done(id))return setDone(id,true);p.cnt[id]=v;if(v<CNT[id])delete p.done[id];save();render();},
  try:(id,n)=>{p.tries[id]=Math.max(0,(p.tries[id]||0)+ +n);save();render();},
  var:(k,n)=>{p.v[k]=((p.v[k]||0)+1)%+n;save();render();},vset:(id,k)=>{p.v[id]=+k;save();render();},
  style:v=>{p.build=v;save();render();},edit:()=>{ui.edit=!ui.edit;render();},
  builds:buildsDlg,world:worldDlg,
  use:id=>{p.cls=id;ui.edit=false;ui.sel=null;save();$('#dlg').close();render();say(t('Aktiver Build: ','Active build: ')+bmeta(id).n,{i:isrc(bmeta(id).i)});},
  fork:id=>{const src=state.builds.find(b=>b.id===id),b=src?src.base:id;const c={id:uid(),name:t('Mein ','My ')+bmeta(id).n,base:b,slots:JSON.parse(JSON.stringify(src?src.slots:G.B[b].map((_,i)=>presetSlots(b,i))))};state.builds.push(c);p.cls=c.id;ui.view='gear';ui.edit=true;save();$('#dlg').close();render();ask(t('Wie soll dein Build heißen?','Name your build'),c.name,v=>{c.name=v;save();render();});},
  blank:b=>{const c={id:uid(),name:t('Mein Build','My build'),base:b,slots:Array.from({length:10},()=>[[],[],[],[]])};state.builds.push(c);p.cls=c.id;ui.view='gear';ui.edit=true;save();$('#dlg').close();render();ask(t('Wie soll dein Build heißen?','Name your build'),c.name,v=>{c.name=v;save();render();});},
  rename:id=>{const c=state.builds.find(b=>b.id===id);ask(t('Neuer Name','New name'),c.name,v=>{c.name=v;save();render();});},
  delb:id=>{const c=state.builds.find(b=>b.id===id);sure(t(`Build „${c.name}“ löschen? Deine Häkchen bleiben erhalten.`,`Delete build "${c.name}"? Your progress stays.`),()=>{state.builds=state.builds.filter(b=>b!==c);state.profiles.forEach(x=>{if(x.cls===id)x.cls=c.base;});save();render();});},
  copyprev:()=>{const s=custom().slots,x=p.phase;s[x]=JSON.parse(JSON.stringify(s[x-1]));save();render();},
  rm:(k,j)=>{edSlots()[k].splice(+j,1);save();render();},
  pick:(k,j)=>pickDlg(+k,+j),choose:(k,j,id)=>{edSlots()[k][+j]=id;$('#dlg').close();save();render();},
  prof:id=>{state.current=id;p=state.profiles.find(x=>x.id===id);ui.sel=null;ui.edit=false;save();render();worldDlg();},
  newp:()=>ask(t('Name der Welt','World name'),t('Neue Welt','New world'),v=>{const n=fresh(v);n.mode=p.mode;n.evil=p.evil;n.mig=1;state.profiles.push(n);state.current=n.id;p=n;ui.sel=null;save();render();worldDlg();}),
  renp:()=>ask(t('Neuer Name','New name'),p.name,v=>{p.name=v;save();render();worldDlg();}),
  delp:()=>sure(t(`Welt „${p.name}“ mit allen Häkchen löschen? Das lässt sich nicht rückgängig machen.`,`Delete world "${p.name}" and all its progress? This cannot be undone.`),()=>{state.profiles=state.profiles.filter(x=>x!==p);if(!state.profiles.length)state.profiles.push(fresh(t('Meine Welt','My world')));p=state.profiles[0];state.current=p.id;ui.sel=null;save();render();}),
  mode:v=>{p.mode=v;save();render();worldDlg();},evil:v=>{p.evil=v;save();render();worldDlg();},
  exp:()=>{save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,1)],{type:'application/json'}));a.download='terraria-tracker-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);say(t('Sicherung gespeichert.','Backup saved.'),{c:'good'});},
  imp:()=>$('#file').click(),cancel:()=>$('#dlg').close(),
};
/* gespeicherte Slots bearbeiten; im Editor sind durch Weltfilter ausgeblendete Einträge vorher zu entfernen */
function edSlots(){const s=custom().slots[p.phase];s.forEach((a,i)=>s[i]=a.filter(x=>byId[x]&&inWorld(byId[x])));return s;}
function presetSlots(b,i){const c=p.cls;p.cls=b;const s=loadout(i);p.cls=c;return s;}
/* ---------- Dialoge ---------- */
const dlg=$('#dlg');
function show(title,body){dlg.innerHTML=`<div class="dtop"><h2>${T(title)}</h2><button class="btn" data-a="cancel" aria-label="${t('Schließen','Close')}">×</button></div>${body}`;dlg.setAttribute('aria-label',title);if(!dlg.open)dlg.showModal();}
function buildsDlg(){
  const r=(id,ex='')=>{const b=bmeta(id),c=p.cls;p.cls=id;const s=stat(route());p.cls=c;return `<div style="display:flex;gap:8px;align-items:stretch"><button class="pick ${p.cls===id?'on':''}" data-a="use:${id}" ${p.cls===id?'aria-current="true"':''}>${slot(isrc(b.i),{c:p.cls===id?'gold':''})}<span class="nm">${esc(b.n)}<small>${esc(b.s)}</small></span><span>${s.n} / ${s.k}</span></button>${ex}</div>`;};
  show(t('Build wählen','Choose build'),`<div class="dlist">${CLS.map(x=>r(x)).join('')}</div>${state.builds.length?`<h3 style="margin-bottom:8px">${t('Eigene Builds','My builds')}</h3><div class="dlist">${state.builds.map(b=>r(b.id,`<button class="btn danger" data-a="delb:${b.id}" aria-label="${esc(b.name)} ${t('löschen','delete')}">×</button>`)).join('')}</div>`:''}<div class="dlg-sec"><h3>${t('Eigenen Build zusammenstellen','Create your own build')}</h3><p style="color:var(--sub);font-weight:400;margin:4px 0 10px">${t('Als Vorlage kopieren und jeden Platz pro Phase tauschen, oder leer anfangen. Deine Häkchen gelten für alle Builds.','Copy a template and swap any slot per phase, or start empty. Your progress is shared by all builds.')}</p><div class="seg"><button class="btn gold" data-a="fork:${p.cls}">${t('Aktuellen Build kopieren','Copy current build')}</button>${CLS.map(x=>`<button class="btn" data-a="blank:${x}"><img src="${isrc(G.BM[x][0])}" alt="" style="height:22px">${t('Leer: ','Empty: ')}${G.BM[x][li()+1]}</button>`).join('')}</div></div>`);
}
function worldDlg(){
  const seg=(a,l,c)=>`<div class="seg">${l.map(([k,n])=>`<button class="btn" aria-pressed="${c===k}" data-a="${a}:${k}">${n}</button>`).join('')}</div>`;
  show(t('Welt','World'),`<div class="dlist">${state.profiles.map(x=>`<button class="pick ${x===p?'on':''}" data-a="prof:${x.id}">${slot(isrc(bmeta(CLS.includes(x.cls)||state.builds.some(b=>b.id===x.cls)?x.cls:'y').i))}<span class="nm">${esc(x.name)}<small>${G.P[x.phase][li()]} · ${Object.values(x.done).filter(Boolean).length} ${t('Häkchen','ticks')}</small></span><span></span></button>`).join('')}</div>
  <div class="seg"><button class="btn" data-a="newp">+ ${t('Neue Welt','New world')}</button><button class="btn" data-a="renp">${t('Umbenennen','Rename')}</button><button class="btn danger" data-a="delp">${t('Löschen','Delete')}</button></div>
  <div class="dlg-sec"><div class="field"><span>${t('Schwierigkeit','Difficulty')}</span>${seg('mode',[['Classic',t('Klassisch','Classic')],['Expert',t('Experte','Expert')],['Master',t('Meister','Master')]],p.mode)}</div><div class="field"><span>${t('Böses Biom','Evil biome')}</span>${seg('evil',[['R',t('Purpur','Crimson')],['C',t('Verderben','Corruption')],['B',t('Beide','Both')]],p.evil)}</div></div>
  <div class="dlg-sec"><p style="color:var(--sub);font-weight:400;margin-bottom:10px">${t('Alles wird automatisch in diesem Browser gespeichert. Für einen anderen PC oder Browser sichere deinen Stand als Datei.','Everything is saved automatically in this browser. To move to another PC or browser, save your progress as a file.')}</p><div class="seg"><button class="btn gold" data-a="exp">${t('Sicherung speichern','Save backup')}</button><button class="btn" data-a="imp">${t('Sicherung laden','Load backup')}</button></div></div>`);
}
function ask(title,val,f){show(title,`<form id="askf"><label class="field"><input type="text" id="askv" maxlength="40" required value="${esc(val)}" aria-label="${esc(title)}"></label><div class="seg"><button class="btn gold">${t('Speichern','Save')}</button></div></form>`);$('#askv').select();$('#askf').onsubmit=e=>{e.preventDefault();const v=$('#askv').value.trim();if(!v)return;dlg.close();f(v);};}
function sure(txt,f){show(t('Sicher?','Are you sure?'),`<p style="margin-bottom:16px">${esc(txt)}</p><div class="seg"><button class="btn danger" id="yes">${t('Löschen','Delete')}</button><button class="btn" data-a="cancel">${t('Abbrechen','Cancel')}</button></div>`);$('#yes').onclick=()=>{dlg.close();f();};}
function pickDlg(k,j){
  const cats=[['weapon','minion','ammo'],['armor'],['acc','mob'],['buff','arena','station']][k],used=new Set(edSlots()[k]);
  const list=q=>{const l=E.filter(e=>cats.includes(e.c)&&e.it.length&&inWorld(e)&&!used.has(e.id)&&(k!==3||e.c!=='station'||['sharpen','bewitch','bast'].includes(e.id))&&(!q||hay[e.id].includes(q)));
    const o=e=>e.p>p.phase?100+e.p:p.phase-e.p;l.sort((a,b)=>o(a)-o(b));
    return l.map(e=>`<button class="pick" data-a="choose:${k}:${j}:${e.id}">${slot(icon(e),{c:done(e.id)?'ok':''})}<span class="nm" style="color:${col(e)}">${esc(name(e))}<small>${G.P[e.p][li()]}${e.b!=='*'?' · '+[...e.b].map(x=>G.BM[x][li()+1]).join(', '):''}${e.p>p.phase?' · '+t('erst später erhältlich','available later'):''}</small></span><span>${G.I[items(e)[0]]?.d?G.I[items(e)[0]].d+' '+t('Schaden','damage'):''}</span></button>`).join('')||`<p class="empty">${t('Nichts gefunden.','Nothing found.')}</p>`;};
  show(t('Platz belegen','Fill slot'),`<input type="search" id="pq" style="width:100%;margin-bottom:10px" placeholder="${t('Suchen','Search')}" aria-label="${t('Suchen','Search')}"><div class="dlist" id="pl">${list('')}</div>`);
  $('#pq').oninput=e=>{$('#pl').innerHTML=list(norm(e.target.value.trim()));};
}
/* ---------- Ereignisse ---------- */
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-a]');
  if(b){const [a,...r]=b.dataset.a.split(':');A[a]?.(...r);return;}
  if(ev.target.id==='shade')closeD();
  if(ev.target===dlg){const r=dlg.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dlg.close();}
});
document.addEventListener('input',ev=>{const x=ev.target;
  if(x.id==='q'){ui.q=x.value;render();}
  if(x.dataset.note){const v=x.value;if(v)p.notes[x.dataset.note]=v;else delete p.notes[x.dataset.note];save();}
  if(x.dataset.have){const v=Math.max(0,Math.floor(+x.value||0));if(v)p.have[x.dataset.have]=v;else delete p.have[x.dataset.have];save();}
});
document.addEventListener('change',ev=>{if(ev.target.dataset.have)render();});
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&$('#shell').classList.contains('show')&&!dlg.open){closeD();return;}
  if(dlg.open||ev.ctrlKey||ev.metaKey||ev.altKey||/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName))return;
  if(ev.key==='/'&&ui.view==='recipes'){ev.preventDefault();$('#rq').focus();}
  else if(ev.key==='/'){ev.preventDefault();if(ui.view!=='route'){ui.view='route';render();}$('#q').focus();}
  if(/^\d$/.test(ev.key))go((+ev.key+9)%10);
});
$('#file').onchange=async ev=>{
  const f=ev.target.files[0];ev.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());
    if(!Array.isArray(d.profiles)||!d.profiles.length||d.profiles.some(x=>!x||typeof x!=='object'||typeof x.name!=='string'||typeof x.id!=='string'||typeof x.done!=='object'))throw 0;
    show(t('Sicherung laden','Load backup'),`<p style="margin-bottom:16px">${t(`Die Datei enthält ${d.profiles.length} Welt(en): `,`The file contains ${d.profiles.length} world(s): `)}${esc(d.profiles.map(x=>x.name).join(', '))}</p><div class="seg"><button class="btn gold" id="iadd">${t('Zu meinen Welten hinzufügen','Add to my worlds')}</button><button class="btn danger" id="irep">${t('Alles ersetzen','Replace everything')}</button></div>`);
    $('#irep').onclick=()=>{state=d;fin();};
    $('#iadd').onclick=()=>{const map={};for(const b of (d.builds||[]).filter(validB)){const n=uid();map[b.id]=n;(state.builds??=[]).push({...b,id:n});}for(const x of d.profiles){const n={...x,id:uid()};if(map[n.cls])n.cls=map[n.cls];state.profiles.push(n);if(x.id===d.current||state.current===undefined)state.current=n.id;}fin();};
    const fin=()=>{boot();ui.sel=null;ui.edit=false;save();dlg.close();render();say(t('Sicherung geladen.','Backup loaded.'),{c:'good'});};
  }catch{say(t('Diese Datei ist keine Tracker-Sicherung.','This file is not a tracker backup.'),{c:'bad'});}
};
addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{state=JSON.parse(e.newValue);boot();render();}catch{}}});
