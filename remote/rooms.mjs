const origin='https://world-karaoke-connect.almondjoy11.chatgpt.site';
const validLabel=label=>typeof label==='string'&&/^[5-8]$/.test(label);
async function post(body,request){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
 try{
  const r=await request(origin+'/api/remote-entry',{
   method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},
   credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
   signal:controller.signal,body:JSON.stringify(body)
  });
  const data=await r.json();
  if(r.ok&&data?.ok===true)return data;
  return {error:['venue_wifi','bad_qr','unavailable'].includes(data?.code)?data.code:'network'};
 }catch{return {error:'network'}}
 finally{clearTimeout(timer)}
}
export async function gate(request=fetch){
 const result=await post({},request);
 return result.ok===true;
}
// Never substitute a saved room, scan another room's ticket or expose all PC codes.
export async function choose(remote,label,printed=null,request=fetch){
 if(!['world','p2'].includes(remote)||!validLabel(label))return {error:'unavailable'};
 const data=await post({op:remote,label},request);
 if(data.error)return data;
 if(data.label!==label)return {error:'unavailable'};
 if(remote==='world'){
  if(typeof data.world!=='string'||!/^\d{8}$/.test(data.world))return {error:'unavailable'};
  return {url:origin+'/phone?from=remote#'+data.world};
 }
 if(data.remote!=='p2')return {error:'unavailable'};
 const fields=new URLSearchParams({label});
 if(printed?.label===label&&typeof printed.ticket==='string'&&/^[a-f0-9]{64}$/.test(printed.ticket)){
  // Only the originally scanned card can retain its receipt/call privileges.
  fields.set('ticket',printed.ticket);
 }
 return {url:'/neutinamu-song-search/p2wifi/index.html?entry=remote#'+fields};
}
