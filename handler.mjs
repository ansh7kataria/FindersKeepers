export default { async fetch(req){
 const path=new URL(req.url).pathname;
 const headers={'content-security-policy':"default-src 'self'; base-uri 'none'; object-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; form-action 'self'",'x-content-type-options':'nosniff','referrer-policy':'no-referrer','cache-control':'private, no-store'};
 if(req.method!=='GET'&&req.method!=='HEAD')return new Response(null,{status:405});
 if(path==='/contracts')return Response.json(await feed(),{headers});
 if(!Object.hasOwn(assets,path))return new Response('Not found',{status:404});
 const [type,data]=assets[path],img=type==='image/png';
 headers['content-type']=type+(img?'':'; charset=utf-8');
 if(img)headers['cache-control']='private, max-age=3600';
 return new Response(req.method==='HEAD'?null:img?Uint8Array.from(atob(data),s=>s.charCodeAt(0)):data,{headers})
}}
