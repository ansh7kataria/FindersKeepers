import {refine,groqStatus} from '../groq.mjs';
// Opt-in only: a single bounded API call using synthetic preferences and public candidates.
// This script never prints the credential, model reasoning, private notes or request payload.
const status=groqStatus();
if(!status.available){console.log('GROQ_LIVE_CHECK: key not configured');process.exitCode=1;}
else{
 const result=await refine(['I know Excel and SQL, remote only, no teaching']);
 if(result.mode==='groq'){console.log('GROQ_LIVE_CHECK: verified response; model='+result.model+'; eligible IDs='+result.ids.length);}
 else{console.log('GROQ_LIVE_CHECK: not verified; '+(result.error||result.message||'local fallback'));process.exitCode=1;}
}
