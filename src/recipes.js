/* ---------- Rezepte: alle Rezepte des Spiels ---------- */
let X;
Object.assign(ui,{rm:'make',rq:'',rc:'',rs:'',rn:60,rsel:null,ruse:null,rfav:false,ramt:1,rhist:[],rex:{}});
function xload(){ // erst beim Öffnen des Reiters einlesen
  if(X)return X;
  const el=document.getElementById('xdata');X=JSON.parse(el.textContent);el.remove();
  X.by={};X.use={};X.from={};X.hay={};X.ids=Object.keys(X.I).map(Number);
  X.R.forEach((r,k)=>{(X.by[r[0]]??=[]).push(k);const s=new Set();for(const [a,,g] of r[3]){s.add(a);if(g!==undefined)X.G[g].forEach(x=>s.add(x));}for(const a of s)(X.use[a]??=[]).push(k);});
  for(const [a,b] of Object.entries(X.T))(X.from[b]??=[]).push(+a);
  for(const i of X.ids)X.hay[i]=X.I[i].n.map(norm);
  X.made=[...new Set(X.R.map(r=>r[0]))];
  return X;
}
const xn=i=>X.I[i]?.n[li()]||iname(i),xs=i=>X.I[i]?.s?'data:image/png;base64,'+X.I[i].s:isrc(i),xc=i=>RAR[X.I[i]?.r||0]||'#fff';
const uses=i=>X.use[i]?.length||0;
const RCAT=()=>[['weapon',t('Waffen','Weapons')],['ammo',t('Munition','Ammo')],['armor',t('Rüstung','Armor')],['acc',t('Zubehör','Accessories')],['tool',t('Werkzeuge','Tools')],['potion',t('Tränke & Essen','Potions & food')],['block',t('Möbel, Blöcke & Wände','Furniture, blocks & walls')],['vanity',t('Kleidung','Vanity')],['dye',t('Farben','Dyes & paint')],['mat',t('Barren','Bars')],['other',t('Material & Sonstiges','Materials & other')]];
const xcond=c=>({Water:t('am Wasser','near water'),Honey:t('am Honig','near honey'),Lava:t('an Lava','near lava'),GraveyardBiome:t('im Friedhof','in a graveyard'),SnowBiome:t('im Schneebiom','in the snow biome'),Mechdusa:t('nur auf geheimen Welten','secret worlds only')})[c]||c;
const xst=r=>(X.ST[r[2]]?.[li()+1]||'?')+(r[4]?', '+r[4].map(xcond).join(', '):'');
/* Rückwege wie „Holz aus Plattformen“ zählen beim Aufschlüsseln nicht als Herstellung */
const back=r=>r[3].length===1&&(X.by[r[3][0][0]]||[]).some(k=>X.R[k][3].some(a=>a[0]===r[0]||(a[2]!==undefined&&X.G[a[2]].includes(r[0]))))&&uses(r[0])>uses(r[3][0][0]);
const best=(i,path=[])=>{if(G.M[i]&&!G.R[i])return;const l=(X.by[i]||[]).map(k=>X.R[k]).filter(r=>!back(r)&&!r[3].some(a=>path.includes(a[0])||a[0]===i));return l.find(r=>!r[3].some(a=>evilItem(a[0])))||l[0];};
const bag=()=>p.rbag??={},favs=()=>p.rfav??={};
const inBag=(a,g)=>bag()[a]||(g!==undefined&&X.G[g].some(x=>bag()[x]));
const missing=r=>r[3].filter(a=>!inBag(a[0],a[2]));
const rank=(i,q)=>{const m=Math.min(...X.hay[i].map(h=>h===q?0:h.startsWith(q)?1:h.includes(' '+q)?2:h.includes(q)?3:9));return m;};
function xfind(list,q){if(!q)return list;const m=list.map(i=>[i,rank(i,q)]).filter(x=>x[1]<9);return m.sort((a,b)=>a[1]-b[1]||X.hay[a[0]][li()].length-X.hay[b[0]][li()].length).map(x=>x[0]);}
const okR=r=>(!ui.rc||X.I[r[0]]?.c===ui.rc)&&(ui.rs===''||String(r[2])===ui.rs);
const ingIcons=r=>`<span class="ings">${r[3].map(a=>`<span title="${esc(xn(a[0]))}"><img src="${xs(a[0])}" alt="${esc(xn(a[0]))}">${a[1]}</span>`).join('')}</span>`;
function rrow(i,rs,note){const r=rs[0];return `<li class="row rrow ${ui.rsel===i?'sel':''}">${slot(xs(i),{q:r?.[1]})}<button class="open" data-a="ropen:${i}" data-k="ro:${i}"><span class="nm" style="color:${xc(i)}">${esc(xn(i))}${rs.length>1?`<span class="tag">${rs.length} ${t('Rezepte','recipes')}</span>`:''}</span>${note?`<span class="sub">${note}</span>`:''}${r?`<span class="sub">${esc(xst(r))}</span>${ingIcons(r)}`:''}</button><button class="chk rstar" aria-pressed="${!!favs()[i]}" data-a="rfav:${i}" data-k="rf:${i}" aria-label="${esc(xn(i))} ${t('merken','pin')}"><span aria-hidden="true">★</span></button></li>`;}
function recipes_(){
  xload();const q=norm(ui.rq.trim());
  const MODES=[['make',t('Alle Rezepte','All recipes')],['use',t('Was geht mit …?','What can I make with …?')],['bag',t('Mit meinen Sachen','With what I have')]];
  const sub={make:t('Jedes Rezept im Spiel. Suche, was du bauen willst.','Every recipe in the game. Search for what you want to craft.'),use:t('Suche einen Gegenstand und sieh alles, was du daraus machen kannst.','Search an item and see everything you can make from it.'),bag:t('Leg hinein, was du hast. Du siehst, was du damit bauen kannst und wo nur noch eine Sache fehlt.','Add what you own. You see what you can craft and where only one thing is missing.')}[ui.rm];
  const ph={make:t('Rezept suchen','Search recipe'),use:t('Zutat suchen','Search ingredient'),bag:t('Gegenstand hinzufügen','Add an item')}[ui.rm];
  let h=`<section class="panel head"><h2>${T(t('Rezepte','Recipes'))}</h2><p>${sub}</p><div class="tools">${MODES.map(([k,n])=>`<button class="btn" aria-pressed="${ui.rm===k}" data-a="rmode:${k}" data-k="rm:${k}">${n}</button>`).join('')}</div>
  <div class="tools"><input type="search" id="rq" data-k="rq" value="${esc(ui.rq)}" placeholder="${ph}" aria-label="${ph}"></div>`;
  const filters=ui.rm!=='use'||ui.ruse;
  if(filters)h+=`<div class="tools"><select id="rc" data-k="rc" aria-label="${t('Art','Type')}"><option value="">${t('Alle Arten','All types')}</option>${RCAT().map(([k,n])=>`<option value="${k}" ${ui.rc===k?'selected':''}>${n}</option>`).join('')}</select><select id="rs" data-k="rs" aria-label="${t('Station','Station')}"><option value="">${t('Alle Stationen','All stations')}</option>${Object.entries(X.ST).map(([k,s])=>[k,s[li()+1]]).sort((a,b)=>a[1].localeCompare(b[1],lang)).map(([k,n])=>`<option value="${k}" ${ui.rs===k?'selected':''}>${esc(n)}</option>`).join('')}</select>${ui.rm==='make'?`<button class="btn small" aria-pressed="${ui.rfav}" data-a="ronlyfav" data-k="ronlyfav">★ ${t('Gemerkt','Pinned')}</button>`:''}${ui.rc||ui.rs!==''||ui.rfav?`<button class="btn small" data-a="rreset" data-k="rreset">${t('Filter löschen','Clear filters')}</button>`:''}</div>`;
  h+='</section>';
  const rec=ks=>{const m=new Map();for(const k of ks){const r=X.R[k];if(okR(r))(m.get(r[0])||m.set(r[0],[]).get(r[0])).push(r);}return m;};
  const list=(title,ids,f,none)=>{const s=ids.slice(0,ui.rn);return ids.length?`<section class="panel grp"><h3><span>${title}</span><small>${ids.length.toLocaleString(lang)}</small></h3><ul class="rows">${s.map(f).join('')}</ul>${ids.length>s.length?`<div class="tools" style="margin-top:10px"><button class="btn" data-a="rmore" data-k="rmore">${t('Mehr anzeigen','Show more')} (${(ids.length-s.length).toLocaleString(lang)})</button></div>`:''}</section>`:none?`<p class="panel empty">${none}</p>`:'';};
  const nothing=t('Kein Rezept gefunden.','No recipe found.');
  let ids=[];
  if(ui.rm==='make'){
    const m=rec(X.R.keys());ids=xfind([...m.keys()].filter(i=>!ui.rfav||favs()[i]),q);
    // Sucht man etwas, das man nicht herstellen kann, trotzdem zeigen, woher es kommt
    const raw=q&&!ui.rfav&&!ui.rc&&ui.rs===''?xfind(X.ids.filter(i=>!X.by[i]),q).slice(0,20):[];
    h+=list(t('Herstellbar','Craftable'),ids,i=>rrow(i,m.get(i)),raw.length?'':ui.rfav&&!Object.keys(favs()).length?t('Noch nichts gemerkt. Tippe bei einem Rezept auf den Stern.','Nothing pinned yet. Use the star next to a recipe.'):nothing);
    h+=list(t('Nicht herstellbar, aber zu finden oder zu verwenden','Not craftable, but found or used'),raw,i=>rrow(i,[],xsrc(i)||t(`in ${uses(i)} Rezepten`,`in ${uses(i)} recipes`)));
    ids=ids.concat(raw);
  }else if(ui.rm==='use'){
    if(ui.ruse&&!q){const i=ui.ruse,m=rec(X.use[i]||[]);ids=[...m.keys()].sort((a,b)=>xn(a).localeCompare(xn(b),lang));
      h+=`<section class="panel grp"><div class="next">${slot(xs(i),{c:'big'})}<div><small>${t('Das kannst du machen mit','You can make this with')}</small><span class="nm" style="color:${xc(i)}">${esc(xn(i))}</span></div><button class="btn" data-a="rclear" data-k="rclear">${t('Andere Zutat','Other ingredient')}</button></div></section>`;
      h+=list(t('Ergebnisse','Results'),ids,x=>rrow(x,m.get(x)),nothing);
    }else{ids=xfind(X.ids.filter(uses),q);if(!q)ids.sort((a,b)=>uses(b)-uses(a));
      h+=list(q?t('Zutaten','Ingredients'):t('Meistgebrauchte Zutaten','Most used ingredients'),ids,i=>`<li class="row">${slot(xs(i))}<button class="open" data-a="ruse:${i}" data-k="ru:${i}"><span class="nm" style="color:${xc(i)}">${esc(xn(i))}</span><span class="sub">${esc(xsrc(i))}</span></button><span class="tag">${uses(i)} ${uses(i)===1?t('Rezept','recipe'):t('Rezepte','recipes')}</span></li>`,t('Daraus lässt sich nichts herstellen.','Nothing can be crafted from this.'));}
  }else{
    const b=Object.keys(bag()).map(Number).filter(i=>X.I[i]),hv=Object.keys(p.have).filter(i=>+p.have[i]>0&&X.I[i]&&!bag()[i]);
    if(q){const f=xfind(X.ids.filter(i=>uses(i)&&!bag()[i]),q).slice(0,24);h+=`<section class="panel grp"><h3>${t('Hinzufügen','Add')}</h3>${f.length?`<div class="chips">${f.map(i=>`<button class="chip" data-a="rbag:${i}" data-k="ba:${i}"><img src="${xs(i)}" alt="">${esc(xn(i))}</button>`).join('')}</div>`:`<p class="empty">${t('Daraus lässt sich nichts herstellen.','Nothing can be crafted from this.')}</p>`}</section>`;}
    h+=`<section class="panel grp"><h3><span>${t('Meine Sachen','My items')}</span><small>${b.length}</small></h3>${b.length?`<div class="bag">${b.map(i=>`<button class="slot" data-a="rbag:${i}" data-k="bg:${i}" title="${esc(xn(i))}" aria-label="${esc(xn(i))} ${t('entfernen','remove')}"><img src="${xs(i)}" alt=""></button>`).join('')}</div>`:`<p class="empty">${t('Noch leer. Suche oben zum Beispiel nach Holz, Eisenbarren oder Glibber.','Still empty. Search above for Wood, Iron Bar or Gel, for example.')}</p>`}<div class="tools" style="margin-top:10px">${hv.length?`<button class="btn small gold" data-a="rhave" data-k="rhave">${t('Vorrat aus „Materialien“ übernehmen','Add my stock from "Materials"')} (${hv.length})</button>`:''}${b.length?`<button class="btn small" data-a="rempty" data-k="rempty">${t('Leeren','Empty')}</button>`:''}</div></section>`;
    if(b.length){const c=new Set(b.flatMap(i=>X.use[i]||[])),full=[],one=[];for(const k of c){const n=missing(X.R[k]).length;if(!n)full.push(k);else if(n===1)one.push(k);}
      const m=rec(full),o=rec(one);ids=[...m.keys()].sort((a,z)=>X.R.length&&uses(z)-uses(a)||0);const oi=[...o.keys()].filter(i=>!m.has(i));
      h+=list(t('Das kannst du bauen','You can craft'),ids,i=>rrow(i,m.get(i)),t('Damit allein geht noch nichts.','Nothing with these alone yet.'));
      h+=list(t('Es fehlt nur eine Sache','Only one thing missing'),oi,i=>rrow(i,o.get(i),`${t('Fehlt: ','Missing: ')}<b>${esc(xn(missing(o.get(i)[0])[0][0]))}</b>`));
      h+=`<p class="panel empty">${t('Geprüft wird, ob du die Zutaten hast, nicht wie viele. Mengen und Station stehen beim Rezept.','This checks which ingredients you have, not how many. Amounts and station are shown with each recipe.')}</p>`;ids=ids.concat(oi);}
  }
  ui.rfirst=ids[0]||ui.rfirst||X.made[0];
  return h;
}
function xsrc(i){
  if(G.M[i])return G.M[i][li()+1];if(X.V[i])return t('Kaufen: ','Buy: ')+X.N[X.V[i][0]][li()];
  const d=xdrops(i)[0];if(d)return X.N[d[0]][li()]+(d[5]?'':' ('+pct(d[3])+')');
  const e=byId[own[i]];if(e&&locs(e).length)return locs(e).map(lname).join(', ');
  const r=best(i);return r?t('Herstellen: ','Craft: ')+xst(r):'';
}
function xdrops(i){const d=X.D[i]||[];if(p.mode==='Classic')return d.filter(x=>x[4]!==2);const s=d.filter(x=>x[4]!==1);return s.length?s:d.map(x=>[...x,1]);}
function xnode(a,m,path){ // Zutat mit ausklappbarem eigenen Rezept
  const [i,n,g]=a,r=path.length<8?best(i,path):null,k=[...path,i].join('.'),open=!!ui.rex[k],have=inBag(i,g),src=xsrc(i);
  let h=`<li><div class="node">${slot(xs(i),{c:'sm '+(have?'ok':'')})}<button class="open" data-a="ropen:${i}" data-k="xn:${k}"><span class="nm" style="color:${xc(i)}">${(n*m).toLocaleString(lang)} × ${esc(xn(i))}</span>${src?`<span class="sub">${esc(src)}</span>`:''}</button>${r?`<button class="btn small" aria-expanded="${open}" data-a="rexp:${k}" data-k="xe:${k}" aria-label="${esc(xn(i))}: ${t('Rezept zeigen','show recipe')}">${open?'−':'+'}</button>`:'<span></span>'}</div>`;
  if(g!==undefined)h+=`<p class="alts">${t('oder: ','or: ')}${X.G[g].filter(x=>x!==i&&X.I[x]).slice(0,8).map(x=>esc(xn(x))).join(', ')}${X.G[g].length>9?' …':''}</p>`;
  if(r&&open)h+=`<ul>${xline(r)}${r[3].map(b=>xnode(b,Math.ceil(n*m/r[1]),[...path,i])).join('')}</ul>`;
  return h+'</li>';
}
const xline=r=>`<li class="station">${X.ST[r[2]]?.[0]?`<img src="${xs(X.ST[r[2]][0])}" alt="">`:''}<span>${esc(xst(r))}${r[1]>1?` · ${t('ergibt','makes')} ${r[1]}`:''}</span></li>`;
function rawOf(r,times){ // Grundstoffe; Reste aus Mehrfach-Ergebnissen werden weiterverwendet
  const need={},rest={};let deep=false;
  const walk=(i,n,path)=>{const o=Math.min(rest[i]||0,n);if(o){rest[i]-=o;n-=o;}if(!n)return;const b=path.length<10?best(i,path):null;if(!b){need[i]=(need[i]||0)+n;return;}deep=true;const m=Math.ceil(n/b[1]);rest[i]=(rest[i]||0)+m*b[1]-n;for(const a of b[3])walk(a[0],a[1]*m,[...path,i]);};
  for(const a of r[3])walk(a[0],a[1]*times,[r[0]]);
  return deep?need:null;
}
function xstats(i){const x=X.I[i],o=[],a=(v,n)=>v&&o.push(`<span><b>${v}</b> ${n}</span>`);a(x.d,t('Schaden','damage'));if(x.d)a((x.k||0)+4+' %',t('Krit','crit'));a(x.f,t('Verteidigung','defense'));a(x.p&&x.p+' %',t('Spitzhackenkraft','pickaxe power'));a(x.x&&x.x+' %',t('Axtkraft','axe power'));a(x.h&&x.h+' %',t('Hammerkraft','hammer power'));a(x.l,t('Leben','life'));a(x.m,'Mana');return o.length?`<div class="stats">${o.join('')}</div>`:'';}
const xchip=i=>`<button class="chip" data-a="ropen:${i}" data-k="xc:${i}"><img src="${xs(i)}" alt="">${esc(xn(i))}</button>`;
function recDetail(){
  xload();let i=ui.rsel;if(!i||!X.I[i])i=ui.rfirst||X.made[0];
  const x=X.I[i],rs=(X.by[i]||[]).map(k=>X.R[k]),e=byId[own[i]],amt=ui.ramt,c=RCAT().find(z=>z[0]===x.c)?.[1];
  let h=`<div class="pad"><div class="dhead">${slot(xs(i),{c:'big'})}<div><h2 style="color:${xc(i)}">${esc(xn(i))}</h2><p class="meta">${c}</p></div>${closeB()}</div><div class="dact">${ui.rhist.length?`<button class="btn" data-a="rback" data-k="rback">← ${t('Zurück','Back')}</button>`:''}<button class="btn" aria-pressed="${!!favs()[i]}" data-a="rfav:${i}" data-k="rfd">★ ${favs()[i]?t('Gemerkt','Pinned'):t('Merken','Pin')}</button>${uses(i)?`<button class="btn" aria-pressed="${!!bag()[i]}" data-a="rbag:${i}" data-k="rbd">${bag()[i]?t('In meinen Sachen','In my items'):t('Hab ich','I have this')}</button>`:''}${e?`<button class="btn" data-a="rtrack:${e.id}" data-k="rtrack">${t('Im Tracker öffnen','Open in tracker')}</button>`:''}</div>`;
  h+=sect(t('Werte','Stats'),xstats(i)+(x.t?`<p class="tip">${esc(x.t[li()])}</p>`:''));
  if(rs.length){
    h+=`<section class="sec"><h3>${t('Herstellung','Crafting')}</h3><div class="cnt"><button class="btn" data-a="ramt:-1" data-k="ra-" aria-label="−1">−</button><b>${amt}×</b><button class="btn" data-a="ramt:1" data-k="ra+" aria-label="+1">+</button><button class="btn" style="width:auto;padding:0 10px" data-a="ramt:10" data-k="ra10" aria-label="+10">+10</button><span class="meta">${t('Mal herstellen','times')}</span></div>${rs.map((r,k)=>`${rs.length>1?`<h4 class="rh">${t('Rezept','Recipe')} ${k+1}</h4>`:'<div style="height:8px"></div>'}<ul class="tree">${xline(r)}${r[3].map(a=>xnode(a,amt,[i])).join('')}</ul>`).join('')}</section>`;
    const r=rs.find(z=>!back(z)),raw=r&&rawOf(r,amt);
    if(raw)h+=sect(t('Grundstoffe insgesamt','Raw materials in total'),`<div class="chips">${Object.entries(raw).sort((a,b)=>b[1]-a[1]).map(([z,n])=>`<button class="chip" data-a="ropen:${z}" data-k="xr:${z}"><img src="${xs(z)}" alt="">${n.toLocaleString(lang)} ${esc(xn(z))}</button>`).join('')}</div>`);
  }
  const d=xdrops(i),v=X.V[i];
  h+=sect(t('Woher','Source'),(G.M[i]?`<p style="font-weight:400">${esc(G.M[i][li()+1])}</p>`:'')+(v?`<p class="tools">${G.IMG['n'+v[0]]?slot(G.IMG['n'+v[0]],{c:'sm'}):''}<span>${esc(X.N[v[0]][li()])}${v[2]===1?' · Hardmode':v[2]===2?' · '+t('später im Spiel','later in the game'):''}</span>${v[1]?price(v[1]):''}</p>`:'')+(d.length?`<table class="tbl"><tbody>${d.map(z=>`<tr><td>${esc(X.N[z[0]][li()])}${z[5]?` <span class="tag">${t('Schatzbeutel','Treasure Bag')}</span>`:''}</td><td class="n">${z[1]===z[2]?z[1]>1?z[1]+'×':'':z[1]+'–'+z[2]+'×'}</td><td class="n">${z[5]?t('ca. ','approx. '):''}${pct(z[3])}</td></tr>`).join('')}</tbody></table>`:''));
  const u=[...new Set((X.use[i]||[]).map(k=>X.R[k][0]))];
  if(u.length)h+=sect(t('Daraus kannst du machen','You can make from this')+` (${u.length})`,`<div class="chips">${u.slice(0,18).map(xchip).join('')}</div>${u.length>18?`<button class="btn small" style="margin-top:8px" data-a="ruse:${i}" data-k="rall">${t('Alle anzeigen','Show all')}</button>`:''}`);
  const to=X.T[i],fr=X.from[i]||[];
  h+=sect(t('Schimmer','Shimmer'),(to?`<p style="font-weight:400;margin-bottom:6px">${t('Wirf es in den Schimmer, dann wird es zu','Throw it into Shimmer to turn it into')}${X.PML.includes(i)?t(' (erst nach dem Mondherrn)',' (only after the Moon Lord)'):''}:</p><div class="chips">${xchip(to)}</div>`:'')+(fr.length?`<p style="font-weight:400;margin:6px 0">${t('Entsteht im Schimmer aus','Made in Shimmer from')}:</p><div class="chips">${fr.slice(0,12).map(xchip).join('')}</div>`:''));
  return h+`<p><a href="https://terraria.wiki.gg/${lang==='de'?'de/wiki/':'wiki/'}${encodeURIComponent(xn(i).replace(/ /g,'_'))}" target="_blank" rel="noopener noreferrer">${t('Im Terraria-Wiki öffnen','Open in the Terraria Wiki')}</a></p></div>`;
}
function openR(i,hist=true){
  if(hist&&ui.rsel&&ui.rsel!==i&&document.activeElement?.closest?.('#detail'))ui.rhist.push(ui.rsel);else if(hist&&!document.activeElement?.closest?.('#detail'))ui.rhist=[];
  if(ui.rsel!==i){ui.ramt=1;ui.rex={};}ui.rsel=i;opener??=document.activeElement?.dataset?.k;render();
  if(narrow()&&!$('#shell').classList.contains('show')){$('#shell').classList.add('show');document.body.style.overflow='hidden';$('.close')?.focus();}
}
Object.assign(A,{
  ropen:i=>{if(!ui.rsel&&document.activeElement?.closest?.('#detail'))ui.rsel=+ui.rfirst;openR(+i);},
  rback:()=>openR(ui.rhist.pop(),false),
  rmode:m=>{ui.rm=m;ui.rq='';ui.rn=60;render();},rmore:()=>{ui.rn+=120;render();},
  ruse:i=>{ui.rm='use';ui.ruse=+i;ui.rsel=+i;ui.rhist=[];ui.rq='';ui.rn=60;ui.rc='';ui.rs='';if($('#shell').classList.contains('show'))closeD();render();$('#main').scrollIntoView({block:'start'});},
  rclear:()=>{ui.ruse=null;ui.rn=60;render();$('#rq').focus();},
  ronlyfav:()=>{ui.rfav=!ui.rfav;render();},rreset:()=>{ui.rc='';ui.rs='';ui.rfav=false;render();},
  rfav:i=>{const f=favs();if(f[i])delete f[i];else f[i]=true;save();render();},
  rbag:i=>{const b=bag();if(b[i])delete b[i];else b[i]=true;save();render();},
  rhave:()=>{for(const i in p.have)if(+p.have[i]>0&&X.I[i])bag()[i]=true;save();render();},rempty:()=>{p.rbag={};save();render();},
  ramt:n=>{ui.ramt=Math.min(999,Math.max(1,ui.ramt+ +n));render();},
  rexp:k=>{if(ui.rex[k])delete ui.rex[k];else ui.rex[k]=1;render();},
  rtrack:id=>{ui.view='route';if($('#shell').classList.contains('show'))closeD();openD(id);},
});
document.addEventListener('input',ev=>{const x=ev.target;if(x.id==='rq'){ui.rq=x.value;ui.rn=60;render();}});
document.addEventListener('change',ev=>{const x=ev.target;if(x.id==='rc'||x.id==='rs'){ui[x.id]=x.value;ui.rn=60;render();}});
save();render();
$('.ph[aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});
