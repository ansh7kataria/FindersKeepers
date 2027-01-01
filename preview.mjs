import http from 'node:http';
import site from './dist/server/index.js';
import {groqStatus,refine} from './groq.mjs';
const port=Number(process.env.FK_PORT||4317),origin=`http://127.0.0.1:${port}`;
const json=(res,status,data)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data))};
let busy=false;
http.createServer(async(req,res)=>{
  try{
    if(req.headers.host!==`127.0.0.1:${port}`||!req.url?.startsWith('/')||req.url.startsWith('//'))return json(res,403,{error:'Local access only.'});
    const path=new URL(req.url,origin).pathname;
    if(path==='/ai-status'&&req.method==='GET')return json(res,200,groqStatus());
    if(path==='/ai-assist'){
      if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json'||req.headers['x-fk-confirm']!=='yes')return json(res,403,{error:'Explicit local consent required.'});
      if(busy)return json(res,429,{error:'An AI request is already running.'});
      let len=0;const chunks=[];for await(const chunk of req){len+=chunk.length;if(len>10000)return json(res,413,{error:'Request too large.'});chunks.push(chunk)}
      let body;try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return json(res,400,{error:'Invalid JSON.'})}
      if(!body||typeof body!=='object'||Array.isArray(body))return json(res,400,{error:'Invalid request.'});
      if(busy)return json(res,429,{error:'An AI request is already running.'});
      busy=true;try{const result=await refine(body.turns);return json(res,result.status||200,result)}finally{busy=false}
    }
    let r=await site.fetch(new Request(origin+req.url,{method:req.method}));res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
  }catch{if(!res.headersSent)json(res,500,{error:'Local service error.'});else res.end();}
}).listen(port,'127.0.0.1',()=>console.log(origin+'/ (local only)'));
