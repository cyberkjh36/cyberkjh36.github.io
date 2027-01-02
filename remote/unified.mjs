const fields=new URLSearchParams(location.hash.slice(1));
const label=fields.get('label');
if(!window.NeutiManager && new URLSearchParams(location.search).get('entry')==='remote'){
 const home=document.createElement('a');
 home.href='/remote/';
 if(/^[5-8]$/.test(label)&&/^[a-f0-9]{64}$/.test(fields.get('ticket')))home.hash=new URLSearchParams({label,ticket:fields.get('ticket')});
 home.textContent='‹ 리모컨 선택 · Change remote';
 home.style.cssText='display:block;text-align:center;padding:12px;background:#191b25;color:white;font-weight:bold';
 document.body.prepend(home);
}
