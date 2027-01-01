import fs from 'node:fs';
import vm from 'node:vm';
const read=n=>fs.readFileSync('public/'+n,'utf8');
const css=read('style.css').replace('/sky.png','data:image/png;base64,'+fs.readFileSync('public/sky.png','base64'));
const script=['guard.mjs','remote.mjs','model.mjs','opportunities.mjs','discovery.mjs','product.mjs','tracker.mjs','app.mjs'].map(n=>read(n).replace('export {guard};','').replaceAll('export ','').replace(/^import [^\n]+/gm,'')).join('\n');
new vm.Script(script);
const html=read('index.html').replace('<html ','<html data-local="yes" ').replace(/<link rel="stylesheet"[^>]+><script.*?<\/script>/,'').replace('</head>',()=>'<style>'+css+'</style></head>').replace('</body>',()=>'<script>'+script+'</script></body>');
fs.writeFileSync(process.argv[2]||'dist/FindersKeepers.html',html);
