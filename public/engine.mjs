// A small, local catalogue of services. All prices below are editable examples.
export const paths=[
 ['books','Build a sales tracker','Excel','excel spreadsheets accounts business data sheets dashboard sql reports finance accounting python inventory analysis bookkeeping','work','A sales and expense workbook with a live summary and margin formulas.','workbook',950,3,'Review the formulas with two sample orders and clear them before delivery.'],
 ['coach','Teach a practical lesson','Tutoring','teach tutor teaching language hindi english excel lesson maths class students education training','prof','A lesson plan, practice sheet and answer guide for one learner.','lesson',450,1,'Teach a ten-minute trial and check whether the learner can do the task independently.'],
 ['qa','Test a customer journey','Testing','test testing app tester bugs site ux mobile feedback software android iphone qa website','test','A test plan and reusable findings log for a product you have permission to test.','test report',700,2,'Run the checklist against an authorised demo. Attach evidence before claiming a result.'],
 ['copy','Create a content pack','Writing','writing social copy marketing language english hindi content design digital creative posts editing freelance business brand designer','work','A five-post campaign for a small business, with captions and a publishing plan.','campaign',750,2,'Replace draft claims with verified product details and obtain approval for images.'],
 ['photo','Prepare a photo collection','Photography','camera photography photos photographer stock adobe images illustration design editing','stock','A shot list, release checklist and licensing register for an original collection.','collection',350,3,'Check consent, ownership and the provider’s licensing terms. A submission may never sell.'],
 ['ride','Deliver local orders','Delivery','bike scooter vehicle courier driving parcel rider local delivery deliver road two wheeler','porter','An editable trip ledger that deducts fuel and counts waiting time.','shift',450,3,'Confirm local availability, fuel costs, eligibility and insurance before a shift.']
].map(([id,title,cat,words,source,desc,unit,price,effort,tip])=>({id,title,cat,words,source,desc,unit,price,effort,tip}));
export const route=id=>paths.find(x=>x.id===id);
export const validInt=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
export function choose(p,log=[],skip=[]){
 const s=p.query.toLowerCase(), words=[...new Set(s.match(/[a-z0-9]+/g)||[])];
 const remote=p.remote||/\b(remote|home|online|no bike|without a bike)\b/.test(s);
 const rejectTeach=/\b(no teaching|avoid teaching|not teaching|won't teach|don't want to teach)\b/.test(s);
 const rejectRide=/\b(no delivery|avoid delivery|no driving|no vehicle|no scooter)\b/.test(s);
 return paths.filter(x=>!skip.includes(x.id)&&!(rejectTeach&&x.id==='coach')&&!(x.id==='ride'&&(remote||rejectRide||!p.vehicle))&&(!p.registry||x.id==='ride')).map(x=>{
  const hits=words.filter(t=>x.words.split(' ').includes(t));
  const past=log.filter(l=>l.id===x.id);
  const value=past.reduce((v,l)=>v+l.received-l.spent,0),hours=past.reduce((v,l)=>v+l.hours,0);
  const earned=hours?Math.round(value/hours):null;
  const score=hits.length*5+(p.mode==='Product'&&x.id==='books'?4:0)+(p.mode==='Service'&&['qa','coach','copy'].includes(x.id)?2:0)+(earned===null?0:Math.max(-3,Math.min(3,earned/150)))+(x.id==='photo'?-1:0);
  return {...x,hits,earned,score}
 }).filter(x=>x.hits.length||x.earned!==null||(!words.length&&x.id==='books')).sort((a,b)=>b.score-a.score)
}
export function defaults(x){
 return {id:x.id,price:x.price,effort:x.effort,limit:4,fee:0,cost:x.id==='ride'?100:0}
}
export function calc(p,items){
 // One four-week cycle. One hour per week is reserved for outreach/admin when possible.
 const total=p.hours*4,admin=Math.min(4,Math.floor(total*.25)),capacity=total-admin;
 const routes=items.map(x=>({...x,net:Math.floor(x.price*(100-x.fee)/100)-x.cost}));
 const score=(a,b)=>{
  const v=routes.map((r,i)=>({...r,count:i?b:a}));
  const sum=k=>v.reduce((s,r)=>s+r[k]*r.count,0);
  const gross=sum('price'), net=sum('net'), spend=sum('cost'), time=sum('effort');
  if(time>capacity||spend>p.budget||v.some(r=>r.count&&r.net<=0))return null;
  return {v,gross,net,spend,time,admin,total,goal:p.goal,required:Math.ceil(p.goal/capacity),fees:gross-spend-net,gap:Math.max(0,p.goal-net)}
 };
 let best=score(0,0);
 for(let a=0;a<=(routes[0]?.limit||0);a++)for(let b=0;b<=(routes[1]?.limit||0);b++){
 const c=score(a,b);if(!c)continue;
 if(c.gap<best.gap||c.gap===best.gap&&(c.time<best.time||c.time===best.time&&c.net>best.net))best=c;
 }
 return best
}
export function splitWeeks(plan){
 let t=0;const a=Array.from({length:4},()=>[]);
 const available=(plan.total-plan.admin)/4;
 for(const r of plan.v)for(let n=1;n<=r.count;n++){
 let left=r.effort;
 while(left>0){const k=Math.min(3,Math.floor(t/available)),piece=Math.min(left,(k+1)*available-t);
 if(piece<=0)throw Error('Time budget exceeded');
 a[k].push({id:r.id,n,piece});t+=piece;left-=piece}
 }
 return a
}
export function combine(records){
 let received=0,spent=0,hours=0;for(const r of records){received+=r.received;spent+=r.spent;hours+=r.hours}
 return {received,spent,hours,net:received-spent,rate:hours?Math.round((received-spent)/hours):0}
}
// Compact, explicit opt-in handoffs. No executable text or links are accepted.
export function handoff(id,fee,hours,days){
 if(!route(id)||!validInt(fee,1,1000000)||!validInt(hours,1,100)||!validInt(days,1,90))throw Error('Invalid terms');
 return ['FK1',id,fee,hours,days].join(':')
}
export function readBrief(raw){
 const [tag,id,a,b,c]=raw.trim().split(':');if(tag!=='FK1'||handoff(id,+a,+b,+c)!==raw.trim())throw Error('Invalid brief');
 return {id,fee:+a,hours:+b,days:+c}
}
export function briefText(x,client,price,days){
 return ['Proposal for '+client,'','I can prepare this for your review: '+x.desc,'','Scope: one '+x.unit+', one review and one revision.','Proposed price: INR '+price+' for the agreed scope.','First draft: within '+days+' days of receiving the agreed inputs.','','Please confirm the scope, price, deadline, acceptance criteria and payment date in writing before work begins. Please send only non-sensitive examples.'].join('\n')
}
export function content(id,client,focus){
 const topic=focus||'weekly sales',name=client||'Your business';
 const lead=name+'  /  '+topic;
 if(id==='coach')return [lead,'Lesson plan · 45 minutes','Outcome: explain '+topic+' and apply it without help.',
 '0–5 min | Ask for a recent example. What was hard to do?','5–15 min | Demonstrate one worked example and explain each decision.',
 '15–30 min | Ask the learner to reproduce the example with one value changed.','30–40 min | Independent practice. Compare the two results and explain the difference.','40–45 min | Ask the learner to show one error they can now catch.',
 /excel|sales|sheet|sum|data/i.test(topic)?'Practice: record three sales of ₹450, ₹280 and ₹570 in cells B2:B4. Use SUM to calculate revenue. Subtract expenses of ₹325.\nAnswer key: =SUM(B2:B4) returns ₹1,300. Net after expenses is ₹975. Change ₹280 to ₹300 and confirm the net rises to ₹995.':/hindi|english|language/i.test(topic)?'Practice: write a polite request for an update, a response and a follow-up.\nAnswer guide: look for a clear request, a concrete date, and a courteous ending. Example: Could you confirm the delivery date by Friday?':'Practice: explain '+topic+' to a beginner in three steps. Choose a second example and identify one assumption that changes.\nAnswer guide: award one point each for a clear goal, correct sequence, example and explanation of the change.'];
 if(id==='qa')return [lead,'Product review · unrun test cases','Test environment: __________   Device: __________   Date: __________','Use a test account and dummy data only. Stop before real purchases or submissions.',
 ...['Start '+topic+' from the main navigation | Next step is clear','Leave required input blank | A specific, readable correction appears','Complete the flow with sample data | Expected review screen appears once','Go back one screen | Entered data is preserved or removal is explained','Repeat at mobile width | Controls remain visible and reachable','Navigate by keyboard | Focus follows the visual sequence'].map((s,i)=>(i+1)+'. '+s+'\nActual: ______   Result: Untested   Evidence: ______'),
 'Findings: record expected versus observed behaviour, reproduction steps, impact and retest date.'];
 if(id==='copy')return [lead,'Five-post campaign · editable draft',
 ...['Monday · Introduce the offer\nCurious about '+topic+'? Tell '+name+' what you need and we’ll help you decide where to start.','Tuesday · Invite a conversation\nWhat’s the hardest part of choosing '+topic+'? Tell us which details you wish were easier to compare.','Wednesday · Teach\nBefore choosing '+topic+', ask what’s included, what costs extra and when you can expect it. Save this checklist for later.','Thursday · Answer a question\nWondering if '+topic+' fits your budget? Ask '+name+' for the full price and what it includes before you decide.','Friday · Follow up\nStill exploring '+topic+'? Send your top question to '+name+' and tell us what a good result looks like for you.'].map(s=>s+'\nVisual: __________   Approved by: __________'),
 'Measure enquiries, replies and orders separately. Obtain approval before publishing.'];
 if(id==='photo')return [lead,'Original photography brief','Create a coherent series featuring '+topic+'. Keep lighting and colour consistent.',
 ...['Wide establishing shot with generous copy space','Mid shot showing the subject in use','Close detail in soft side light','Overhead composition with a neutral background','Portrait crop with space for a title'].map((s,i)=>(i+1)+'. '+s+'\nFile: ______   Rights holder: ______   Release: ______'),
 'Confirm consent and commercial rights. Remove identifying metadata when appropriate. Keep original files and license records.'];
 return [lead,route(id).desc,'Enter costs as positive values. Leave unused rows empty. Verify the summary before relying on the workbook.']
}
