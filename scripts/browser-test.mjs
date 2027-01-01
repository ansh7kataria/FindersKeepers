import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';

// Real Chromium, clean disposable profile; never open the user's normal browser profile.
const browser=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const root=path.resolve('.local','browser-test-'+Date.now());
await fs.mkdir(root,{recursive:true});
const chrome=spawn(browser,['--headless=new','--disable-gpu','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0',`--user-data-dir=${root}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try{
 let port;for(let i=0;i<60;i++){try{port=Number((await fs.readFile(path.join(root,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0]);if(port)break}catch{}await pause(250)}
 assert(port,'Chrome DevTools did not start.');
 const targets=await fetch(`http://127.0.0.1:${port}/json/list`).then(r=>r.json());
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});
 let seq=0;const callbacks=new Map(),runtimeErrors=[];
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const cb=callbacks.get(m.id);if(cb){callbacks.delete(m.id);m.error?cb.reject(Error(m.error.message)):cb.resolve(m.result)}}else if(m.method==='Runtime.exceptionThrown')runtimeErrors.push(m.params.exceptionDetails.text)});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;callbacks.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(callbacks.delete(id))reject(Error(method+' timeout'))},15000).unref()});
 async function evaluate(expression){const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value}
 async function waitFor(expression){for(let i=0;i<50;i++){if(await evaluate(expression))return;await pause(100)}throw Error('Timed out: '+expression)}
 async function click(selector){await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)}
 async function shot(name){const s=await cdp('Page.captureScreenshot',{format:'png'});await fs.mkdir('test-results',{recursive:true});await fs.writeFile(path.join('test-results',name+'.png'),Buffer.from(s.data,'base64'))}
 await cdp('Page.enable');await cdp('Page.addScriptToEvaluateOnNewDocument',{source:"Date.now=()=>Date.parse('2026-12-31T20:30:00+05:30')"});await cdp('Runtime.enable');await cdp('Emulation.setDeviceMetricsOverride',{width:1365,height:900,deviceScaleFactor:1,mobile:false});
 await cdp('Page.navigate',{url:pathToFileURL(path.resolve('dist/FindersKeepers.html')).href});
 await waitFor('document.querySelector("#say textarea")!==null');
 assert.equal(await evaluate('document.querySelectorAll("nav button").length'),2);await shot('01-home-desktop');
 await evaluate(`(()=>{const a=document.querySelector('#say textarea');a.value='I want remote hackathons and competitions, no upfront fee';a.form.requestSubmit()})()`);
 await waitFor('document.querySelectorAll(".card").length>0');assert(await evaluate('document.body.innerText.includes("HACKAXIOS")'));await shot('02-agent-desktop');
 await click('[data-go="browse"]');await click('[data-filter="Competitions"]');assert.equal(await evaluate('document.querySelectorAll(".card").length'),5);
 await shot('03-browse-desktop');
 await click('[data-open="ai-quiz-2027"]');assert(await evaluate('document.querySelector("#panel").innerText.includes("Deadline")'));
 await click('#panel [data-save="ai-quiz-2027"]');await click('#saved');await click('[data-open="ai-quiz-2027"]');
 await evaluate(`document.querySelector('#stage').value='Applied';document.querySelector('#trackNote').value='Confirm quiz registration'`);await click('[data-do="progress"]');
 assert(await evaluate('document.body.innerText.includes("Applied")'));
 await cdp('Page.reload');await waitFor('document.querySelector("#saved")!==null&&document.querySelector("#say")!==null');await click('#saved');await click('[data-open="ai-quiz-2027"]');
 assert.equal(await evaluate('document.querySelector("#stage").value'),'Applied');assert.equal(await evaluate('document.querySelector("#trackNote").value'),'Confirm quiz registration');await shot('04-persisted-detail');await click('[data-do="close"]');
 await click('[data-do="manage"]');await click('[data-do="addLink"]');await evaluate(`document.querySelector('#linkTitle').value='Own opportunity';document.querySelector('#linkUrl').value='https://example.org/gig';document.querySelector('#linkPay').value='Check terms';document.querySelector('#addListing').requestSubmit()`);
 assert(await evaluate('document.body.innerText.includes("Own opportunity")&&document.body.innerText.includes("Unverified link")'));
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await shot('05-saved-mobile');
 assert(await evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'),'Mobile horizontal overflow');
 await click('[data-go="chat"]');await shot('06-home-mobile');assert(await evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'));
 assert.equal(runtimeErrors.length,0,JSON.stringify(runtimeErrors));
 console.log('Browser verification passed: home, local agent, browse, details, saved progress, reload, own source, mobile layout; no runtime exceptions.');
}finally{if(ws?.readyState===1)ws.close();chrome.kill()}
