import {readQR} from './entry.mjs?v=2';
import {gate,choose} from './rooms.mjs?v=3';
const el=id=>document.getElementById(id);
const choices=[...document.querySelectorAll('[data-room]')];
let generation=0,promptEvent,printed=null,mode=null;
function show(id){
 for(const panel of document.querySelectorAll('[data-panel]'))panel.hidden=panel.id!==id;
 el('install').hidden=id!=='menu'||navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 el('help').hidden=true;
}
function reset(){
 generation++;
 mode=null;
 show('loading');
}
function readCard(){
 // Retain a valid printed card in this page only. A home launch starts fresh.
 printed=readQR(location.href);
 try{localStorage.removeItem('neuti:last-guest-qr:2')}catch{}
 if(location.hash||location.search)try{history.replaceState(null,'','/remote/')}catch{}
}
async function start(){
 reset();
 const current=generation;
 const allowed=await gate();
 if(current!==generation||document.hidden)return;
 show(allowed?'menu':'blocked');
}
function rooms(remote){
 generation++;
 mode=remote;
 el('rooms').dataset.mode=remote;
 el('title').textContent=remote==='world'?'월드가라오케':'P2 리모컨';
 el('status').textContent='';
 for(const b of choices){
  b.disabled=false;
  b.classList.toggle('scanned',printed?.label===b.dataset.room);
 }
 show('rooms');
}
async function connect(label){
 if(!mode||choices.some(button=>button.disabled))return;
 const current=++generation;
 for(const b of choices)b.disabled=true;
 el('status').textContent=label+'번방 연결 중…';
 const result=await choose(mode,label,printed);
 if(current!==generation||document.hidden)return;
 if(result.url){location.assign(result.url);return}
 if(result.error==='venue_wifi'){reset();show('blocked');return}
 for(const b of choices)b.disabled=false;
 el('status').textContent=result.error==='network'?'매장 Wi-Fi를 확인하고 다시 눌러 주세요.':label+'번방 연결을 확인하지 못했습니다. 직원에게 문의해 주세요.';
}
readCard();
window.addEventListener('hashchange',()=>{readCard();start()});
window.addEventListener('pageshow',()=>start());
window.addEventListener('pagehide',reset);
document.addEventListener('visibilitychange',()=>document.hidden?reset():start());
window.addEventListener('offline',()=>{reset();show('blocked')});
window.addEventListener('online',()=>start());
el('retry').onclick=()=>start();
el('world').onclick=()=>rooms('world');
el('p2').onclick=()=>rooms('p2');
el('back').onclick=()=>{generation++;mode=null;show('menu')};
for(const button of choices)button.onclick=()=>connect(button.dataset.room);
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event});
el('install').onclick=async()=>{
 el('help').hidden=false;
 if(promptEvent){
  const event=promptEvent;promptEvent=null;
  try{await event.prompt()}catch{}
 }
};
window.addEventListener('appinstalled',()=>{el('install').hidden=el('help').hidden=true});
