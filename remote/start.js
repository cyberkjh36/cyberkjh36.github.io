import {destination,readQR,proofOf,resolveEntry} from './entry.mjs?v=2';
import {scanner} from './scanner.mjs?v=2';
const el=id=>document.getElementById(id);
const lastKey='neuti:last-guest-qr:2';
let generation=0,promptEvent,active=null,fresh=false,invalid=false;
const camera=scanner(el('preview'),el('notice'),value=>{
 active=value;fresh=true;invalid=false;verify();
});
function show(id){
 for(const panel of document.querySelectorAll('[data-panel]'))panel.hidden=panel.id!==id;
 el('install').hidden=!['menu','scan'].includes(id)||navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 el('help').hidden=true;
}
function readLast(){
 try{return proofOf(JSON.parse(localStorage.getItem(lastKey)))}catch{return null}
}
function forget(){
 try{localStorage.removeItem(lastKey)}catch{}
}
function stop(){
 generation++;camera.stop();show('loading');
}
function clearFragment(){
 try{history.replaceState(null,'','/remote/')}catch{}
}
function receive(){
 const explicit=!!(location.hash||location.search);
 if(explicit){
  active=readQR(location.href);invalid=!active;fresh=!!active;
  // Bad scans must never silently select a previously visited room.
  forget();clearFragment();
 }else if(!active&&!invalid)active=readLast();
 verify();
}
function scanPanel(){
 el('notice').textContent=invalid?'이 방의 통합 QR 또는 P2 QR을 다시 찍어 주세요.':'방에 있는 통합 QR 또는 P2 QR을 찍어 주세요. / Scan your room QR.';
 show('scan');
}
async function verify(action){
 stop();
 const id=generation,proof=active;
 const result=await resolveEntry(proof);
 if(id!==generation||document.hidden)return;
 if(result.error==='bad_qr'){
  forget();active=null;invalid=true;fresh=false;scanPanel();return;
 }
 if(result.error){
  el('problem').textContent=result.error==='venue_wifi'?'매장 Wi-Fi에 연결해 주세요':'매장 Wi-Fi 연결을 확인해 주세요';
  show('blocked');return;
 }
 if(!proof){scanPanel();return}
 // Save only the guest QR; the World code is always looked up again.
 try{localStorage.setItem(lastKey,JSON.stringify(proofOf(proof)))}catch{}
 const url=action&&destination(action,result);
 if(url){location.assign(url);return}
 el('room').textContent=(fresh?'':'지난 방문 · ')+proof.label+'번방';
 el('context').textContent=fresh?'리모컨을 선택하세요. / Choose your remote.':'같은 방이면 리모컨을 누르세요. 다른 방이라면 QR을 다시 찍어 주세요. / Different room? Scan again.';
 el('world').disabled=!result.world;
 el('unavailable').hidden=!!result.world;
 show('menu');
}
window.addEventListener('hashchange',receive);
window.addEventListener('pageshow',event=>{
 if(event.persisted){fresh=false;active=readLast()||active}
 receive();
});
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stop();return}
 if(location.hash||location.search){receive();return}
 const saved=readLast();
 if(saved&&!invalid&&saved.label!==active?.label){active=saved;fresh=false}
 verify();
});
window.addEventListener('offline',()=>{stop();show('blocked')});
window.addEventListener('online',()=>verify());
navigator.connection?.addEventListener('change',()=>{if(!document.hidden&&!el('menu').hidden)verify()});
el('retry').onclick=()=>verify();
el('world').onclick=()=>verify('world');
el('p2').onclick=()=>verify('p2');
el('another').onclick=()=>{
 stop();forget();active=null;invalid=false;fresh=false;scanPanel();camera.start();
};
el('camera').onclick=()=>camera.start();
el('photo').onchange=e=>{camera.photo(e.target.files[0]);e.target.value=''};
el('cancel').onclick=()=>{camera.stop();scanPanel()};
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event});
el('install').onclick=async()=>{
 el('help').hidden=false;
 if(promptEvent){
  const event=promptEvent;promptEvent=null;
  try{await event.prompt()}catch{}
 }
};
window.addEventListener('appinstalled',()=>{el('install').hidden=el('help').hidden=true});
