// Common QR has no printed ticket. Use the existing room-bound order page
// for confirmation. Never issue a call or synthesize a printed ticket here.
const label=new URLSearchParams(location.hash.slice(1)).get('label');
if(!window.NeutiManager && new URLSearchParams(location.search).get('entry')==='remote'){
 const home=document.createElement('a');
 home.href='/remote/';home.textContent='‹ 리모컨 선택 · Change remote';
 home.style.cssText='display:block;text-align:center;padding:12px;background:#191b25;color:white;font-weight:bold';
 document.body.prepend(home);
 const call=document.createElement('a');
 call.style.cssText='grid-column:1/-1;display:block;background:#941a33;color:white;padding:14px;border:2px solid #ff97aa;border-radius:14px;text-align:center;font-weight:bold';
 call.textContent='🔔 주문 화면에서 직원 호출 · Call staff';
 function sync(){
  const menu=document.getElementById('p2-dining');
  if(!menu||!/^[5-8]$/.test(label)||new URLSearchParams(menu.hash.slice(1)).get('label')!==label){
   call.remove();return;
  }
  if(call.href!==menu.href)call.href=menu.href;
  if(call.previousElementSibling!==menu)menu.after(call);
 }
 new MutationObserver(sync).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
 sync();
}
