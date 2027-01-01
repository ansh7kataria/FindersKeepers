import {test} from 'node:test';
import assert from 'node:assert/strict';
import {refine,modelChoice,groqStatus} from './groq.mjs';
const env={GROQ_API_KEY:'fixture-not-real-key'};
const turns=['Excel and SQL, remote only, no teaching'];
const response=ids=>Response.json({choices:[{message:{content:JSON.stringify({ids})}}]});
test('no key causes no network call',async()=>{const result=await refine(turns,{env:{},fetcher:()=>assert.fail('Network called')});assert.equal(result.status,503)});
test('model is allowlisted',()=>{assert.equal(modelChoice('arbitrary'),'openai/gpt-oss-20b');assert.equal(groqStatus({...env,FK_GROQ_MODEL:'openai/gpt-oss-120b'}).model,'openai/gpt-oss-120b')});
test('Groq sees only explicitly supplied preferences and locally eligible public candidates',async()=>{
 const result=await refine(turns,{env,fetcher:async(url,opts)=>{assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');assert.equal(opts.redirect,'error');assert.match(opts.headers.Authorization,/^Bearer /);const payload=JSON.parse(opts.body);assert.equal(payload.model,'openai/gpt-oss-20b');assert(payload.max_completion_tokens<=768);const user=JSON.parse(payload.messages[1].content);assert.deepEqual(user.preferences,turns);assert(user.candidates.every(x=>x.cat==='Freelance'&&x.where==='Remote'));return response(['sell','work'])}});
 assert.equal(result.mode,'groq');assert.deepEqual(result.ids,['sell','work']);assert(!JSON.stringify(result).includes(env.GROQ_API_KEY));
});
test('reject fabricated, duplicate or disallowed IDs without displaying model output',async()=>{
 for(const ids of [['made-up'],['ved'],['work','work']]){const result=await refine(turns,{env,fetcher:async()=>response(ids)});assert.equal(result.status,502);assert(!result.ids)}
});
test('malformed response, rate limit and network failure fall back cleanly',async()=>{
 for(const fetcher of [async()=>Response.json({choices:[]}),async()=>new Response('',{status:429}),async()=>{throw Error('network')}])assert.equal((await refine(turns,{env,fetcher})).status,502);
});
test('no network call if locally eligible candidate count is below two',async()=>{const result=await refine(['bike no fees'],{env,fetcher:()=>assert.fail('Network called')});assert.equal(result.mode,'local')});
test('invalid input is rejected before any external call',async()=>{for(const input of [[],['x'.repeat(401)],Array(13).fill('x'),null])assert.equal((await refine(input,{env,fetcher:()=>assert.fail('Network called')})).status,400)});
