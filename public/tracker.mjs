// All shortlist data is local to this browser. Incoming backups are untrusted data.
export const stages=['Saved','Applied','Completed','Not pursuing'];
export function publicLink(value){
  if(typeof value!=='string'||value.length>600)return null;
  try {
    const u=new URL(value.trim());
    if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/^(localhost|\d+\.|\[)/i.test(u.hostname))return null;
    return u.href.length<=600?u.href:null;
  } catch {return null;}
}
const limited=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const progress=d=>({stage:stages.includes(d.stage)?d.stage:'Saved',note:limited(d.note,400)});
export function userListing(fields){
  const url=publicLink(fields.url),title=limited(fields.title,120);
  if(!url||!title)throw Error('Enter a title and a public HTTPS source link.');
  return {id:'user:'+url,title,company:new URL(url).hostname,cat:'My links',where:'Check source',when:'Unconfirmed',pay:limited(fields.pay,80)||'Check source',url,detail:'You added this link. Read the original details and verify eligibility, payment and dates.',risk:'Not reviewed by Finders Keepers. Never pay an intermediary or share banking credentials.',badge:'Unverified link',next:'Verify the source before applying.',tags:'user saved link',userAdded:true,...progress(fields)};
}
export function cleanSaved(d,known){
  if(!d||typeof d!=='object'||typeof d.id!=='string')return null;
  const base=known.find(x=>x.id===d.id);
  if(base){
    const copy={...base};
    if(base.id==='local'&&typeof d.url==='string'&&/^https:\/\/www\.gighour\.com\/jobs\/(?:delhi|mumbai|bangalore|hyderabad|chennai|kolkata|pune|gurgaon)$/.test(d.url)){
      copy.url=d.url;copy.title=limited(d.title,120)||base.title;copy.next=limited(d.next,240)||base.next;
    }
    return {...copy,...progress(d)};
  }
  if(d.userAdded===true){try{return userListing(d)}catch{return null}}
  if(d.live===true&&typeof d.url==='string'&&typeof d.title==='string'&&typeof d.company==='string'&&Number.isFinite(d.end)&&d.end>0&&d.end<=8640000000000000){
    const url=publicLink(d.url);if(!url)return null;
    const u=new URL(url);if(u.hostname!=='himalayas.app'||!/^\/(jobs|companies)\//.test(u.pathname)||d.id!=='h:'+u.pathname)return null;
    return {id:d.id,url,title:limited(d.title,150),company:limited(d.company,150),where:limited(d.where,60),pay:'Contract rate',cat:'Remote contracts',when:'Contract',live:true,imported:d.imported===true,end:d.end,detail:'Saved Himalayas contract. Recheck availability and eligibility on the original source.',risk:'Never pay a recruiter. Check employer independently.',tags:limited(d.tags,140),...progress(d)};
  }
  return null;
}
export function readShortlist(data,known,strict=false){
  if(!Array.isArray(data)||data.length>80)throw Error('Shortlist must contain at most 80 entries.');
  const cleaned=data.map(d=>cleanSaved(d,known));
  if(strict&&cleaned.some(d=>!d))throw Error('Backup contains an invalid opportunity. No data was changed.');
  return [...new Map(cleaned.filter(Boolean).map(d=>[d.id,d])).values()];
}
export function exportShortlist(saved){return JSON.stringify({format:'finders-keepers-shortlist',version:1,saved},null,2)}
export function mergeShortlist(text,saved,known){
  if(typeof text!=='string'||text.length>2000000)throw Error('Backup is too large.');
  const data=JSON.parse(text);
  if(!data||data.format!=='finders-keepers-shortlist'||data.version!==1)throw Error('Use a Finders Keepers shortlist backup.');
  const imported=readShortlist(data.saved,known,true);
  // Imported backups have no reliable edit timestamp. Local data wins collisions.
  const existing=new Set(saved.map(d=>d.id));
  const merged=[...saved,...imported.filter(d=>!existing.has(d.id))];
  if(merged.length>80)throw Error('Shortlist limit is 80. Remove some saved items before importing.');
  return merged;
}
