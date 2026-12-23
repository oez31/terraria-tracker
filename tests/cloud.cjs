// Run with node tests/cloud.cjs. Mock transport, real save/sync code.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('src/cloud.js','utf8')
  .replace('const firebaseConfig = null;', 'const firebaseConfig = {};')
  .replace("import(root+'firebase-'+name+'.js')","Promise.resolve(mock)")
  .replace('return {menu,panel,saveLocal','return {connect,flush,choose,conflict,history,status,menu,panel,saveLocal');
let server=null,versions={};
const snapshot=()=>({exists:()=>!!server,data:()=>server,metadata:{}});
function device(name){
  let login,listener;
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  const ctx={
    state:{profiles:[{id:'one',name,cls:'y',done:{},notes:{}}],builds:[]},
    localStorage:storage,sessionStorage:storage, A:{},KEY:'test',storageOk:true,lang:'de',ui:{},
    navigator:{onLine:true},location:{protocol:'https:'},t:d=>d,confirm:()=>true,
    dlg:{open:false,addEventListener(){}},addEventListener(){},show(){},boot(){},render(){},
    document:{activeElement:{matches:()=>false},querySelectorAll:()=>[],createElement:()=>({})},
    $:()=>({append:b=>ctx.entries.push(b)}),entries:[],Blob,queueMicrotask,
    setTimeout:fn=>{ctx.task=fn},clearTimeout(){},
    mock:{
      initializeApp:()=>({}),getFirestore:()=>({}),getAuth:()=>({}),
      setPersistence:async()=>{},onAuthStateChanged:(_,fn)=>login=fn,
      GithubAuthProvider:class{},signInWithPopup:async()=>login({uid:'test'}),
      doc:(_,c,i)=>c+'/'+i,
      onSnapshot:(_,opts,fn)=>{listener=fn;fn(snapshot());return ()=>{}},
      runTransaction:async(_,action)=>{
        const writes=[];
        const result=await action({get:async()=>snapshot(),set:(k,v)=>writes.push([k,v])});
        for(const [k,v] of writes)if(k.startsWith('history/'))versions[k]=v;else server=v;
        return result;
      },
      getDocsFromServer:async()=>({docs:Object.values(versions).map(v=>({data:()=>v}))}),
      collection:()=>null
    }
  };
  vm.runInNewContext(source+';this.sync=cloud;',ctx);
  ctx.receive=()=>listener(snapshot());
  ctx.edit=value=>{ctx.state.profiles[0].notes.test=value;ctx.sync.saveLocal()};
  ctx.note=()=>ctx.state.profiles[0].notes.test;
  return ctx;
}
(async()=>{
  const a=device('PC'), b=device('Phone');
  a.edit('start');
  await a.sync.connect(); assert.equal(server,null);
  a.sync.choose(false); await a.sync.flush();
  assert.equal(server.rev,1);
  await b.sync.connect(); await b.sync.flush();
  assert.equal(server.rev,1);assert.equal(b.sync.linked(),false);
  b.sync.choose(true);assert.equal(b.note(),'start');
  b.navigator.onLine=false;b.edit('mobile');await b.sync.flush();
  assert.equal(server.rev,1);
  a.edit('desktop');await a.sync.flush();assert.equal(server.rev,2);
  b.navigator.onLine=true;await b.sync.flush();assert.equal(server.rev,2);
  b.receive();assert.ok(b.sync.conflict());assert.equal(b.note(),'mobile');
  b.sync.choose(true);assert.equal(b.note(),'desktop');
  assert.equal(JSON.parse(b.localStorage.getItem('test:cloud:test:previous')).profiles[0].notes.test,'mobile');
  await a.sync.history();a.entries[0].onclick();await a.sync.flush();
  assert.equal(a.note(),'start');assert.equal(server.rev,3);
  b.receive();assert.equal(b.note(),'start');
  b.navigator.onLine=false;b.edit('queued');b.navigator.onLine=true;b.receive();await b.task();
  assert.equal(server.rev,4);a.receive();assert.equal(a.note(),'queued');
  for(let i=0;i<24;i++){a.edit(i);await a.sync.flush()}
  assert.equal(Object.keys(versions).length,20);
  assert.equal(JSON.parse(a.localStorage.getItem('test')).profiles[0].notes.test,'start');
  console.log('PASS guest, first upload, new device, offline conflict, recovery, retry and 20-version cap');
})().catch(e=>{console.error(e);process.exitCode=1});
