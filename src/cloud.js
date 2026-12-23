// Set only public Firebase Web App fields after deploying firestore.rules.
const firebaseConfig = {
  apiKey: 'AIzaSyB0LPCIsSK0-NMJmt9BpX0LinYRbnBRX8g',
  authDomain: 'terraria-tracker-554d7.firebaseapp.com',
  projectId: 'terraria-tracker-554d7',
  appId: '1:1027321504133:web:0bcbe63a0f74f8b3e6a4ec'
};

const cloud = (() => {
  let sdk, auth, db, user, ref, stop, record, remote, timer, error='', busy=false;
  const active = () => location.protocol === 'https:' && location.hostname === 'oez31.github.io';
  const key = () => KEY + ':cloud:' + user.uid;
  const label = () => t('Cloud-Spielstand','Cloud save');
  const stamp = ms => new Date(ms).toLocaleString(lang);
  const local = () => JSON.stringify(state);
  const conflict = () => record?.dirty && remote && remote.rev !== record.rev && remote.data !== record.data;
  const status = () => {
    if(error) return error;
    if(!navigator.onLine) return t('Offline · Änderungen bleiben auf diesem Gerät','Offline · changes stay on this device');
    if(!user) return t('Gast · nur in diesem Browser','Guest · browser only');
    if(conflict()) return t('Zwei unterschiedliche Stände · Auswahl nötig','Different saves · choose a version');
    if(record && remote?.rev>record.rev && !record.dirty) return t('Neuere Version verfügbar','New version available');
    if(!record && !remote) return t('Cloud wird geprüft','Checking cloud');
    if(!record) return t('Übernahme bestätigen','Confirm transfer');
    if(record.dirty || busy) return t('Synchronisierung ausstehend','Sync pending');
    return t('Synchronisiert · ','Synced · ') + stamp(record.time);
  };
  function refresh(){
    document.querySelectorAll('[data-sync-status]').forEach(x=>x.textContent=status());
    if(dlg.open && $('#cloudPanel')) panel();
  }
  function failed(e){
    error=t('Cloud nicht bestätigt. Bitte erneut versuchen.','Cloud not confirmed. Please retry.')+' ('+String(e.code||'sync')+')';
    refresh();
  }
  function decode(data){
    const d=JSON.parse(data);
    const safe=x=>typeof x==='string' && /^[a-zA-Z0-9_-]+$/.test(x);
    if(!Array.isArray(d?.profiles)||!d.profiles.length||
       !d.profiles.every(x=>x&&safe(x.id)&&typeof x.name==='string'&&x.done&&typeof x.done==='object'&&safe(x.cls))||
       !Array.isArray(d.builds)||!d.builds.every(b=>validB(b)&&safe(b.id))) throw Error('format');
    return d;
  }
  function persist(next){
    localStorage.setItem(key(),JSON.stringify(next));
    record=next;
  }
  function apply(next){
    const d=decode(next.data);
    persist(next);
    state=d; boot(); ui.sel=null; ui.edit=false; render();
    refresh();
  }
  function saveLocal(){
    if(!record) { localStorage.setItem(KEY,local()); return; }
    if(local()===record.data) return;
    if(localStorage.getItem(key())!==JSON.stringify(record)){
      error=t('Anderer Tab geändert. JSON sichern und Seite neu laden.','Another tab changed. Export JSON and reload.');
      refresh(); throw Error('tab');
    }
    persist({...record,data:local(),dirty:true});
    schedule();
  }
  function schedule(){
    clearTimeout(timer);
    timer=setTimeout(flush,900);
    refresh();
  }
  async function flush(){
    if(!record?.dirty || busy || conflict() || !navigator.onLine || !remote) return;
    const pending=record, target=ref;
    busy=true; error=''; refresh();
    try {
      decode(pending.data);
      if(new Blob([pending.data]).size>900000) throw {code:'size'};
      const saved=await sdk.runTransaction(db,async tx=>{
        const doc=await tx.get(target);
        const old=doc.exists()?doc.data():{rev:0};
        if(old.rev!==pending.rev) throw {code:'revision'};
        const value={data:pending.data,rev:old.rev+1,time:Date.now()};
        if(old.rev) tx.set(sdk.doc(target,'history',String(old.rev%20)),old);
        tx.set(target,value);
        return value;
      });
      if(target!==ref) return;
      if(remote.rev<=saved.rev) remote=saved;
      if(localStorage.getItem(key())!==JSON.stringify(record))throw {code:'tab'};
      persist({...record,rev:saved.rev,time:saved.time,dirty:record.data!==saved.data});
    } catch(e) {
      if(target===ref && e.code!=='revision') failed(e);
    } finally {
      busy=false;
      if(ref===target) {
        reconcile();
        if(record?.dirty && !error && !conflict()) schedule();
      }
    }
  }
  function reconcile(){
    if(storageOk && !busy && remote && record && remote.rev>record.rev &&
      (!record.dirty || record.data===remote.data)){
      if(document.activeElement.matches('input,textarea,select') || (dlg.open&&!$('#cloudPanel'))) {
        refresh(); return;
      }
      try { apply({...remote,dirty:false}); } catch(e){ failed(e); }
    }
    refresh();
  }
  function watch(){
    stop?.();
    const target=ref;
    stop=sdk.onSnapshot(target,{includeMetadataChanges:true},snap=>{
      if(ref!==target || snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      try{
        const next=snap.exists()?snap.data():{rev:0};
        if(next.rev) decode(next.data);
        if(next.rev < (record?.rev||0)) throw {code:'older-server'};
        remote=next; error='';
        reconcile();
        if(record?.dirty && !busy) schedule();
      }catch(e){failed(e);}
    },failed);
  }
  async function connect(resume=false){
    error='';
    try{
      if(!auth){
        const root='https://www.gstatic.com/firebasejs/13.5.1/';
        const [app,login,store]=await Promise.all(['app','auth','firestore'].map(name=>import(root+'firebase-'+name+'.js')));
        sdk={...login,...store};
        const instance=app.initializeApp(firebaseConfig);
        db=store.getFirestore(instance);
        auth=login.getAuth(instance);
        await login.setPersistence(auth,login.browserSessionPersistence);
        login.onAuthStateChanged(auth,u=>{
          if(user && user.uid!==u?.uid){location.reload();return;}
          if(!u || user) return;
          user=u;
          sessionStorage.setItem(KEY+':resume','1');
          ref=sdk.doc(db,'saves',u.uid);
          try{
            const cached=localStorage.getItem(key());
            if(cached) apply(JSON.parse(cached));
            watch();
          }catch(e){failed(e);}
          refresh();
        });
      }else if(user){watch();return;}
      if(resume) return;
      if(!auth.currentUser) await sdk.signInWithPopup(auth,new sdk.GithubAuthProvider());
    }catch(e){failed(e);}
  }
  async function history(){
    const target=ref;
    const list=await sdk.getDocsFromServer(sdk.collection(target,'history'));
    if(target!==ref)return;
    const items=list.docs.map(x=>x.data()).sort((a,b)=>b.rev-a.rev);
    show(t('Verlauf','History'),'<p>'+t('Wiederherstellen erzeugt eine neue Version.','Restoring creates a new version.')+'</p><div id="past" class="dlist"></div>');
    if(!items.length) $('#past').textContent=t('Noch keine früheren Versionen.','No earlier versions yet.');
    for(const entry of items){
      const b=document.createElement('button');
      b.className='btn'; b.textContent='#'+entry.rev+' · '+stamp(entry.time)+' · '+summary(entry.data);
      const seen=remote.rev;
      b.onclick=()=>{
        if(busy||record.dirty||remote.rev!==seen){panel();return;}
        if(confirm(t('Diesen Stand wiederherstellen?','Restore this save?'))){
          apply({...record,data:entry.data,dirty:true}); panel(); schedule();
        }
      };
      $('#past').append(b);
    }
  }
  function summary(data){
    return decode(data).profiles.map(x=>x.name+' ('+Object.values(x.done).filter(Boolean).length+' ✓)').join(', ');
  }
  function choose(useCloud){
    const data=useCloud?remote.data:local();
    if(!confirm(useCloud?t('Cloud-Stand laden? Der bisherige lokale Stand wird separat gesichert.','Load cloud save? A local copy will be kept.'):
      t('Alle Welten, Builds und Notizen dieses Stands hochladen?','Upload all worlds, builds and notes from this save?')))return;
    if(useCloud && record) localStorage.setItem(key()+':previous',local());
    apply({...remote,data,dirty:!useCloud});
    if(!useCloud)schedule();
  }
  function panel(){
    show(label(),'<div id="cloudPanel" style="display:grid;gap:12px;overflow-wrap:anywhere"></div>');
    const box=$('#cloudPanel');
    function line(s){
      const el=document.createElement('p');el.textContent=s;box.append(el);
    }
    function button(title,fn,primary=false){
      const b=document.createElement('button');b.className='btn'+(primary?' gold':'');
      b.textContent=title;b.onclick=async()=>{try{await fn();}catch(e){failed(e);}};box.append(b);
    }
    line(status());
    if(!user){
      line(t('Optional für eigene Geräte. Die Anmeldung lädt Google Firebase und öffnet GitHub. Nach Bestätigung speichert Google deine Welten, Builds, Einstellungen und Notizen mit bis zu 20 früheren Versionen. Lokale Kopien bleiben nach der Abmeldung erhalten.',
        'Optional for personal devices. Sign-in loads Google Firebase and opens GitHub. After confirmation Google stores worlds, builds, settings and notes with up to 20 prior versions. Local copies remain after sign-out.'));
      button(t('Mit GitHub anmelden','Sign in with GitHub'),connect,true);
    }else{
      line(user.displayName||user.email||user.uid);
      if(!record)line(t('Bis zur Auswahl spielst du als Gast.','Until you choose, you are playing as a guest.'));
      if(remote && !busy && (!record||conflict())){
        line(t('Dieses Gerät · ','This device · ')+summary(local()));
        if(remote.rev){
          line('Cloud #'+remote.rev+' · '+summary(remote.data));
          button(t('Cloud-Stand laden','Load cloud save'),()=>choose(true),true);
        }
        if(!remote.rev||conflict())button(t('Gerätestand hochladen','Upload device save'),()=>choose(false),!remote.rev);
      }
      if(localStorage.getItem(key()+':previous'))button(t('Vorherigen Gerätestand als JSON sichern','Download previous device save'),()=>{
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([localStorage.getItem(key()+':previous')],{type:'application/json'}));
        a.download='terraria-previous.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
      });
      if(record && !record.dirty && !busy && remote) button(t('Frühere Versionen','Version history'),history);
      if(!busy)button(t('Erneut abgleichen','Check for updates'),connect);
      if(!busy)button(t('Abmelden und zum Gast wechseln','Sign out and return to guest'),async()=>{
        if(record?.dirty&&!confirm(t('Änderungen sind nur lokal gespeichert. Trotzdem abmelden?','Changes are local only. Sign out anyway?')))return;
        sessionStorage.removeItem(KEY+':resume');clearTimeout(timer);stop?.();await sdk.signOut(auth);location.reload();
      });
    }
    button(t('JSON-Sicherung speichern','Export JSON backup'),A.exp);
  }
  function menu(){
    if(!active())return '';
    return '<button class="btn" data-a="cloud" style="width:100%;margin-bottom:12px;white-space:normal">'+label()+' · <span data-sync-status>'+esc(status())+'</span></button>';
  }
  addEventListener('online',()=>{if(user)watch();});
  addEventListener('offline',()=>{if(user)refresh();});
  dlg.addEventListener('close',()=>{if(user)reconcile();});
  addEventListener('focusout',e=>{if(user && e.target.matches('input,textarea,select'))setTimeout(reconcile,50);});
  if(active()) queueMicrotask(()=>{try{if(sessionStorage.getItem(KEY+':resume'))connect(true);}catch(e){failed(e);}});
  return {menu,panel,saveLocal,linked:()=>!!record};
})();
