import {catalogue,agent,regional} from './discovery.mjs';
import {isActiveOpportunity} from './opportunities.mjs';
import {stages,publicLink,userListing,readShortlist,exportShortlist,mergeShortlist} from './tracker.mjs';
import {localContracts,parseContractFeed} from './remote.mjs';
import {workbook} from './product.mjs';
const speech=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
let rec=null;
function listen(){
 modal.close();
 try{
 const capture=new speech();rec=capture;capture.lang='en-IN';capture.interimResults=false;capture.continuous=false;
 let result='',error='';
 capture.onresult=e=>{result=e.results[0][0].transcript};
 capture.onerror=()=>{error='Voice input unavailable. Type your message instead.'};
 capture.onend=()=>{
 if(rec!==capture)return;rec=null;
 if(result)draft=(draft+' '+result).trim().slice(0,400);
 if(modal.open)modal.close();render();main.querySelector('textarea')?.focus();
 if(error||!result)notify(error||'No speech detected. Try again or type.');
 };
 capture.start();
 pop('Listening…','<p>Say what you’re looking for. Review your words before sending.</p>'+action('stop','Stop listening','secondary'));
 }catch{rec=null;notify('Please type your message. Voice input is unavailable.')}
}


const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg={mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3',chat:'M4 4h16a1 1 0 011 1v12H9l-6 4V5a1 1 0 011-1ZM7 9h10M7 13h6',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',save:'M5 3h14v18l-7-5-7 5Z',spark:'M10 3q0 9 8 10-8 1-8 9-1-8-8-9 7-1 8-10ZM19 2v6m-3-3h6',close:'M6 6l12 12M6 18 18 6',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',privacy:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6',sort:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'};
const icon=(k,n=18)=>'<svg width="'+n+'" height="'+n+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+svg[k]+'"/></svg>';
const action=(k,t,cls='text')=>'<button type="button" '+(k==='voice'?'aria-label="Dictate a message" title="Dictate a message" ':'')+'data-do="'+esc(k)+'" class="'+cls+'">'+t+'</button>';
const btn=(mode,t,ico)=>'<button type="button" data-go="'+mode+'" aria-pressed="'+(page===mode)+'">'+icon(ico)+t+'</button>';
const key='finders-review-shortlist-v3',modal=$('panel'),main=$('screen');
let page='chat',turns=[],live=[],saved=[],term='',mode='All',free=false,registered=false,draft='',waiting=false,feedMsg='',timer,shown=[],current=null,previous=null;
let expandedMatches=false,aiStatus=null,aiResult=null,aiBusy=false;
try{const data=JSON.parse(localStorage.getItem(key));if(Array.isArray(data))saved=readShortlist(data.slice(0,80),catalogue)}catch{}
const has=id=>saved.some(d=>d.id===id),all=()=>[...live.filter(d=>d.end>Date.now()),...catalogue.filter(d=>isActiveOpportunity(d))];
function notify(s){$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3000)}
function persist(s){try{localStorage.setItem(key,JSON.stringify(saved));notify(s)}catch{notify('Storage unavailable. Export your shortlist before closing.')}}
function header(){
 $('nav').innerHTML=btn('chat','My agent','chat')+btn('browse','Browse gigs','grid');
 $('saved').innerHTML=icon('save',19)+'Saved'+(saved.length?' <span class="count">'+saved.length+'</span>':'');
 $('saved').setAttribute('aria-pressed',String(page==='saved'))
}
function pop(title,body){
 $('panel').innerHTML='<div class="line"><h2 id="topic">'+esc(title)+'</h2><button aria-label="Close" class="close" data-do="close">'+icon('close',22)+'</button></div>'+body;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
const idButton=(op,d,t,cls)=>'<button type="button" data-'+op+'="'+esc(d.id)+'" class="'+cls+'">'+t+'</button>';
const identity=d=>'<div class="identity"><span class="logo l'+(d.company.length%5)+'">'+esc(d.company.match(/[A-Z]/g)?.slice(0,2).join('')||d.company[0])+'</span>'+esc(d.company)+'</div>';
const bookmark=d=>'<button type="button" class="save" data-save="'+esc(d.id)+'" aria-pressed="'+has(d.id)+'" aria-label="'+(has(d.id)?'Unsave ':'Save ')+esc(d.title)+'">'+icon('save',20)+'</button>';
function card(d){
 const warning=['blink','swig','pre','work'].includes(d.id);
 return '<article class="card"><div class="line top">'+identity(d)+bookmark(d)+'</div><h3>'+idButton('open',d,esc(d.title),'title')+'</h3><div class="tags"><span class="tag">'+esc(d.where)+'</span><span class="tag '+(warning||!isActiveOpportunity(d)?'warning':'')+'">'+esc(!isActiveOpportunity(d)?'Deadline passed':d.imported?'Imported · verify':d.live?'Contract listing':d.badge)+'</span>'+(d.solo?'<span class="tag">Solo eligible</span>':'')+(d.end&&isActiveOpportunity(d)?'<span class="tag">Until '+esc(new Date(d.end).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}))+' IST</span>':'')+(page==='saved'?'<span class="tag good">'+esc(d.stage||'Saved')+'</span>':'')+'</div><p>'+esc((d.reason?d.reason+' ':'')+(d.next||d.detail))+'</p><div class="line end"><strong>'+esc(d.pay)+'</strong><span>View details</span></div></article>'
}
const cards=a=>'<div class="grid">'+a.map(card).join('')+'</div>';
const chips=a=>'<div class="options">'+a.map(t=>'<button type="button" class="chip" data-say="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div>';
function box(first){
 const prompt=first?'Try “I know Excel, can work evenings and don’t want to teach.”':'Add a preference, like “Remote only”';
 return '<form class="composer" id="say"><textarea rows="'+(first?2:1)+'" maxlength="400" aria-label="Message your agent" placeholder="'+esc(prompt)+'" required>'+esc(draft)+'</textarea><div class="row"><span class="hint">'+icon('privacy',16)+'On-device matching</span><span class="actions compact">'+(speech?action("voice",icon("mic",20),"mic"):"")+'<button class="primary">'+icon('spark')+(first?'Find gigs':'Send')+'</button></span></div></form>'
}
const mark='<span class="orb">'+icon('spark',21)+'</span>';
function chat(){
 if(!turns.length)return '<div class="start"><div class="mark">'+mark+' Hi, I’m Sage</div><h1>Find a gig that <em>fits you.</em></h1><p class="sub">Tell me your skills, your schedule or what you’d like to earn.</p>'+box(true)+chips(['Solo hackathons','Remote, no upfront fees','Paid research'])+action('browse','Or browse all gigs yourself')+'</div>';
 const res=agent(turns,live,12);
 const ranked=aiResult?.key===JSON.stringify(turns)?aiResult:null;
 const eligible=ranked?agent(turns,[],12).rows:[];
 shown=ranked?ranked.ids.map(id=>eligible.find(d=>d.id===id)).filter(Boolean):res.rows.slice(0,expandedMatches?12:3);
 return '<section class="shell chat"><div class="line"><div class="brow">'+mark+' Sage</div>'+action('reset','New chat')+'</div>'+
 (turns.length>1?'<details class="turns"><summary>Earlier messages ('+(turns.length-1)+')</summary>'+turns.slice(0,-1).map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>':'')+
 '<div class="question">'+esc(turns.at(-1))+'</div><div class="answer" aria-live="polite"><p>'+esc(res.note)+'</p><div class="tags">'+res.constraints.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>'+
 (res.follow?'<h3>'+esc(res.follow)+'</h3>'+chips(res.choices):'')+'</div>'+box(false)+
 (ranked?'<p class="fine">Ranked using '+esc(ranked.model)+' from locally eligible source listings. No new opportunities generated.</p>':'')+(aiStatus?.available&&turns.length<=12&&res.rows.length>1?'<div class="msg">'+action('aiConsent',aiBusy?'AI ranking in progress…':'Refine with AI')+'<span class="fine">Optional · Sends preferences to Groq only with consent</span></div>':'')+(shown.length?cards(shown)+(!ranked&&res.rows.length>3?action('moreMatches',expandedMatches?'Show top 3':'Show all '+res.rows.length+' matches','secondary'):''):!res.p.phone&&res.p.interests.includes('Freelance')&&res.p.words.includes('excel')?'<p class="message">While you look, you can prepare a free Excel sample to show a client. '+action('standalone','Make a sample')+'</p>':'')+'<div class="line">'+action('browse','Browse all gigs')+action('info','How matching works')+'</div>'+sourceLine()+'</section>'
}
function results(){
 const words=term.toLowerCase().trim().split(/\s+/);
 shown=all().filter(d=>(!free||d.free)&&(!registered||d.registry)&&(mode==='All'||mode==='Solo contests'&&d.solo||mode===d.where||mode===d.cat||mode==='Remote'&&d.live||mode==='Contracts'&&d.live)&&words.every(w=>[d.company,d.title,d.cat,d.detail,d.tags,d.where,d.kind,d.solo?'solo individual':'',d.aiResearch?'AI research permitted':''].join(' ').toLowerCase().includes(w)));
 return '<div class="fine" aria-live="polite">'+shown.length+' '+(shown.length===1?'result':'results')+(free?' · Free registration':'')+(registered?' · e-Shram platforms':'')+'</div>'+(shown.length?cards(shown):'<div class="blank"><h3>No matches here</h3><p>Try fewer filters or a different search.</p>'+action('clear','Show all gigs','secondary')+'</div>')
}
function sourceLine(){
 return '<div class="msg"><span class="fine">'+esc(feedMsg||'Want current remote contracts?')+'</span>'+action('feed',waiting?'Checking…':'Check contracts')+'<span class="fine">via <a target="_blank" rel="noreferrer" href="https://himalayas.app/">Himalayas</a></span></div>'
}
function browse(){
 const cats=['All','Competitions','Research studies','Solo contests','Remote','On-site','Testing','Freelance','Teaching','Delivery','Driving','Creative','Local shifts',...(live.length?['Contracts']:[])];
 return '<section class="shell"><div class="heading"><h1>Browse gigs</h1>'+action('filters',icon('sort')+' Filters'+(free||registered?' ('+(Number(free)+Number(registered))+')':''),'secondary')+'</div><p class="sub">Explore cash-prize competitions, paid studies and earning programmes. Check the original terms before committing.</p>'+
 '<div class="search">'+icon('search',21)+'<input type="search" id="query" aria-label="Search all gigs" placeholder="Search by skill, company or type of work" value="'+esc(term)+'"></div><div class="filters">'+cats.map(t=>'<button data-filter="'+t+'" class="chip" aria-pressed="'+(mode===t)+'">'+t+'</button>').join('')+'</div>'+sourceLine()+'<div id="matches">'+results()+'</div></section>'
}
function shelf(){
 shown=saved;
 return '<section class="shell"><div class="heading"><h1>Saved gigs</h1>'+action('manage','Manage shortlist','secondary')+'</div><p class="sub">Track each saved gig, add notes and bring your own opportunity links.</p>'+(saved.length?cards(saved):'<div class="blank"><h2>Keep a gig for later</h2><p>Use the bookmark on a gig to save it here.</p>'+action('browse','Browse gigs','primary')+'</div>')+'</section>'
}
function render(){
 header();document.body.className=page==='chat'&&!turns.length?'welcome':'';
 main.innerHTML=page==='chat'?chat():page==='browse'?browse():shelf()
}
function go(next){
 if(rec){rec.abort();rec=null}if(modal.open)modal.close();page=next;render();window.scrollTo(0,0)
}
function submit(text){
 if(!text.trim()){notify('Tell me a skill or when you’re free.');return}
 expandedMatches=false;turns.push(text.trim().slice(0,400));draft='';aiResult=null;go('chat')
}
async function loadAiStatus(){
 if(location.hostname!=='127.0.0.1'||location.protocol!=='http:')return;
 try{const r=await fetch('/ai-status',{signal:AbortSignal.timeout(3000)});if(!r.ok)return;const data=await r.json();if(data.available===true&&typeof data.model==='string'){aiStatus=data;if(page==='chat'&&turns.length)render()}}catch{}
}
async function runAi(){
 if(aiBusy||!aiStatus?.available||turns.length>12)return;
 modal.close();aiBusy=true;const messages=[...turns],snapshot=JSON.stringify(messages);render();
 try{
  const r=await fetch('/ai-assist',{method:'POST',headers:{'Content-Type':'application/json','X-FK-Confirm':'yes'},body:JSON.stringify({turns:messages}),signal:AbortSignal.timeout(25000)}),data=await r.json();
  if(!r.ok)throw Error(typeof data.error==='string'?data.error:'AI ranking unavailable.');
  if(data.mode==='groq'&&Array.isArray(data.ids)&&data.ids.length<=3&&snapshot===JSON.stringify(turns)){aiResult={key:snapshot,ids:data.ids,model:data.model};notify('AI ranked the eligible options.')}else notify('Local matching retained.');
 }catch(error){notify(error.message||'AI unavailable. Local matching retained.')}finally{aiBusy=false;render()}
}
function toggle(id){
 const d=modal.open&&current?.id===id?current:shown.find(x=>x.id===id)||current;if(!d||d.id!==id)return;
 let msg='';
 if(has(id)){saved=saved.filter(i=>i.id!==id);msg='Removed from saved gigs'}
 else{if(saved.length>=80){notify('Shortlist is full. Remove an item first.');return}saved=[{...d,reason:'',stage:'Saved',note:''},...saved];msg='Saved on this device'}
 if(modal.open)modal.close();render();persist(msg)
}
function detail(d){
 if(!d)return;current=d;
 const expired=!isActiveOpportunity(d)||d.live&&!live.some(j=>j.id===d.id);
 const spreadsheet=['work','sell'].includes(d.id);
 let url=d.url;
 const excel=spreadsheet&&(/\bexcel|spreadsheet/i.test((page==='chat'?turns.join(' '):term)));
 if(excel&&d.id==='work')url='https://www.upwork.com/freelance-jobs/microsoft-excel/';
 if(d.id==='pre')url='https://preply.com/en/teach';
 if(d.id==='stock')url='https://contributor.stock.adobe.com/';
 const safe=/^https:\/\//.test(url)&&catalogue.some(t=>t.id===d.id&&new URL(t.url).hostname===new URL(url).hostname)||d.live&&/^https:\/\/himalayas\.app\//.test(url)||d.userAdded&&!!publicLink(url)||['https://preply.com/en/teach','https://contributor.stock.adobe.com/'].includes(url);
 const record=saved.find(x=>x.id===d.id);
 pop(d.title,identity(d)+'<p class="fine">'+(d.userAdded?'Your unverified link':d.imported?'Imported contract · Verify at Himalayas':d.live?'Contract from Himalayas':d.end?'Source-listed competition · Check current availability':d.id==='local'?'Local job board · Check shift availability':'Provider programme · Opening unconfirmed')+(d.checked?' · Source reviewed '+esc(d.checked):'')+'</p><p>'+esc(d.detail)+'</p>'+
 '<h3>Pay & requirements</h3><p>'+esc(d.pay)+' · '+esc(d.where)+' · '+esc(d.time||d.when)+'</p>'+(d.end?'<p>Deadline: '+esc(new Date(d.end).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}))+' IST</p>':'')+'<p class="notice">'+esc(d.risk)+'</p>'+
 (expired?'<p>This listing is expired or needs a fresh source check.</p>':'<h3>Next step</h3><p>'+esc(d.next||'Check dates and eligibility on the original listing.')+'</p>')+
 '<div class="actions">'+(safe?'<a class="primary" href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">'+(expired?'Recheck source':excel&&d.id==='work'?'View Excel projects':'Open '+esc(d.live?'Himalayas':d.company))+'</a>':'')+idButton('save',d,has(d.id)?'Unsave':'Save','secondary')+'</div>'+
 (spreadsheet?action('sample','Prepare an Excel work sample'):'')+
 (d.id==='local'?action('location','Choose your city'):'')+
 (record?'<h3>Your progress</h3><label class="field">Status<select id="stage">'+stages.map(t=>'<option'+(record.stage===t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><label class="field">Notes (private)<textarea id="trackNote" maxlength="400" rows="3">'+esc(record.note)+'</textarea></label>'+action('progress','Save progress','secondary'):'')+
 '<p class="fine">'+(d.registry?'The provider appears on the e-Shram platform list.':'Independent source.')+' Check terms directly. We never apply or pay for you.</p>')
}
function sample(){
 const pitch='I can build a sales tracker that shows revenue, costs and margins for each order. I’ve prepared a sample workbook. Could you share a non-sensitive example of the fields you need, your deadline and your budget?';
 pop('Excel work sample','<p>Show a potential customer how you track sales. The workbook includes 100 input rows and calculates totals and margins.</p><p>Try 2 units at ₹500 each with ₹200 in costs. Check for ₹800 net, then clear the example.</p>'+action('download','Download workbook','primary')+'<h3 class="titleline">Edit your introduction</h3><textarea class="draft" id="pitch" aria-label="Introduction">'+pitch+'</textarea><div class="line">'+action(current?'back':'close',current?'Back to gig':'Close')+action('copy','Copy text')+'</div>')
}
function startFeed(){
 if(waiting)return;
 pop('Check remote contracts?','<p>Request India contract listings from Himalayas. The request contains no chat, saved items or search text. A direct browser request exposes your IP to the provider.</p><p>Listings may have restrictions or fees. If the connection fails, the included programmes remain available.</p>'+action('fetch','Check now','primary')+'<details class="contract-file"><summary>Load a saved response instead</summary><p>Open the <a href="https://himalayas.app/jobs/api/search?country=IN&amp;employment_type=Contractor&amp;sort=recent" target="_blank" rel="noreferrer">Himalayas data feed</a>, save the JSON file and select it below. Only this file is read. Imported jobs are unverified and replace the session’s contract results. Save individual jobs to keep them.</p><label class="field">Choose JSON (3 MB max)<input type="file" id="contractFile" accept=".json,application/json"></label><p role="alert" id="contractError"></p></details>')
}
async function fetchNow(){
 if(waiting)return;modal.close();waiting=true;feedMsg='Checking for India contracts…';render();
 try{
 const data=location.protocol==='file:'||document.documentElement.dataset.local==='yes'?await localContracts():await fetch('/contracts',{signal:AbortSignal.timeout(16000)}).then(r=>r.json());
 if(data.ok===false||!Array.isArray(data.rows))throw Error();
 live=data.rows;feedMsg=live.length?live.length+' contract listings retrieved.':'No eligible contracts returned.'
 }catch{live=live.filter(d=>d.end>Date.now());feedMsg='Couldn’t refresh. '+(live.length?'Keeping previous results.':'Try a saved response under Check contracts.')}
 waiting=false;if(!live.length&&mode==='Contracts')mode='All';render();notify(feedMsg)
}
const controls={moreMatches:()=>{expandedMatches=!expandedMatches;render()},voice:()=>pop('Dictate a message','<p>Your browser may send audio to its speech service. Leave out private details. You can edit the text before you send it.</p>'+action('listen','Start microphone','primary')),listen:()=>listen(),stop:()=>{rec?.stop()},
 browse:()=>go('browse'),reset:()=>{turns=[];draft='';aiResult=null;go('chat')},
 aiConsent:()=>{if(aiBusy||!aiStatus?.available)return;pop('Refine with Groq?','<p>This sends your last 12 preference messages and public catalogue candidates to Groq. Your private notes, bookmarks and credentials are not included. API usage may count against your Groq quota or incur charges.</p><p>Do not continue if your messages contain personal or confidential information. The model can rank locally eligible choices; it cannot verify new listings, apply, pay or solve restricted contests.</p>'+action('runAi','Send and rank','primary'))},
 runAi,
 clear:()=>{mode='All';registered=free=false;term='';render()},
 clearSaved:()=>pop('Clear saved gigs?','<p>This removes your shortlist from this browser.</p>'+action('erase','Clear shortlist','primary')),
 manage:()=>pop('Manage shortlist','<p>Add an opportunity you found elsewhere, or move your shortlist to another browser with a backup.</p><div class="actions">'+action('addLink','Add link','primary')+action('exportSaved','Export backup','secondary')+'</div><label class="field">Import backup (adds missing items)<input type="file" id="backupFile" accept="application/json,.json"></label>'+(saved.length?action('clearSaved','Clear all saved gigs'):'')+'<p class="fine">Existing entries keep their notes and status. Only new links are added. Backups contain private notes.</p>'),
 addLink:()=>pop('Add opportunity link','<form id="addListing"><label class="field">Title<input id="linkTitle" maxlength="120" required></label><label class="field">HTTPS source URL<input id="linkUrl" type="url" maxlength="600" required></label><label class="field">Advertised reward (optional)<input id="linkPay" maxlength="80"></label><p class="fine">Your link will be marked unverified.</p><button class="primary">Add to shortlist</button></form>'),
 progress:()=>{const record=saved.find(x=>x.id===current?.id);if(!record)return;const stage=$('stage').value;if(!stages.includes(stage))return;record.stage=stage;record.note=$('trackNote').value.slice(0,400);modal.close();render();persist('Progress updated')},
 exportSaved:()=>{const a=document.createElement('a');a.download='FindersKeepers-shortlist.json';a.href=URL.createObjectURL(new Blob([exportShortlist(saved)],{type:'application/json'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
 erase:()=>{saved=[];try{localStorage.removeItem(key)}catch{}go('saved')},close:()=>{if(rec){rec.abort();rec=null}modal.close()},
 info:()=>pop('How it works','<p><b>My agent</b> matches preferences against our local catalogue using a small classifier and explicit constraints. Optional Groq reranking is available only in the local server edition with a configured key and your consent.</p><p><b>Browse gigs</b> shows eligible dated listings, provider programmes and job boards independently of your chat.</p><p>Listed competitions and research programme sources were reviewed on 31 December 2026; earlier provider data was reviewed on 30 December. Source terms may change. A programme is not a vacancy and a prize is not guaranteed income. Live contract checks are optional. The <a href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2220307" target="_blank" rel="noreferrer">e-Shram list</a> identifies platforms, not individual job approval.</p><p>Your chat stays in this tab until reset or reload. Saved items and notes stay in this browser; export a backup to move them. Never share a banking OTP.</p>'),
 filters:()=>pop('Filter gigs','<label class="check"><input id="noFee" type="checkbox" '+(free?'checked':'')+'>Confirmed free registration only</label><label class="check"><input type="checkbox" id="gov" '+(registered?'checked':'')+'>e-Shram listed platforms only</label><p class="fine">Registration does not cover commissions, fuel or equipment. A listed platform does not guarantee a job.</p>'+action('apply','Show results','primary')),
 apply:()=>{free=$('noFee').checked;registered=$('gov').checked;modal.close();render()},
 location:()=>pop('Choose a city','<p>Check the local board for available dates. Some cities may have no open shifts.</p><div class="options">'+['Delhi','Pune','Chennai','Gurugram','Mumbai','Bengaluru','Hyderabad','Kolkata'].map(c=>'<button class="chip" data-city="'+c+'">'+c+'</button>').join('')+action('back','Back')),
 feed:startFeed,fetch:fetchNow,sample,standalone:()=>{current=null;sample()},back:()=>detail(current),
 download:()=>{const a=document.createElement('a');a.download='Sales-Tracker.xlsx';a.href=URL.createObjectURL(workbook(false,'Sample','Sales tracker'));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
 copy:async()=>{const el=$('pitch');el.select();try{await navigator.clipboard.writeText(el.value);modal.querySelector('[data-do="copy"]').textContent='Copied'}catch{modal.querySelector('[data-do="copy"]').textContent='Text selected · copy manually'}}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset;
 if(a.go)go(a.go);else if(a.do)controls[a.do]();else if(a.say)submit(a.say);
 else if(a.save)toggle(a.save);else if(a.open)detail(shown.find(d=>d.id===a.open));
 else if(a.filter){mode=a.filter;render()}else if(a.city){detail(regional(catalogue.find(x=>x.id==='local'),a.city.toLowerCase().replace('gurugram','gurgaon').replace('bengaluru','bangalore')))}
});
document.addEventListener('input',e=>{
 if(e.target.id==='query'){term=e.target.value;$('matches').innerHTML=results()}
 if(e.target.form?.id==='say')draft=e.target.value
});
document.addEventListener('keydown',e=>{if(e.target.form?.id==='say'&&e.target.tagName==='TEXTAREA'&&e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();submit(e.target.value)}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='say')submit(e.target.querySelector('textarea').value);else if(e.target.id==='addListing'){try{const item=userListing({title:$('linkTitle').value,url:$('linkUrl').value,pay:$('linkPay').value});if(has(item.id))throw Error('This link is already saved.');if(saved.length>=80)throw Error('Shortlist is full. Remove an item first.');saved.unshift(item);go('saved');persist('Link added (unverified)')}catch(error){notify(error.message)}}});
document.addEventListener('change',async e=>{
 if(e.target.id==='contractFile'){
  const input=e.target,file=input.files?.[0];if(!file||waiting)return;
  input.disabled=true;waiting=true;
  try{
   if(file.size>3000000)throw Error('File size exceeds 3 MB.');
   const data=parseContractFeed(await file.text());
   if(!data.rows.length)throw Error('No eligible, unexpired contracts found. Your current listings are unchanged.');
   if(!modal.open||$('contractFile')!==input)return;
   live=data.rows.map(d=>({...d,imported:true}));mode='Contracts';free=false;registered=false;term='';
   feedMsg='Imported '+live.length+' of '+data.checked+' entries. Verify at Himalayas.';
   go('browse');notify(feedMsg);
  }catch(error){if($('contractError'))$('contractError').textContent=error instanceof SyntaxError||error instanceof TypeError?'Choose a valid Himalayas JSON response.':error.message;input.value=''}
  finally{input.disabled=false;waiting=false;render()}
  return;
 }
 if(e.target.id!=='backupFile')return;const file=e.target.files?.[0];if(!file)return;try{if(file.size>2000000)throw Error('Backup is too large.');const text=await file.text(),before=saved.length;saved=mergeShortlist(text,saved,catalogue);go('saved');persist('Added '+(saved.length-before)+' · Kept '+before+' existing entries')}catch(error){notify(error instanceof SyntaxError?'Invalid JSON backup. No changes made.':error.message);e.target.value=''}});
modal.addEventListener('cancel',()=>{if(rec){rec.abort();rec=null}});
modal.addEventListener('click',e=>{if(e.target!==modal)return;const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)controls.close()});
render();loadAiStatus();
