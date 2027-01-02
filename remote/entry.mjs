const origin='https://world-karaoke-connect.almondjoy11.chatgpt.site';
export async function checkWifi(request=fetch){
 // This read-only response is returned only after requireKaraokeWifi.
 // Never keep the song list or treat a previous success as authorization.
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),8000);
 try{
  const response=await request(origin+'/api/phone-favorites?country=ko&offset=0',{
   cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
  if(!response.ok)return false;
  const data=await response.json();
  return Array.isArray(data.items)&&typeof data.more==='boolean';
 }catch{return false}
 finally{clearTimeout(timer)}
}
export function destination(type,value){
 if(type==='world'&&/^[0-9]{8}$/.test(value))return origin+'/phone#'+value;
 if(type==='p2'&&/^[1235678]$/.test(value))return '/neutinamu-song-search/p2wifi/index.html?entry=remote#label='+value;
 throw Error('Invalid room');
}
