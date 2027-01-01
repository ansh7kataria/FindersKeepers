import {programs,train} from './model.mjs';
import {opportunities} from './opportunities.mjs';
const regions={delhi:'Delhi',mumbai:'Mumbai',bangalore:'Bengaluru',hyderabad:'Hyderabad',chennai:'Chennai',kolkata:'Kolkata',pune:'Pune',gurgaon:'Gurugram'};
const extras=[
 {id:'local',company:'GigHour',title:'Local hourly shifts',cat:'Local shifts',where:'On-site',when:'By shift',free:true,pay:'Rate per shift',url:'https://www.gighour.com/jobs',detail:'Look for shop, hospitality or event shifts. Check the full date, commute and shift length before applying.',risk:'There may be no openings nearby. Check cancellation terms first. A listing does not guarantee selection.',tags:'shops shop retail cashier store sales assistant events weekend student cafe hospitality helper shifts hourly'},
 {id:'sell',company:'Fiverr',title:'Sell a freelance service',cat:'Freelance',where:'Remote',when:'By project',pay:'Set your price',url:'https://www.fiverr.com/start_selling',detail:'Create a focused service from a computer. Describe one deliverable, a price, a deadline and a clear revision limit.',risk:'The seller generally receives 80% of the order price. Account approval and customer demand vary.',tags:'excel spreadsheets sql web python data entry accounting business writing translation hindi english designer marketing design edit video social media powerpoint digital freelance graphic'}
];
const instructions={
 local:'Check your city for an open shift and confirm its start time.',
 work:'Choose a funded project and check how many Connects you need before bidding.',
 sell:'Prepare one sample on a computer before creating your service listing.',
 test:'Filter projects by India and your device. Check the payout and testing window.',
 user:'Check if India sign-ups are open and if your device qualifies for the practice test.',
 ved:'Check subject openings and confirm the daily evening commitment.',
 prof:'Draft a tutor profile with one subject, your available slots and a lesson price.',
 stock:'Choose three original images and confirm you own commercial rights.',
 pre:'Review trial lesson commission before setting your rate.',
 porter:'Check local pickup coverage and vehicle documents in the partner app.',
 flex:'Check whether your postcode has delivery blocks in the Flex app.',
 blink:'Ask for the total joining fee and available delivery slots before committing.',
 swig:'Review local onboarding deductions before you sign up.',
 uber:'Check the driving licence, permit and insurance requirements for your city.'
};
const tags={flex:'Vehicle needed',porter:'Bike or scooter',work:'May cost to apply',sell:'Computer needed',test:'Mobile projects',user:'Mobile studies',prof:'Flexible hours',pre:'Trial fee applies',stock:'Original work',ved:'Daily commitment',swig:'Joining fee',blink:'Joining fee',uber:'Car needed',local:'Check availability'};
export const catalogue=[...opportunities,...extras,...programs].map(d=>({...d,badge:d.badge||tags[d.id],next:d.next||instructions[d.id]}));
const rankCategory=train(catalogue);
const normalize=v=>v.toLowerCase().replace(/[’]/g,"'").replace(/gurugram/g,'gurgaon').replace(/bengaluru/g,'bangalore').replace(/work from home|wfh/g,'remote').replace(/(?:can't|cannot|can not|couldn't|won't|don't|do not|dont|not interested in|not comfortable with|not good at|not able to)/g,'no').replace(/(?:₹|rs\.?)\s*/g,'₹').replace(/(\d),(\d)/g,'$1$2');
const catPatterns={
 Teaching:/\b(?:teach\w*|tutor\w*|tuition|lessons?|training|classes)\b/,
 Freelance:/\b(?:excel|spreadsheets?|power\s*bi|freelanc\w*|sql|python|design\w*|writing|content|translation|data|web|video|marketing|powerpoint|accounting|developer|editing)\b/,
 Testing:/\b(?:test\w*|qa|bug\w*|feedback|usability)\b/,
 Creative:/\b(?:phot\w*|camera|illustrat\w*|stock images?)\b/,
 Competitions:/\b(?:competitions?|contests?|hackathons?|quiz(?:zes)?|prizes?|ctfs?|idea challenges?|capture.the.flag)\b/,
 'Research studies':/\b(?:research stud(?:y|ies)|paid research|surveys?|research interviews?)\b/,
 Delivery:/\b(?:deliver\w*|rider|courier|bike|scooter|motorcycle|parcel\w*)\b/,
 Driving:/\b(?:driv\w*|car|taxi|cab)\b/,
 'Local shifts':/\b(?:shop|store|retail|helper|cashier|cafe|event\w*|waiter|shift\w*|restaurant)\b/
};
export function interpret(turns){
 const x={skip:[],interests:[],city:'',words:[],goal:0,hours:0};
 for(const turn of turns){
 const q=normalize(turn);
 const excluded=Array.from(q.matchAll(/\b(?:no|not|avoid|exclude|without)\s+([^.!?;]+)/g), m=>m[1])
  .flatMap(clause=>clause.split(/\s*,\s*|\s+(?:or|and)\s+/))
  .map(term=>term.replace(/^(?:and |or |any )+/, '').trim());
 if(excluded.some(term=>/^(?:upfront|joining) (?:fees?|costs?|charges?)$/.test(term)))x.free=true;
 if(excluded.some(term=>/^(?:commissions?|(?:hidden )?(?:platform|equipment) (?:fees?|costs?))$/.test(term)))x.noExtraCosts=true;
 if(excluded.some(term=>/^whatsapp(?: (?:groups?|channels?))?$/.test(term)))x.noWhatsApp=true;
 if(excluded.some(term=>/^sponsor(?: (?:accounts?|registration|signups?))$/.test(term)))x.noSponsorAccount=true;
 if(/\b(?:guaranteed (?:paid|payment|pay)|(?:guaranteed|confirmed) (?:\w+ ){0,3}(?:work|job|opening|shift)s?)\b/.test(q))x.confirmed=true;
 const cap=q.match(/\b(?:only|up to|at most|no more than|maximum(?: of)?)\s+(\d{1,3})\s*(minutes?|mins?|hours?|hrs?)\b|\b(\d{1,3})\s*(minutes?|mins?|hours?|hrs?)\s*(?:max|total)\b/);
 if(cap){const amount=cap[1]||cap[3], unit=cap[2]||cap[4];x.timeLimit=amount+' '+unit}
 if(/\bflexible time limit\b/.test(q))x.timeLimit='';
 if(/\bshow unverified leads\b/.test(q))x.confirmed=false;
 if(/\ballow other costs\b/.test(q))x.noExtraCosts=false;
 if(/\b(?:any work|anything|all types|anything else|something else)\b/.test(q)){x.interests=[];x.words=[];x.eventKinds=[];x.solo=false;x.aiResearch=false}
 const eventTypes=[['hackathon',/\bhackathons?\b/],['quiz',/\bquiz(?:zes)?\b/],['ctf',/\b(?:ctfs?|capture.the.flag)\b/],['idea',/\bidea (?:competitions?|contests?|challenges?)\b/]];
 const kinds=eventTypes.filter(([,re])=>re.test(q)).map(([kind])=>kind);
 if(kinds.length)x.eventKinds=kinds;
 if(/\b(?:any competition|all competitions|any contest)\b/.test(q))x.eventKinds=[];
 if(/\b(?:solo|individual|alone|without a team|no team|by myself)\b/.test(q))x.solo=true;
 if(/\b(?:teams? (?:ok|allowed|welcome)|allow teams?)\b/.test(q))x.solo=false;
 if(/\b(?:allow(?:s|ing)? (?:the use of )?ai|ai (?:is )?(?:allowed|permitted|accepted)|can use ai)\b/.test(q))x.aiResearch=true;
 if(/\b(?:any ai policy|all ai policies)\b/.test(q))x.aiResearch=false;
 if(/\b(?:remote|online|home based)\b/.test(q))x.mode='Remote';
 if(/\b(?:on[- ]?site|offline|nearby|near me|in person|local only|no remote)\b/.test(q))x.mode='On-site';
 if(/\b(?:either|any location|anywhere|both options)\b/.test(q))x.mode='';
 if(/\b(?:smartphone|mobile|phone|android|iphone|no laptop|no computer|no pc)\b/.test(q))x.phone=true;
 if(/\b(?:have (?:a )?(?:laptop|computer)|computer available|laptop too|with a laptop)\b/.test(q))x.phone=false;
 if(/\b(?:weekends?|saturdays?|sundays?)\b/.test(q))x.time='Weekends';
 if(/\b(?:weekdays?|monday to friday)\b/.test(q))x.time='Weekdays';
 if(/\b(?:evenings?|nights?|after \d{1,2}(?::\d\d)?\s*(?:pm)?|pm only)\b/.test(q))x.late=true;
 if(/\b(?:any time|anytime|flexible hours)\b/.test(q)){x.time='';x.late=false}
 if(/\b(?:no (?:fees?|upfront|investment|deposit|joining|money|pay|spend|want to (?:spend|invest|pay)|upfront cost)|zero (?:fees?|investment|upfront|budget)|without (?:paying|investment|(?:any )?(?:upfront |joining )?(?:fees?|costs?|charges?))|free to join|free registration)\b|₹0\b/.test(q))x.free=true;
 if(/fees? (?:are )?(?:ok|fine)|allow fees/.test(q))x.free=false;
 if(/e-?shram|government|govt/.test(q))x.registry=true;
 if(/all platforms/.test(q))x.registry=false;
 if(/\bno (?:vehicle|bike|car)|without (?:a )?(?:bike|vehicle|car)/.test(q))x.noVehicle=true;
 if(/\b(?:have|with|own) (?:a )?(?:bike|scooter|car|vehicle)/.test(q))x.noVehicle=false;
 if(/today|this week|urgent|immediately|same day|instant/.test(q)) x.urgent=true;
 if(/\b(?:no experience|beginner|student|new to|no skills|start from scratch|fresher)\b/.test(q))x.newbie=true;
 if(/\b(?:only speak|speak|know|fluent in) (?:hindi|english|tamil)|\b(?:hindi|english|tamil)\b/.test(q))x.language=true;
 for(const token of q.match(/[a-z]+/g)||[])if(Object.hasOwn(regions,token))x.city=token;
 const cash=q.match(/(?:₹|earn\s+|need\s+|target\s+|want\s+)(\d+(?:\.\d+)?)\s*(k\b)?(?!\d)/)||q.match(/\b(\d{3,7})\s*(k\b)?/);
 if(cash&&(+cash[1]>=100||cash[2]))x.goal=Math.round(+cash[1]*(cash[2]?1000:1));
 const hrs=q.match(/\b(\d{1,3})\s*(?:hours?|hrs?|h)\s*(?:a |per |each |\/)?(week\w*|day|daily)?/);
 if(hrs&&+hrs[1]<=168){x.hours=+hrs[1];x.period=['day','daily'].includes(hrs[2])?'day':hrs[2]?'week':'unspecified'}
 for(const [cat,re] of Object.entries(catPatterns)){
 if(!re.test(q))continue;
 const listedExclusion=excluded.some(term=>new RegExp("^(?:"+re.source+")$").test(term));
 const deny=new RegExp("(?:\\bno\\b|\\bnot\\b|never|avoid|except|exclude|without|hate|skip|stop|nothing involving|anything but|other than|unable to)(?:\\s+(?:want|interested|in|to|do|any|like|be|a|able|more|online|good|at|can|have|doing|of|for|as|with)){0,5}\\s+"+re.source).test(q);
 if(deny||listedExclusion){if(!x.skip.includes(cat))x.skip.push(cat);x.interests=x.interests.filter(c=>c!==cat)}
 else if(!x.skip.includes(cat)&&!x.interests.includes(cat))x.interests.push(cat)
 }
 if(/\b(?:actually|allow|include|open to)\b.*\b(?:teach|teaching|tutoring)\b/.test(q)&&!q.includes('no ')){x.skip=x.skip.filter(c=>c!=='Teaching');x.interests.push('Teaching')}
 x.words.push(...(q.match(/[a-z]{3,}/g)||[]));
 }
 if(x.skip.includes('Competitions')){x.eventKinds=[];x.solo=false;x.aiResearch=false}
 else if(x.aiResearch||x.eventKinds?.length||x.solo&&!x.interests.length){x.interests=['Competitions']}
 x.words=[...new Set(x.words)];return x
}
export function regional(d,city){
 return d.id==='local'&&regions[city]?{...d,url:'https://www.gighour.com/jobs/'+city,title:regions[city]+' hourly shifts',next:'Check the '+regions[city]+' board for a current opening and confirm its hours.'}:d
}
export function agent(turns,live=[],limit=3){
 const p=interpret(turns),city=regions[p.city],preference=rankCategory(p.words.join(' ')).category;
 const constraints=[...(p.eventKinds||[]).map(k=>({hackathon:'Hackathons',quiz:'Quizzes',ctf:'CTF',idea:'Idea contests'})[k]),p.solo&&'Solo entry',p.aiResearch&&'AI research permitted',city,p.mode,p.time,p.late&&'Evenings',p.phone&&'Phone available',p.free&&'Free registration',p.noExtraCosts&&'No extra costs',p.noWhatsApp&&'No WhatsApp',p.noSponsorAccount&&'No sponsor account',p.confirmed&&'Confirmed opportunity',p.timeLimit&&('Time limit '+p.timeLimit),p.registry&&'e-Shram only',p.noVehicle&&'No vehicle',p.hours&&p.hours+' h'+(p.period==='day'?'/day':p.period==='week'?'/week':''),...p.skip.map(c=>'Exclude '+c.toLowerCase())].filter(Boolean);
 let follow='',choices=[],note='';
 const ask=(question,options)=>{follow=question;choices=options};
 // The catalogue and feed do not verify bookings, total effort or all incidental costs.
 if(p.confirmed||p.timeLimit||p.noExtraCosts){
  const limits=[p.confirmed&&'an available opening or guaranteed payment',p.timeLimit&&'a fit within '+p.timeLimit,p.noExtraCosts&&'that commissions and equipment costs are absent'].filter(Boolean);
  const options=[p.confirmed&&'Show unverified leads',p.timeLimit&&'Flexible time limit',p.noExtraCosts&&'Allow other costs'].filter(Boolean);
  return {p,rows:[],constraints,note:'I can’t verify '+limits.join(' or ')+' from these sources.',follow:'Would you like to relax one of these requirements?',choices:options};
 }
 if(!p.interests.length&&!p.solo&&!p.mode&&!city&&!p.time&&!p.phone&&!p.late&&!p.newbie&&!p.language&&!p.registry&&!p.free&&!p.skip.length&&!p.urgent){
 ask('What kind of work would suit you?',['Work from home','Local shifts','Phone only','I have a bike']);
 return {p,rows:[],constraints,follow,choices,note:p.goal?'I’ll treat ₹'+p.goal.toLocaleString('en-IN')+' as your goal.':'I can help narrow down work in India.'}
 }
 const candidates=[...live,...catalogue].map(d=>regional(d,p.city)).map(d=>{
 const cat=d.cat,onsite=d.where==='On-site',vehicle=/Delivery|Driving/.test(cat);
 if(p.eventKinds?.length&&!p.eventKinds.includes(d.kind))return null;
 if(p.noWhatsApp&&d.requiresWhatsApp||p.noSponsorAccount&&d.requiresSponsorAccount)return null;
 if(p.solo&&d.solo!==true||p.aiResearch&&d.aiResearch!==true)return null;
 if(p.skip.includes(cat)||p.mode&&(p.mode==='Remote')===onsite||p.registry&&!d.registry||p.free&&!d.free||p.noVehicle&&vehicle)return null;
 if(p.phone&&!['local','test','user','porter','flex','blink','swig','uber'].includes(d.id))return null;
 if(d.id==='ved'&&(p.time||p.late||p.hours&&(p.period==='day'?p.hours<3:p.hours<21)))return null;
 if(p.urgent&&['user','stock','pre','prof','sell','work'].includes(d.id))return null;
 if(d.end&&d.end<=Date.now())return null;
 if(vehicle&&!p.interests.includes(cat)&&!p.registry)return null;
 const words=(d.title+' '+d.company+' '+d.tags).toLowerCase().split(/[^a-z]+/);
 const hits=p.words.filter(w=>words.includes(w)&&!['online','local','remote','work','project','student','app','from','available'].includes(w));
 if(d.live&&p.skip.some(c=>catPatterns[c].test(words.join(' '))))return null;
 if(p.interests.length&&!p.interests.includes(cat)&&!(d.live&&hits.length))return null;
 if(!p.interests.length&&!p.free&&!p.registry&&!d.live&&!['test','user','local','prof','sell'].includes(d.id))return null;
 if(!p.interests.length&&!p.free&&cat==='Teaching')return null;
 const score=(d.free?2:0)+hits.length*5+(preference===cat?3:0)+(p.phone&&cat==='Testing'?6:0)+(d.id==='local'&&city?8:0)+(p.newbie&&d.id==='local'?4:0)+(d.live?4:0)+(d.id==='porter'?1:0);
 const reason=d.id==='local'?(city?'City board for '+city+'.':'Look for a shift near you.'):p.phone&&cat==='Testing'?'Look for tests that accept your phone.':hits.length?'Matches '+hits.slice(0,3).join(' and ')+'.':onsite?'Confirm coverage in your postcode.':'An option you can explore from home.';
 return {...d,score,reason}
 }).filter(Boolean).sort((a,b)=>b.score-a.score);
 if(!p.interests.length&&p.free){
  const seen=new Set(),leaders=[],rest=[];
  for(const d of candidates){(seen.has(d.cat)?rest:leaders).push(d);seen.add(d.cat)}
  candidates.splice(0,candidates.length,...leaders,...rest);
 }
 const rows=candidates.slice(0,Math.min(12,Math.max(1,limit)));
 if(!rows.length){
 note='I couldn’t confirm a fit with all your requirements. I’ve kept them in place.';
 if(p.aiResearch)ask('Include options with other AI policies?',['Any AI policy']);
 else if(p.solo)ask('Include options that need teammates?',['Allow teams']);
 else if(p.free&&!p.registry)ask('Want to see options where a fee may apply?',['Allow fees']);
 else if(p.registry)ask('Would you consider independent providers too?',['All platforms']);
 else ask('What else would you consider?',['Any work','Any location']);
 }else{
 note=rows.some(r=>r.live)?'These are the closest results. Check each source before applying.':'These are places to check for work. I haven’t confirmed an open slot.';
 if(rows.every(r=>r.cat==='Competitions'))note=p.aiResearch?'AI assistance is limited to research and idea development. Check the original rules before using it.':'Check the entry rules and deadline. Prizes depend on winning.';
 if(p.urgent)note='I can’t confirm payment on your timeline. Check the shift date and payout terms before accepting.';
 else if(p.time||p.late)note='I can’t confirm exact hours. Check '+[p.time&&p.time.toLowerCase(),p.late&&'evenings'].filter(Boolean).join(' and ')+' with the provider before committing.';
 if(p.noWhatsApp||p.noSponsorAccount)note+=' Check the source for any account or channel requirements that are not listed here.';
 if(p.goal)note+=' I can’t verify that these will cover ₹'+p.goal.toLocaleString('en-IN')+'.';
 if(!city&&!p.mode&&rows.some(d=>d.where==='On-site'))ask('Which city, or would you prefer remote work?',['Gurugram','Pune','Remote only']);
 else if(!p.interests.length&&!p.phone&&!p.mode&&!p.registry)ask('What would you like to narrow down?',['Phone only','Remote only','Local shifts']);
 }
 if(p.city&&!rows.some(d=>d.id==='local')&&rows.some(d=>d.where==='On-site'))note+=' Coverage in '+city+' needs a provider check.';return {p,rows,constraints,note,follow,choices}
}
