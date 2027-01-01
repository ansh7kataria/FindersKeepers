import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';

// Tests loopback API only. It strips credentials and does not contact Groq or any public site.
test('local preview routes, consent checks and no-key fallback',async()=>{
 const port=String(15000+Math.floor(Math.random()*10000)),base='http://127.0.0.1:'+port;
 const child=spawn(process.execPath,['preview.mjs'],{env:{...process.env,FK_PORT:port,GROQ_API_KEY:''},windowsHide:true,stdio:'pipe'});
 let errors='';child.stderr.on('data',b=>errors+=b.toString().slice(0,1000));
 try{
  let ready=false;for(let i=0;i<40;i++){try{const r=await fetch(base+'/ai-status');if(r.ok){ready=true;break}}catch{}if(child.exitCode!==null)break;await sleep(100)}
  assert(ready,'Loopback preview failed: '+errors);
  const status=await fetch(base+'/ai-status').then(r=>r.json());assert.equal(status.available,false);assert.equal(status.model,'openai/gpt-oss-20b');
  const home=await fetch(base+'/');assert.equal(home.status,200);assert((await home.text()).includes('Finders Keepers'));assert(home.headers.has('content-security-policy'));
  assert.equal((await fetch(base+'/.env')).status,404);
  const post={method:'POST',headers:{'content-type':'application/json','x-fk-confirm':'yes',origin:base},body:JSON.stringify({turns:['Remote Excel work']})};
  assert.equal((await fetch(base+'/ai-assist',{...post,headers:{...post.headers,origin:'https://other.example'}})).status,403);
  assert.equal((await fetch(base+'/ai-assist',{...post,headers:{...post.headers,'x-fk-confirm':'no'}})).status,403);
  assert.equal((await fetch(base+'/ai-assist',post)).status,503);
  assert.equal((await fetch(base+'/ai-assist',{...post,body:'{bad'})).status,400);
 }finally{child.kill();}
});
