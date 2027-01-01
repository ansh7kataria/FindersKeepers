import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue,agent} from './public/discovery.mjs';
import {opportunities,isActiveOpportunity} from './public/opportunities.mjs';
import {publicLink,userListing,readShortlist,exportShortlist,mergeShortlist} from './public/tracker.mjs';

test('new dated entries have unique IDs, checked date, source and prize qualification',()=>{
  assert.equal(new Set(catalogue.map(x=>x.id)).size,catalogue.length);
  for(const d of opportunities){assert(publicLink(d.url));assert.equal(d.checked,'2026-12-31');assert(d.risk.length>20);if(d.end){assert(isActiveOpportunity(d,Date.parse('2026-12-31T18:30:00+05:30')));assert(!isActiveOpportunity(d,d.end))}}
});
test('competition matcher respects no fee and remote constraints',t=>{
  t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-31T18:30:00+05:30')});
  const result=agent(['I want online hackathons and competitions, no upfront fee']);assert(result.rows.length);assert(result.rows.every(x=>x.cat==='Competitions'&&x.free&&x.where==='Remote'));
});
test('source links cannot execute scripts or send credentials',()=>{
  for(const link of ['javascript:alert(1)','http://example.com','https://a:b@example.com','https://localhost/test','https://127.0.0.1/','https://example.com:1234'])assert.equal(publicLink(link),null);
  assert(publicLink('https://example.org/offer'));
});
test('user entries are clearly unverified and never marked free',()=>{
  const d=userListing({title:'My link',url:'https://example.org/gig',pay:'₹500',verified:true,free:true});assert(d.userAdded);assert.equal(d.badge,'Unverified link');assert(!d.free);assert.equal(d.stage,'Saved');
});
test('notes, progress and custom links round-trip, without changing catalogue',()=>{
  const original={...catalogue[0],stage:'Applied',note:'Follow up Monday'};
  const mine=userListing({title:'My link',url:'https://example.org/side',stage:'Completed',note:'Done'});
  const merged=mergeShortlist(exportShortlist([original,mine]),[],catalogue);
  assert.equal(merged.length,2);assert.equal(merged[0].note,'Follow up Monday');assert.equal(merged[0].stage,'Applied');assert.equal(merged[1].stage,'Completed');assert.equal(catalogue[0].stage,undefined);
});
test('import cannot replace trusted source URLs, HTML or false prize claims',()=>{
  const entry={...catalogue[0],title:'fake',url:'https://evil.example/offer',pay:'guaranteed ₹1 crore',stage:'Applied'};
  const [r]=readShortlist([entry],catalogue,true);assert.equal(r.url,catalogue[0].url);assert.equal(r.title,catalogue[0].title);assert.equal(r.pay,catalogue[0].pay);assert.equal(r.stage,'Applied');
});
test('invalid imported backup is rejected without mutation',()=>{
  const existing=[{...catalogue[0]}];
  for(const s of ['not json','{}',JSON.stringify({format:'finders-keepers-shortlist',version:1,saved:[{id:'bogus'}]})])assert.throws(()=>mergeShortlist(s,existing,catalogue));
  assert.equal(existing.length,1);
});
test('deduplicates existing and imported entries',()=>{
  const d={...catalogue[0],stage:'Applied'};
  assert.equal(mergeShortlist(exportShortlist([d,d]),[d],catalogue).length,1);
});

function matchAtRelease(t,q){
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-31T20:30:00+05:30')});
 return agent(Array.isArray(q)?q:[q],[],12).rows;
}
test('solo hackathons exclude quiz, CTF and ambiguous team requirements',t=>{
 assert.deepEqual(matchAtRelease(t,'I am a working professional, only solo hackathons').map(x=>x.id),['hackaxios-2027']);
});
test('quizzes exclude other competitions',t=>{
 assert.deepEqual(matchAtRelease(t,'I only want quizzes').map(x=>x.id),['ai-quiz-2027']);
});
test('AI permission requires explicit source evidence',t=>{
 const rows=matchAtRelease(t,'only competitions that allow AI');assert.deepEqual(rows.map(x=>x.id),['skillinf-2027']);assert(rows[0].risk.includes('research'));
});
test('solo follow-up and filter reset',t=>{
 assert.deepEqual(matchAtRelease(t,['hackathons','solo only']).map(x=>x.id),['hackaxios-2027']);
 assert(agent(['hackathons','solo only','allow teams']).rows.some(x=>x.id==='coderrr-2027'));
 assert(agent(['hackathons','solo only','any work','remote only']).rows.some(x=>x.cat!=='Competitions'));
});
test('fee-free remote broad query returns all known matches within limit',t=>{
 const expected=catalogue.filter(d=>d.where==='Remote'&&d.free).map(d=>d.id).sort();
 assert.deepEqual(matchAtRelease(t,'Remote only, no upfront fee').map(d=>d.id).sort(),expected);
 for(const phrase of ['remote work without upfront fees','remote, free registration','remote only, no fees']){
 assert.deepEqual(agent([phrase],[],12).rows.map(d=>d.id).sort(),expected);
 }
});
test('stale imports preserve local progress and notes and add missing rows',()=>{
 const recent={...catalogue[0],stage:'Applied',note:'Follow up Friday'};
 const old={...catalogue[0],stage:'Saved',note:''};
 const incoming=exportShortlist([old,catalogue[1]]);
 const joined=mergeShortlist(incoming,[recent],catalogue);
 assert.equal(joined.length,2);assert.equal(joined[0].note,recent.note);assert.equal(joined[0].stage,'Applied');
 assert.deepEqual(mergeShortlist(incoming,joined,catalogue),joined);
});
test('long URL validation remains consistent after encoding',()=>{
 assert(!publicLink('https://example.com/'+'🌊'.repeat(100)));
});
