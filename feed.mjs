import {guard} from './public/guard.mjs';
export {guard};
// Country collector: fixed, read-only requests. No user fields ever leave the browser.
const api='https://himalayas.app/jobs/api/search?country=IN&employment_type=Contractor&sort=recent';
const mcp='https://mcp.himalayas.app/mcp';
async function request(url,opts={}) {
 const r=await fetch(url,{...opts,signal:AbortSignal.timeout(6500),redirect:'error'});
 if(!r.ok)throw Error('source unavailable');
 const body=await r.text();
 if(body.length>3000000)throw Error('oversized');
 if(body.trimStart().startsWith('{'))return JSON.parse(body);
 return JSON.parse(body.split('\n').find(x=>x.startsWith('data: ')).slice(6));
}
async function search(){
 const json=await request(mcp,{method:'POST',headers:{'content-type':'application/json',Accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'search_jobs',arguments:{country:'India',type:'contractor'}}})});
 if(!json.result||json.result.isError) throw Error('no mcp');
 return json.result.structuredContent||JSON.parse(json.result.content[0].text);
}
let cache,pending;
async function collect(){
 let rows=[],via='',checked=0,ok=false;
 for(const [name,fn] of [['MCP',search],['API',()=>request(api)]]){
 try{const data=await fn(); const items=Array.isArray(data)?data:data.jobs;
 if(!Array.isArray(items))continue;
 ok=true;via=name;checked=items.length;
 rows=[...new Map(items.map(x=>guard(x)).filter(Boolean).map(x=>[x.id,x])).values()].slice(0,16);
 if(rows.length)break;
 }catch{}
 }
 return cache={rows,via,checked,ok,time:Date.now()}
}
export async function feed(){
 if(cache&&Date.now()-cache.time<(cache.ok?900000:60000))return {...cache,rows:cache.rows.filter(r=>r.end>Date.now())};
 return pending??=collect().finally(()=>pending=null);
}
