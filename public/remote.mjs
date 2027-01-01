import {guard} from './guard.mjs';
export async function localContracts(){
 const r=await fetch('https://himalayas.app/jobs/api/search?country=IN&employment_type=Contractor&sort=recent',{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error('Source offline');
 const body=await r.text();if(body.length>3000000)throw Error('Large response');
 return parseContractFeed(body);
}
export function parseContractFeed(body){
 if(typeof body!=='string'||body.length>3000000)throw Error('File size exceeds 3 MB.');
 const {jobs}=JSON.parse(body);
 if(!Array.isArray(jobs)||jobs.length>2000)throw Error('Expected a Himalayas jobs response.');
 const checked=jobs.map(x=>guard(x)).filter(Boolean);
 const rows=[...new Map(checked.map(x=>[x.id,x])).values()].slice(0,16);
 return {rows,checked:jobs.length};
}
