// Advice refers only to the supplied assumptions and actual self-reported records.
export function reviewPlan(m,records,jobs){
 const suggestions=[];
 if(m.gap>0&&m.time){
 const units=m.v.reduce((n,x)=>n+x.count,0);
 suggestions.push('At the same volume of '+units+' units, each would need to bring in an extra ₹'+Math.ceil(m.gap/units).toLocaleString('en-IN')+' net on average. Test willingness to pay with one client first.');
 const unused=m.total-m.admin-m.time;
 suggestions.push(unused?'You still have '+unused+' working hours. Check the sales caps and cost limit before adding work.':'Every available hour is allocated. More bookings alone won’t close this gap.');
 }else if(!m.time)suggestions.push('No work fits yet. Check your skills, budget and unit costs. Reject work that costs more than it pays.');
 else suggestions.push('Stress test the plan by cutting the maximum number of orders in half. Treat all prices as unconfirmed until a client agrees.');
 for(const x of m.v){
 const r=records.filter(t=>t.id===x.id);
 const h=r.reduce((n,t)=>n+t.hours,0),earned=r.reduce((n,t)=>n+t.received-t.spent,0);
 if(h>0&&earned/h<x.net/x.effort)suggestions.push('Your recorded rate for '+x.id+' is below the plan. Include unpaid revisions, costs and collection delays when adjusting your assumptions.');
 }
 const declined=jobs.filter(j=>j.status==='Declined').length;
 if(declined)suggestions.push('You recorded '+declined+' declined project(s). Offer a smaller paid pilot or try a different channel before committing more time.');
 return suggestions;
}
export function salesCopy(x,customer,topic,price,days){
 const value={
 books:'See how much is left after costs on every order. Enter quantity, price and expenses once and the workbook calculates gross sales, net income and margins.',
 ride:'Compare trips using take-home earnings per hour, with a place to capture waiting time and fuel costs.',
 qa:'Identify where customers get stuck. The plan covers normal use, input errors, keyboard access, small screens and a structured findings log.',
 coach:'Practise a real task in a guided lesson, then check your understanding with an independent exercise.',
 copy:'Build one working week of content around a single offer, from an introduction to a clear follow-up.',
 photo:'Plan an original photo series with a shot list and a register for permissions and licensing.'
 };
 return [topic+' | '+x.title,value[x.id],x.desc,'For '+customer+' · INR '+price+' per '+x.unit+' · '+days+' days after inputs are agreed.','Includes one revision. Please share a non-sensitive example and your desired outcome to confirm the scope.'].join('\n\n')
}
export function operations(x,j){
 return ['INTERNAL CHECKLIST · '+j.focus,'1. Confirm the scope, deadline, revision cap and fee in writing.','2. '+x.tip,'3. Check rights, spelling, numbers, file accessibility and customer approval.','4. Deliver through the agreed channel. Confirm receipt.','5. Record actual hours, money and expenses once payment arrives.','6. If the work falls through, record Declined and review your plan.','','FOLLOW-UP DRAFT','Did the '+j.focus+' draft meet the agreed requirements? Please flag any corrections or confirm acceptance and the expected payment date.'].join('\n')
}
