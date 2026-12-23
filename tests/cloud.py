"""Run from repository root with Python Playwright and Chromium. No network."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
html=Path('index.html').read_text()
mock="""
let listener;
const mock={
 initializeApp:()=>({}),getFirestore:()=>({}), getAuth:()=>({}),
 setPersistence:async()=>{},onAuthStateChanged:(_,fn)=>window.login=fn,
 GithubAuthProvider:class{},signInWithPopup:async()=>window.login({uid:'test'}),
 doc:(_,c,i)=>c+'/'+i,
 onSnapshot:(_,opts,fn)=>{listener=fn;window.receive(window.server);return ()=>{}},
 runTransaction:async(_,action)=>{
   const writes=[];
   const result=await action({get:async()=>snap(window.server),set:(k,v)=>writes.push([k,v])});
   for(const [k,v] of writes)if(k.startsWith('history/'))window.historyDB[k]=v;else window.server=v;
   return result;
 },
 getDocsFromServer:async()=>({docs:Object.values(window.historyDB).map(v=>({data:()=>v}))}),
 collection:()=>null
};
window.historyDB={};
const snap=v=>({exists:()=>!!v,data:()=>v,metadata:{}});
window.receive=v=>{window.server=v;listener(snap(v))};
"""
def device(b,server=None,guest=False):
 page=b.new_page(viewport={'width':390,'height':844})
 page.on('pageerror',lambda e: errors.append(str(e)))
 body=html if guest else html.replace("const firebaseConfig =",mock+"const firebaseConfig =").replace("location.hostname === 'oez31.github.io'", "location.hostname === 'tracker.test'").replace("import(root+'firebase-'+name+'.js')","Promise.resolve(mock)")
 page.route('**/*',lambda route:route.fulfill(body=body,content_type='text/html') if route.request.resource_type=='document' else route.abort())
 page.goto('https://tracker.test/')
 page.evaluate('v=>window.server=v',server)
 page.locator('[data-a=world]').first.click()
 if guest:
  assert not page.locator('[data-a=cloud]').count()
  return page
 page.locator('[data-a=cloud]').click()
 page.get_by_text('Mit GitHub anmelden',exact=True).click()
 return page
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 guest=device(b,guest=True)
 guest.evaluate("p.name='Alt';save()")
 guest.reload()
 assert guest.evaluate('p.name')=='Alt'
 a=device(b)
 a.evaluate("p.name='PC';p.notes.test='Start';save()")
 a.on('dialog',lambda dialog:dialog.accept())
 a.get_by_text('Gerätestand hochladen',exact=True).click()
 a.wait_for_function('window.server?.rev===1')
 v=a.evaluate('window.server')
 assert a.evaluate("JSON.parse(localStorage.getItem(KEY)).profiles[0].name")=='PC'
 second=device(b,v)
 assert second.evaluate('window.server.rev===1 && !cloud.linked()')
 second.on('dialog',lambda dialog:dialog.accept())
 second.get_by_text('Cloud-Stand laden',exact=True).click()
 assert second.evaluate("p.name==='PC' && p.notes.test==='Start'")
 second.context.set_offline(True)
 second.evaluate("p.notes.test='Mobile';save()")
 a.evaluate("p.notes.test='Desktop';save()")
 a.wait_for_function('window.server.rev===2')
 v=a.evaluate('window.server')
 second.evaluate('v=>window.server=v',v)
 second.context.set_offline(False)
 second.wait_for_selector('text=Zwei unterschiedliche Stände')
 assert second.evaluate("p.notes.test==='Mobile' && window.server.rev===2")
 second.get_by_text('Cloud-Stand laden',exact=True).click()
 assert second.evaluate("p.notes.test==='Desktop'")
 a.get_by_text('Frühere Versionen',exact=True).click()
 a.locator('#past button').first.click()
 a.wait_for_function('window.server.rev===3')
 assert a.evaluate("p.notes.test==='Start'")
 assert not errors,errors
 print('PASS guest, upload, download, offline conflict, recovery')
