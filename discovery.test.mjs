import test from 'node:test';
import assert from 'node:assert/strict';
import {agent,catalogue} from './public/discovery.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
for(const phrase of ['I know Excel but cannot teach','I know Excel and do not want to teach','Excel, no teaching','Excel, avoid tutoring','I know Excel but I can’t teach','I work in Excel, I am not interested in teaching']){
 test(phrase,()=>{const a=agent([phrase]);assert(a.rows.length);assert(a.rows.every(x=>x.cat==='Freelance'));assert(a.p.skip.includes('Teaching'))})
}
test('asks a short clarification before guessing work from a number',()=>{const a=agent(['I want to earn ₹5,000']);assert.equal(a.p.goal,5000);assert(a.follow&&a.choices.length&&!a.rows.length)});
test('follow-up remembers amount and constraint',()=>{const r=agent(['I want to earn ₹5,000','Phone only','Remote only']);assert.equal(r.p.goal,5000);assert(r.rows.length&&r.rows.every(x=>x.cat==='Testing'))});
test('no teaching followed by remote preference',()=>{let r=agent(['I know Excel but cannot teach','Remote only']);assert(r.rows.length&&r.rows.every(x=>x.where==='Remote'&&x.cat!=='Teaching'))});
test('zero spend never suggests unknown charges',()=>{const r=agent(['Excel, no teaching','no upfront fees']);assert.equal(r.rows.length,0);assert(r.follow.includes('fee'))});
test('bike delivery with strict registration rule',()=>{assert.deepEqual(agent(['I have a bike','No fees']).rows.map(x=>x.id),['porter'])});
test('worker can ask after 7pm',()=>{let r=agent(['I work in a shop. Can I earn after 7pm?']);assert(r.rows.length);assert(r.note.includes('evenings'))});
test('Pune student only gets phone-compatible programmes',()=>{let r=agent(['I am a student in Pune, smartphone only, weekends']);assert.equal(r.rows.length,3);assert(r.rows.some(x=>x.url.endsWith('/pune')));assert(r.note.includes('weekends'));assert(!r.rows.some(x=>x.id==='ved'||x.id==='sell'))});
test('different cities and schedules',()=>{let a=agent(['I only work on Sundays in Delhi, I speak Hindi']),b=agent(['I work weekdays in Chennai, I speak Hindi']);assert.notEqual(a.rows[0].url,b.rows[0].url);assert.notEqual(a.note,b.note)});
test('urgent payment warning',()=>{const a=agent(['I have no experience and need cash this week']);assert(a.rows.length);assert(a.note.includes('payment'));assert(!a.rows.some(d=>d.id==='user'))});
test('structured registry flag respected',()=>{let r=agent(['e-shram only']);assert(r.rows.length&&r.rows.every(d=>d.registry))});
test('time conflict rules',()=>assert(!agent(['I want to teach on weekends']).rows.find(d=>d.id==='ved')));
test('no vehicle constraint',()=>assert(!agent(['I want work without a bike']).rows.some(x=>x.where==='On-site'&&x.id!=='local')));
test('joint exclusions retain the up-front fee filter and all named work exclusions',()=>{
 const result=agent(['No teaching, tutoring, or delivery. Remote only, no upfront fees.']);
 assert.deepEqual(result.p.skip,['Teaching','Delivery']);
 assert.equal(result.p.free,true);
 assert.equal(agent(['Excel, no teaching or upfront fees']).p.free,true);
});
test('Power BI alone maps to freelance work',()=>assert(agent(['I build Power BI reports']).rows.some(d=>d.cat==='Freelance')));
test('guaranteed payment and a confirmed opening require verification',()=>{
 for(const request of ['Guaranteed paid remote work this week, no contests','Confirmed Gurugram shift tonight with same-day payout']){
  const result=agent([request]);
  assert.equal(result.rows.length,0);
  assert.match(result.note,/available opening or guaranteed payment/);
 }
 assert(agent(['Confirmed Gurugram shift','Show unverified leads']).rows.length);
});
test('strict effort caps withhold unknown matches and can be relaxed explicitly',()=>{
 const request='Only 30 minutes total for remote solo contests';
 const result=agent([request]);
 assert.equal(result.rows.length,0);
 assert.match(result.note,/30 minutes/);
 assert.equal(agent(['Only 1 hour per week for remote solo hackathons']).rows.length,0);
 assert.equal(agent([request,'Flexible time limit']).p.timeLimit,'');
});
test('no commission or equipment cost is distinct from free registration',()=>{
 const result=agent(['Remote work without commissions or equipment costs']);
 assert.equal(result.p.noExtraCosts,true);
 assert.equal(result.rows.length,0);
 assert.match(result.note,/commissions and equipment costs/);
});
test('known required channels and sponsor accounts are excluded',()=>{
 const now=Date.now;
 try{
  Date.now=()=>Date.parse('2026-12-31T18:30:00+05:30');
  assert.deepEqual(agent(['Solo quiz, no WhatsApp']).rows,[]);
  assert.deepEqual(agent(['Solo hackathon, no sponsor account']).rows,[]);
  assert.equal(agent(['Only solo hackathons']).rows[0].id,'hackaxios-2027');
 }finally{Date.now=now}
});
const html=fs.readFileSync(process.env.REVIEW_FILE||'dist/FindersKeepers.html','utf8'),js=html.match(/<script>([\s\S]+)<\/script>/)[1];
function boot(store={},voice=false){
 const handlers={},nodes={};
 const n=id=>nodes[id]??={setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false},addEventListener(){},innerHTML:''};
 const ctx=vm.createContext({console,document:{body:{},getElementById:n,documentElement:{dataset:{local:'yes'}},addEventListener(k,f){handlers[k]=f}},location:{protocol:'file:'},window:{scrollTo(){}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},SpeechRecognition:voice?class {}:undefined,URL,setTimeout(){},clearTimeout(){}});
 const run=s=>vm.runInContext(s,ctx);run('Date.now=()=>Date.parse("2026-12-31T18:30:00+05:30")');run(js);
 return {n,run,click:dataset=>handlers.click({target:{closest:()=>({dataset})}}),text:()=>n('screen').innerHTML,handlers}
}
test('standalone contains all assets',()=>{assert(!/<script[^>]+src=|<link[^>]+stylesheet/.test(html));assert(!/url\(/i.test(html.match(/<style>([\s\S]+?)<\/style>/)[1]))});
test('two obvious routes, no income form',()=>{const b=boot();assert.equal(b.n('nav').innerHTML.match(/data-go/g).length,2);assert(b.text().includes('textarea'));assert(!b.text().includes('goalform'))});
test('voice only with supported browser and opt in',()=>{assert(!boot().text().includes('data-do="voice"'));const b=boot({},true);assert(b.text().includes('Dictate a message'));b.click({do:'voice'});assert(b.n('panel').innerHTML.includes('Start microphone'));assert.equal(b.run('rec'),null)});
test('browse all, filter, type, reset',()=>{const b=boot();b.click({go:'browse'});assert.equal(b.run('shown.length'),catalogue.length);b.click({filter:'Teaching'});assert(b.run('shown.every(x=>x.cat==="Teaching")'));b.handlers.input({target:{id:'query',value:'vedantu'}});assert.equal(b.run('shown.length'),1);b.click({do:'clear'});assert.equal(b.run('shown.length'),catalogue.length)});
test('conversation persists across modes without filtering browse',()=>{const b=boot();b.click({say:'I cannot teach, I know Excel'});b.click({say:'Remote only'});b.click({go:'browse'});assert(b.text().includes('Vedantu'));b.click({go:'chat'});assert(!b.text().includes('Vedantu'));assert(b.text().includes('Excel'));b.click({do:'reset'});assert.equal(b.run('turns.length'),0)});
test('open, save, reload, re-open and remove',()=>{const store={},b=boot(store);b.click({go:'browse'});b.click({open:'test'});assert(b.n('panel').innerHTML.includes('utest.com'));b.click({save:'test'});const c=boot(store);c.click({go:'saved'});assert(c.text().includes('uTest'));c.click({save:'test'});assert(c.text().includes('Keep a gig'))});
test('city selection keeps correct source in saved',()=>{const b=boot();b.click({go:'browse'});b.click({open:'local'});b.click({city:'Gurugram'});b.click({save:'local'});assert(b.run("saved[0].url.endsWith('/gurgaon')"))});
test('no arbitrary HTML from chat',()=>{const b=boot();b.click({say:'<img src=x onerror=alert(1)>'});assert(!b.text().includes('<img src='))});
test('no external call before confirmation',()=>{const b=boot();b.click({do:'feed'});assert(!b.run('waiting'));assert(b.n('panel').innerHTML.includes('Check now'))});
test('Excel sample still accessible when no confirmed provider',()=>{const b=boot();b.click({say:'Excel no fees and no teaching'});assert(b.text().includes('Make a sample'));b.click({do:'standalone'});assert(b.n('panel').innerHTML.includes('Download workbook'))});

test('a phone-only follow-up removes the workbook suggestion',()=>{const b=boot();b.click({say:'Excel but I cannot teach'});b.click({say:'I only have my phone'});assert(!b.text().includes('Make a sample'));assert(!b.text().includes('Computer needed'));b.click({say:'Any work'});assert(b.text().includes('uTest'))});

test('source listed prize details, save and persist progress across reload',()=>{const storage={},b=boot(storage);b.run('Date.now=()=>Date.parse("2026-12-31T18:30:00+05:30")');b.click({go:'browse'});b.click({filter:'Competitions'});assert(b.text().includes('The AI Quiz'));b.click({open:'ai-quiz-2027'});assert(b.n('panel').innerHTML.includes('Source reviewed 2026-12-31'));b.click({save:'ai-quiz-2027'});b.click({go:'saved'});b.click({open:'ai-quiz-2027'});b.n('stage').value='Applied';b.n('trackNote').value='Check source tomorrow';b.click({do:'progress'});const c=boot(storage);c.click({go:'saved'});assert(c.text().includes('Applied'));c.click({open:'ai-quiz-2027'});assert(c.n('panel').innerHTML.includes('Check source tomorrow'))});
test('manual link addition is unverified and survives reloading',()=>{const storage={},b=boot(storage);b.click({go:'saved'});b.click({do:'manage'});b.click({do:'addLink'});b.n('linkTitle').value='My gig';b.n('linkUrl').value='https://example.org/gig';b.n('linkPay').value='₹500';b.handlers.submit({preventDefault(){},target:{id:'addListing'}});assert(b.text().includes('My gig'));assert(b.text().includes('Unverified link'));const c=boot(storage);c.click({go:'saved'});assert(c.text().includes('My gig'))});

test('standalone import validates, deduplicates, saves and preserves a previous contract on failure',async()=>{
 const storage={},b=boot(storage);
 const job={applicationLink:'https://himalayas.app/jobs/fixture',title:'Analyst',companyName:'Sample',employmentType:'Contractor',locationRestrictions:['India'],expiryDate:'2027-02-01T00:00:00Z'};
 const load=async text=>{
  b.click({do:'feed'});const input=b.n('contractFile');input.id='contractFile';input.files=[{size:text.length,text:async()=>text}];
  await b.handlers.change({target:input})
 };
 await load(JSON.stringify({jobs:[job,job,{...job,applicationLink:'https://example.org/jobs/no'},{...job,expiryDate:'2020-02-01'},{...job,locationRestrictions:['US']},null]}));
 assert.equal(b.run('live.length'),1);assert(b.text().includes('Imported · verify'));assert.equal(b.run('mode'),'Contracts');
 b.click({save:'h:/jobs/fixture'});const c=boot(storage);c.click({go:'saved'});assert(c.text().includes('Imported · verify'));
 await load('{');assert(b.n('contractError').textContent.includes('valid'));assert.equal(b.run('live.length'),1);
 await load('{"jobs":[]}');assert(b.n('contractError').textContent.includes('unchanged'));assert.equal(b.run('live.length'),1);
 await b.run('fetchNow()');assert.equal(b.run('live.length'),1);assert(b.text().includes('Keeping previous results'));
});
test('standalone import of a stale backup preserves local notes through reload',async()=>{
 const storage={},b=boot(storage);b.click({go:'browse'});b.click({save:'hackaxios-2027'});
 const before=b.run('exportShortlist(saved)');b.click({go:'saved'});b.click({open:'hackaxios-2027'});
 b.n('stage').value='Applied';b.n('trackNote').value='Private test note';b.click({do:'progress'});
 await b.handlers.change({target:{id:'backupFile',files:[{size:before.length,text:async()=>before}]}});
 const c=boot(storage);assert.equal(c.run('saved[0].stage'),'Applied');assert.equal(c.run('saved[0].note'),'Private test note');
});
test('solo browse filter and agent agree on the same source flags',()=>{
 const b=boot();b.click({go:'browse'});b.click({filter:'Solo contests'});
 assert.equal(b.run('shown.length'),4);assert(b.run('shown.every(d=>d.solo)'));
 b.click({say:'Only solo hackathons'});assert.equal(b.run('shown.length'),1);assert(b.text().includes('HACKAXIOS'));assert(!b.text().includes('CODERRR'));
});
test('broad free query shows options across categories and expands to all seven',()=>{
 const b=boot();b.click({say:'Remote, no upfront fees'});
 assert.equal(b.run('shown.length'),3);assert.equal(b.run('new Set(shown.map(d=>d.cat)).size'),3);
 b.click({do:'moreMatches'});assert.equal(b.run('shown.length'),7);assert(b.run('shown.every(d=>d.free&&d.where==="Remote")'));
 b.click({do:'moreMatches'});assert.equal(b.run('shown.length'),3);
});
