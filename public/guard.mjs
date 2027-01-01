function dateMs(x){return /^\d+$/.test(String(x))?Number(x)*(Number(x)<1e11?1000:1):Date.parse(x)}
function guard(x,now=Date.now()){
 try{
 const u=new URL(x.applicationLink), end=dateMs(x.expiryDate);
 if(u.protocol!=='https:'||u.hostname!=='himalayas.app'||u.username||u.password||u.port||!/^\/(jobs|companies)\//.test(u.pathname)||u.href.length>600||!Number.isFinite(end)||end>8640000000000000||end<=now)return;
 const regions=x.locationRestrictions;
 if(!Array.isArray(regions)||regions.length&&!regions.some(z=>/^(IN|India|worldwide|anywhere|APAC|Asia)$/i.test(z)))return;
 if(!/^contract(or)?$/i.test(x.employmentType))return;
 const title=x.title,company=x.companyName;
 if([title,company].some(v=>typeof v!=='string'||!v.trim()||v.length>150||/[<>]/.test(v)))return;
 if(/wire transfer|deposit required|pay to apply|guaranteed income|whatsapp|telegram|crypto deposit/i.test([title,x.description,company].join(' ')))return;
 return {id:'h:'+u.pathname,title,company,url:u.href,end,where:regions.length?'Check India eligibility':'Worldwide',pay:'Contract rate',cat:'Remote contracts',when:'Contract',live:true,detail:'India search result via Himalayas. Review hours, work authorisation and pay with the employer before applying.',risk:'Never pay a recruiter or share a bank OTP. Check the employer independently.',tags:Array.isArray(x.categories)?x.categories.filter(a=>typeof a==='string').slice(0,8).join(' ').slice(0,140):''}
 }catch{return}
}

export {guard};
