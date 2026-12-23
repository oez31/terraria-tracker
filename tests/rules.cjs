// Run from the repository root with the Firestore emulator and @firebase/rules-unit-testing + firebase installed.
const { initializeTestEnvironment,assertFails,assertSucceeds }=require('@firebase/rules-unit-testing');
const { doc,setDoc,getDoc,runTransaction,setLogLevel }=require('firebase/firestore');
const {readFileSync}=require('node:fs');
(async()=>{
  setLogLevel('silent');
  const env=await initializeTestEnvironment({projectId:'demo-terraria',firestore:{
    host:'127.0.0.1',port:8080,rules:readFileSync('firestore.rules','utf8')}});
  try {
    await env.clearFirestore();
    const account=(id,provider='github.com')=>env.authenticatedContext(id,{firebase:{sign_in_provider:provider}}).firestore();
    const owner=account('alpha'),ref=doc(owner,'saves/alpha');
    const data={rev:1,time:1234,data:'test'};
    await assertSucceeds(setDoc(ref,data));
    for(const db of [account('beta'),env.unauthenticatedContext().firestore(),account('alpha','password')]){
      await assertFails(getDoc(doc(db,'saves/alpha')));
      await assertFails(setDoc(doc(db,'saves/alpha'),{...data,rev:2}));
      await assertFails(getDoc(doc(db,'saves/alpha/history/1')));
    }
    await assertFails(setDoc(ref,data));
    await assertFails(setDoc(ref,{...data,rev:3}));
    await assertSucceeds(runTransaction(owner,async tx=>{
      const snapshot=await tx.get(ref);
      tx.set(doc(ref,'history/1'),snapshot.data());
      tx.set(ref,{...data,rev:2});
    }));
    await assertSucceeds(getDoc(doc(ref,'history/1')));
    await assertFails(setDoc(doc(ref,'history/20'),{...data,rev:2}));
    console.log('PASS Firestore owner, isolation, provider, revisions and history');
  } finally {await env.cleanup();}
})().catch(err=>{console.error(err);process.exitCode=1;});
