const api='https://world-karaoke-connect.almondjoy11.chatgpt.site';
const home='https://cyberkjh36.github.io';
const p2Path='/neutinamu-song-search/p2wifi/';
export function proofOf(input){
 if(!input||typeof input.label!=='string'||!/^[5-8]$/.test(input.label)||
    typeof input.ticket!=='string'||!/^[a-f0-9]{64}$/.test(input.ticket))return null;
 return {label:input.label,ticket:input.ticket};
}
// Only read a known guest QR. Never follow a URL supplied by a camera.
export function readQR(raw){
 try{
  const url=new URL(raw);
  if(url.origin!==home||url.username||url.password)return null;
  const p2=[p2Path,p2Path+'index.html'].includes(url.pathname);
  if(!p2&&!['/remote/','/remote/index.html'].includes(url.pathname))return null;
  const query=url.searchParams,fields=new URLSearchParams(url.hash.slice(1));
  const labels=[...query.getAll('label'),...fields.getAll('label')];
  if(labels.length!==1||fields.getAll('ticket').length!==1||query.has('ticket')||
    query.has('room')||fields.has('room')||query.has('display')||query.has('manager'))return null;
  return proofOf({label:labels[0],ticket:fields.get('ticket')});
 }catch{return null}
}
export async function resolveEntry(proof,request=fetch){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
 try{
  if(proof!==null&&!proofOf(proof))return {error:'bad_qr'};
  const r=await request(api+'/api/remote-entry',{method:'POST',cache:'no-store',
   headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',referrerPolicy:'no-referrer',
   body:JSON.stringify(proofOf(proof)||{}),redirect:'error',signal:controller.signal});
  const data=await r.json();
  if(!r.ok||data.ok!==true)return {error:['bad_qr','venue_wifi'].includes(data.code)?data.code:'network'};
  if(!proof)return {scan:true};
  if(data.label!==proof.label)return {error:'bad_qr'};
  return {...proofOf(proof),world:typeof data.world==='string'&&/^[0-9]{8}$/.test(data.world)?data.world:null};
 }catch{return {error:'network'}}
 finally{clearTimeout(timer)}
}
export function destination(type,entry){
 const proof=proofOf(entry);
 if(!proof)return null;
 if(type==='world'&&typeof entry.world==='string'&&/^\d{8}$/.test(entry.world))return api+'/phone#'+entry.world;
 if(type==='p2')return p2Path+'index.html?entry=remote#'+new URLSearchParams(proof);
 return null;
}
