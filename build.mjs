import fs from 'node:fs';
const assets={};
for(const name of fs.readdirSync('public')){
 const img=name.endsWith('.png');
 assets[name==='index.html'?'/':'/'+name]=[img?'image/png':name.endsWith('.css')?'text/css':name.endsWith('.html')?'text/html':'text/javascript',fs.readFileSync('public/'+name,img?'base64':'utf8')];
}
fs.mkdirSync('dist/server',{recursive:true});
if(fs.existsSync('.openai/hosting.json')){fs.mkdirSync('dist/.openai',{recursive:true});fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');}
fs.writeFileSync('dist/server/index.js',fs.readFileSync('public/guard.mjs','utf8').replace('export {guard};','')+'\n'+fs.readFileSync('feed.mjs','utf8').replace(/^import .*|^export \{guard\};/gm,'').replaceAll('export ','')+'\nconst assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('handler.mjs','utf8'));
