import test from 'node:test';
import assert from 'node:assert/strict';
import {choose,paths,route,defaults,calc,splitWeeks,combine,readBrief,handoff,content,briefText} from './public/engine.mjs';
import {salesCopy,reviewPlan,operations} from './public/advisor.mjs';
import {workbook} from './public/product.mjs';
const p={query:'Excel, Hindi, remote',goal:10000,hours:5,budget:0,vehicle:true},items=choose(p).slice(0,2).map(defaults);
test('goal example separates sales assumptions from revenue',()=>{
 const m=calc(p,items);assert.equal(m.net,5600);assert.equal(m.gap,4400);assert.equal(m.required,625);assert.equal(m.admin,4);assert.match(reviewPlan(m,[],[])[0],/550/);
});
test('no unrelated service when skills unknown',()=>assert.equal(choose({...p,query:'astronaut'}).length,0));
test('skip a rejected route',()=>assert(!choose(p,[],['coach']).some(x=>x.id==='coach')));
test('declining teaching excludes tutoring',()=>assert(!choose({...p,query:'excel no teaching'}).some(x=>x.id==='coach')));
test('remote and no vehicle exclusions win over keyword scores',()=>{for(const query of ['remote delivery','bike no delivery','bike no vehicle'])assert(!choose({...p,query}).some(x=>x.id==='ride'))});
test('registration filter excludes independent providers',()=>assert.deepEqual(choose({...p,registry:true,query:'bike Excel'}).map(x=>x.id),['ride']));
test('past earnings signals influence ranking',()=>assert.equal(choose({...p,query:'excel'},[{id:'coach',received:1000,spent:0,hours:1}])[0].id,'coach'));
test('fees and costs reduce take-home and cash limit binds',()=>{
 const m=calc({...p,budget:100},[{...items[0],price:1000,fee:15,cost:50}]);assert.equal(m.spend,100);assert.equal(m.net,1600);assert.equal(m.fees,300);
});
test('never choose a loss-making offer',()=>assert.equal(calc(p,[{...items[0],fee:100}]).time,0));
test('one-hour weeks and non-even splits respect every limit',()=>{
 let count=0;
 for(const h of [1,2,3,5,6,7,20,30,56])for(const k of [1,2,3,4,7,8,15,22])for(const budget of [0,100,250]){
 const m=calc({...p,hours:h,budget},items.map((r,i)=>({...r,limit:8,cost:25*i,effort:k+i})));
 assert(m.time+m.admin<=4*h&&m.spend<=budget);
 const w=splitWeeks(m);assert.equal(w.length,4);let total=0;
 for(const x of w){const length=x.reduce((a,b)=>a+b.piece,0);assert(length+m.admin/4<=h);total+=length}
 assert.equal(total,m.time);assert.equal(m.net,m.gross-m.fees-m.spend);count++
 }
 assert.equal(count,216)
});
test('target reached with minimum work',()=>assert.equal(calc({...p,goal:449},items).time,1));
test('net can be negative and counts unpaid hours',()=>assert.deepEqual(combine([{received:0,spent:35,hours:1},{received:20,spent:5,hours:1}]),{received:20,spent:40,hours:2,net:-20,rate:-10}));
test('brief carries just four fields',()=>assert.deepEqual(readBrief(handoff('books',100,3,2)),{id:'books',fee:100,hours:3,days:2}));
for(const s of ['FK1:books:10:1:0','FK1:books:10:5:6:extra','FK1:bad:20:5:3','FK1:ride:0:2:5','FK1:books:1e5:3:4','<script>','FK1:qa:-3:2:1','FK1:books:10:2.2:1'])test('reject '+s,()=>assert.throws(()=>readBrief(s)));
for(const x of paths)test('pack for '+x.id,()=>{
 const t=content(x.id,'Café','Sales').join(' ');assert(t.includes('Sales'));assert(briefText(x,'Café',123,5).includes('123'));assert(salesCopy(x,'Café','Sales',123,5).includes('Café'));assert(operations(x,{focus:'Sales'}).includes('Sales'));
});
for(const trip of [false,true])test('workbook archive '+trip,async()=>{
 const b=await workbook(trip,'=1+1','<sample & test>').arrayBuffer();const raw=new TextDecoder().decode(b);assert(raw.startsWith('PK'));assert(!raw.includes('<f>=1+1'));assert(raw.includes('&lt;sample &amp; test&gt;'));assert(raw.includes('SUM(G6:G105)'));assert(raw.includes(trip?'SUM(C6:C105)':'C105*D105'))
});

test('remote check excludes private input, deduplicates and rejects expired results',async()=>{
 const {localContracts}=await import('./public/remote.mjs');
 const j={companyName:'Example',title:'Tutor',locationRestrictions:['India'],expiryDate:Date.now()+100000,employmentType:'Contractor',applicationLink:'https://himalayas.app/companies/example/jobs/teacher'};
 global.fetch=async(url,opts)=>{
 assert.equal(url,'https://himalayas.app/jobs/api/search?country=IN&employment_type=Contractor&sort=recent');assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');assert.equal(opts.body,undefined);
 return Response.json({jobs:[j,j,{...j,expiryDate:1}]})};
 const r=await localContracts();assert.equal(r.checked,3);assert.equal(r.rows.length,1)
});
test('remote check rejects failed connection',async()=>{global.fetch=async()=>new Response('',{status:503});await assert.rejects((await import('./public/remote.mjs')).localContracts())});
