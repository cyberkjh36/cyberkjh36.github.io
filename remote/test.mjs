import test from 'node:test';
import assert from 'node:assert/strict';
import {destination,readQR,resolveEntry} from './entry.mjs';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const origin='https://cyberkjh36.github.io';
const legacy=origin+'/neutinamu-song-search/p2wifi/index.html';
const bridge=readFileSync(new URL('../neutinamu-song-search/p2wifi/wifi-bridge.js',import.meta.url),'utf8');
function redirect(raw,manager=false){
 const location=new URL(raw);
 let href=null;location.replace=value=>href=value;
 const code=bridge.slice(0,bridge.indexOf('const managerTools'))+'})();';
 runInNewContext(code,{location,window:{NeutiManager:manager},URL,URLSearchParams});
 return href;
}
for(const label of '5678')test('printed card, menu, direct P2 + World in room '+label,async()=>{
 const ticket=label.repeat(64),qr=legacy+'?label='+label+'#ticket='+ticket;
 const proof=readQR(qr);
 assert.deepEqual(proof,{label,ticket});
 assert.equal(redirect(qr),'/remote/#label='+label+'&ticket='+ticket);
 assert.deepEqual(readQR(origin+redirect(qr)),proof);
 assert.equal(redirect(qr,true),null);
 assert.equal(redirect(qr.replace('?','?display=pc&')),null);
 const world='0001000'+label;
 const entry=await resolveEntry(proof,async(url,opts)=>{
  assert.equal(opts.cache,'no-store');
  assert.deepEqual(JSON.parse(opts.body),proof);
  assert.ok(!url.includes(ticket));
  return Response.json({ok:true,label,world});
 });
 const p2=origin+destination('p2',entry);
 assert.equal(p2,legacy+'?entry=remote#label='+label+'&ticket='+ticket);
 assert.deepEqual(readQR(p2),proof);
 assert.equal(redirect(p2),null);
 assert.equal(destination('world',entry),'https://world-karaoke-connect.almondjoy11.chatgpt.site/phone#'+world);
 assert.equal(destination('world',{...entry,world:null}),null);
});
test('wrong room, invalid QR or missing ticket has no fallback',async()=>{
 const qr=origin+'/remote/#label=5&ticket='+'a'.repeat(64);
 for(const bad of [legacy+'?label=6',qr.replace(origin,'https://example.org'),qr+'&label=6',qr+'&room=12345678',qr.slice(0,-1),qr.replace('label=5','label=4')])assert.equal(readQR(bad),null);
 const mismatch=await resolveEntry(readQR(qr),async()=>Response.json({ok:true,label:'7',world:'12345678'}));
 assert.equal(mismatch.error,'bad_qr');
 for(const type of ['p2','world'])assert.equal(destination(type,mismatch),null);
});
test('denial, offline and invalid server reply cannot launch',async()=>{
 const proof={label:'5',ticket:'5'.repeat(64)};
 for(const mock of [()=>Response.json({ok:false,code:'venue_wifi'},{status:403}),()=>Response.json({}),()=>{throw Error()}]){
  const response=await resolveEntry(proof,mock);
  for(const type of ['p2','world'])assert.equal(destination(type,response),null);
 }
});
test('room selection contains four buttons, no code field',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/id="code"|inputmode="numeric"|<input/);
 assert.deepEqual([...html.matchAll(/data-room="(.)"/g)].map(m=>m[1]),[...'5678']);
 assert.match(html,/id="world"/);assert.match(html,/id="p2"/);
});
import {choose,gate} from './rooms.mjs';
const fakeServer=async(url,options)=>{
 assert.equal(url,'https://world-karaoke-connect.almondjoy11.chatgpt.site/api/remote-entry');
 assert.equal(options.cache,'no-store');
 const {op,label}=JSON.parse(options.body);
 if(!op)return Response.json({ok:true});
 if(op==='world')return Response.json({ok:true,label,world:'1234000'+label});
 return Response.json({ok:true,label,remote:'p2'});
};
for(const label of '5678')test('common QR buttons open only selected host, room '+label,async()=>{
 assert.equal(await gate(fakeServer),true);
 const wk=await choose('world',label,null,fakeServer);
 assert.equal(wk.url,'https://world-karaoke-connect.almondjoy11.chatgpt.site/phone?from=remote#1234000'+label);
 const p2=await choose('p2',label,null,fakeServer);
 assert.equal(origin+p2.url,legacy+'?entry=remote#label='+label);
 assert.equal(redirect(origin+p2.url),null);
 const other={label:label==='5'?'6':'5',ticket:'e'.repeat(64)};
 assert.deepEqual(await choose('p2',label,other,fakeServer),p2);
 const current=await choose('p2',label,{...other,label},fakeServer);
 assert.equal(current.url,p2.url+'&ticket='+other.ticket);
});
test('room button errors cannot lead to saved or arbitrary room',async()=>{
 for(const op of ['world','p2']){
  for(const label of ['1','9','05','',5,'5&ticket=x'])assert.ok((await choose(op,label,null,fakeServer)).error);
  for(const reply of [{ok:false,code:'venue_wifi'},{ok:true,label:'8',world:'12345678',remote:'p2'},{ok:true,label:'6',world:null}]){
   const result=await choose(op,'6',null,async()=>Response.json(reply));
   assert.ok(result.error);assert.equal(result.url,undefined);
  }
 }
});
