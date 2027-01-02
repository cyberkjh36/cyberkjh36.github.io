import {checkWifi,destination} from './entry.mjs';
const el=id=>document.getElementById(id);
let generation=0,promptEvent;
function show(id){
 for(const panel of document.querySelectorAll('[data-panel]'))panel.hidden=panel.id!==id;
 el('install').hidden=id!=='menu'||navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 el('help').hidden=true;
}
function reset(){
 generation++;
 el('code').value='';
 show('loading');
}
async function verify(url){
 reset();
 const id=generation;
 const ok=await checkWifi();
 if(id!==generation||document.hidden)return;
 if(!ok)return show('blocked');
 if(url)location.assign(url);
 else show('menu');
}
window.addEventListener('pageshow',()=>verify());
window.addEventListener('pagehide',reset);
document.addEventListener('visibilitychange',()=>document.hidden?reset():verify());
window.addEventListener('offline',()=>{reset();show('blocked')});
window.addEventListener('online',()=>verify());
navigator.connection?.addEventListener('change',()=>{if(!document.hidden&& !el('menu').hidden)verify()});
el('retry').onclick=()=>verify();
el('world').onclick=()=>{show('pair');el('code').focus()};
el('p2').onclick=()=>show('rooms');
for(const b of document.querySelectorAll('[data-back]'))b.onclick=()=>verify();
for(const b of document.querySelectorAll('[data-room]'))b.onclick=()=>verify(destination('p2',b.dataset.room));
el('pair').onsubmit=e=>{e.preventDefault();verify(destination('world',el('code').value))};
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event});
el('install').onclick=async()=>{
 el('help').hidden=false;
 if(promptEvent){
  const event=promptEvent;promptEvent=null;
  try{await event.prompt()}catch{}
 }
};
window.addEventListener('appinstalled',()=>{el('install').hidden=el('help').hidden=true});
