const board=[
['ved','Vedantu','Online subject tutor','Teaching','Evenings','3 hrs/day','Per session','https://www.vedantu.com/become-a-teacher','Teach academic subjects online. Be consistently available for at least three hours daily between 4 and 10 pm IST.','Confirm the current subject intake and payment terms before committing.','maths mathematics physics chemistry science class school teach teacher teaching tuition students tutoring online hindi english'],
['flex','Amazon Flex','Package delivery partner','Delivery','Flexible','By block','Up to ₹140/hr','https://flex.amazon.in/','Pick delivery blocks in the app and deliver packages using your vehicle. Delhi is listed. Check availability for your exact postcode.','Provider estimate before expenses. Actual earnings and available blocks vary. Factor in fuel and insurance.','vehicle driving driver bike scooter courier parcel packages logistics road delivery deliver local delhi'],
['stock','Adobe Stock','Stock photographer','Creative','Flexible','Self-paced','33% royalty','https://helpx.adobe.com/in/stock/contributor/payments-earnings/royalties-pricing/royalty-rates-assets.html','Submit original photos, illustrations or vectors for licensing. Standard photo plans pay a share of the attributable price.','Some licences use flat rates. Sales are uncertain. Check copyright and model release rules.','photo photos design digital illustrator creative photographer photography camera pictures graphic illustration photoshop designer royalty'],
['porter','Porter','Two-wheeler courier','Delivery','Flexible','By trip','Per trip','https://porter.in/partners','Use your bike or scooter for local goods transport after vehicle and document checks.','Porter lists no registration fee. Confirm city coverage and deduct vehicle costs.','bike scooter two wheeler transport logistics courier parcels deliver delivery driver local'],
['prof','Superprof','Private online tutor','Teaching','Flexible','By lesson','Set your rate','https://www.superprof.co.in/tutor/','List a subject you know well, such as spreadsheets, spoken English or Hindi. Agree on lesson times directly with learners.','Posting a tutor ad is free. Check first-lesson and payment terms. Enquiries are not guaranteed.','excel spreadsheets data python coding computers hindi english teach classes tutor tutoring tuition maths piano'],
['test','uTest','App & website tester','Testing','Project','By cycle','Per test cycle','https://www.utest.com/projects','Look for India-eligible projects matching your devices and experience. Review the scope and payout before accepting an invitation.','Skip tests requiring payments, ID uploads or bank access. Only approved work qualifies for payment.','testing qa feedback apps software mobile smartphone tester app website bugs devices android iphone quality assurance'],
['blink','Blinkit','Grocery delivery partner','Delivery','Flexible','By slot','Per packet','https://blinkit.com/pages/delivery','Choose delivery slots subject to local demand and onboarding. Check vehicle eligibility and weekly payout details.','A one-time joining fee applies. Confirm it directly with Blinkit. Do not pay intermediaries.','groceries grocery bike riding local rider scooter delivery deliver courier'],
['pre','Preply','Online language tutor','Teaching','Flexible','By lesson','Set your rate','https://help.preply.com/en/articles/4171383-preply-commission-model','Create a teaching profile and offer one-to-one language lessons online. Check demand for your language.','Preply takes the full trial lesson fee and 18–33% on subsequent lessons.','hindi english online language languages teaching tutoring speaking students tutor conversation spanish'],
['swig','Swiggy','Food delivery partner','Delivery','Flexible','By order','Per order','https://ride.swiggy.com/en','Deliver food locally with a schedule based on available slots. Confirm coverage and the vehicle requirements for your city.','An onboarding fee applies. Check deductions and operating costs before signing up.','food orders bike delivery scooter rider local deliver bicycle'],
['work','Upwork','Freelance project work','Freelance','Project','By project','Client budget','https://www.upwork.com/i/how-it-works/freelancer/','Look for short contracts in spreadsheets, design, writing, development or analysis. Agree on scope and funded milestones.','Applying can cost Connects. Service fees may apply. Keep communication and payments on the platform.','excel spreadsheets sql data analysis analytics python software web developer design writing writer freelance freelance projects editing reports dashboard power bi marketing programming'],
['uber','Uber','Partner driver','Driving','Flexible','By trip','Per trip','https://www.uber.com/in/en/drive/','Drive with an eligible car. Verify local requirements for driving licences, permits, registration and insurance.','Deduct platform fees, fuel, vehicle rental and maintenance from gross fares.','car cab taxi rides driving driver passenger transport local vehicle'],
['user','UserTesting','Product feedback contributor','Testing','Project','By study','Per study','https://www.usertesting.com/get-paid-to-test/make-money-online','Test digital products and explain your experience aloud. Check whether sign-ups are currently open in India.','Participation depends on screening. Confirm payout method and close personal tabs before screen recording.','mobile tests feedback testing tester website reviews usability app computer user research english audio']
];
export const programs=board.map(([id,company,title,cat,when,time,pay,url,detail,risk,tags])=>({id,company,title,cat,when,time,pay,url,detail,risk,tags,where:['Delivery','Driving'].includes(cat)?'On-site':'Remote',registry:['flex','porter','blink','swig','uber'].includes(id),free:['prof','porter'].includes(id)}));
const tokenize=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[];
// A multinomial Naive Bayes classifier fitted locally from labelled programme features.
// Relative log likelihoods omit unknown terms and apply Laplace smoothing.
export function train(data){
 const counts={},vocab=new Set,byClass={};
 for(const d of data){
 const a=counts[d.cat]??=new Map();
 for(const w of tokenize(d.tags+' '+d.title+' '+d.cat+' '+d.company)){
 vocab.add(w);a.set(w,(a.get(w)||0)+1);byClass[d.cat]=(byClass[d.cat]||0)+1
 }}
 return q=>{let terms=[...new Set(tokenize(q).filter(t=>vocab.has(t)))];
 const scores=Object.entries(counts).map(([c,a])=>[c,terms.reduce((n,t)=>n+Math.log(((a.get(t)||0)+1)/(byClass[c]+vocab.size)),0)]).sort((a,b)=>b[1]-a[1]);
 return {terms,category:terms.length?scores[0][0]:''}}
}
export function match(data,q,f={},saved={}){
 const query=q.toLowerCase(),remote=/\b(remote|online|home|wfh|no vehicle|no bike|without a bike)\b/.test(query);
 const free=/\b(no (?:upfront|investment|joining|fee)|zero (?:investment|fee)|without investment|free to join|no fees|no charges|avoid fees|zero upfront|no money upfront|invest money upfront)/.test(query);
 const flexible=/weekends? only|only weekends?|[12] (?:hour|hr)s? (?:a day|daily)/.test(query);
 const {terms,category}=train(programs)(q);
 const list=data.filter(d=>(!d.end||d.end>Date.now())&&(!f.cat||d.cat===f.cat)&&(!(f.remote||remote)||d.where!=='On-site')&&(!f.local||d.where==='On-site')&&(!(free||f.free)||d.free)&&(!flexible||d.id!=='ved')&&(!f.registry||d.registry)&&(!f.live||d.live));
 const rank=list.map(d=>{
 const words=new Set(tokenize([d.title,d.tags,d.company,d.cat].join(' ')));
 const hits=terms.filter(w=>words.has(w));
 const relevant=tokenize(query).filter(w=>w.length>2&&words.has(w));
 const boost=Object.values(saved).some(x=>x.cat===d.cat&&x.id!==d.id&&x.stage!=='Closed');
 const score=(d.id==="ved"&&/teach online/.test(query)?2:0)+hits.length*5+(d.cat===category?2:0)+Number(boost)+Number(!!d.live)+relevant.length*2+(/evening/.test(query)&&d.when==='Evenings'?3:0);
 return {...d,hits:[...new Set([...hits,...relevant])],score,boost}
 }).sort((a,b)=>b.score-a.score);
 return {rank,category,remote,free,flexible,terms}
}
