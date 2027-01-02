import test from 'node:test';
import assert from 'node:assert/strict';
import {destination,checkWifi} from './entry.mjs';
test('registered P2 rooms only',()=>{
 for(const room of '1235678')assert.equal(destination('p2',room),'/neutinamu-song-search/p2wifi/index.html?entry=remote#label='+room);
 for(const room of ['4','0','9','5&ticket=abc',''])assert.throws(()=>destination('p2',room));
});
test('World code stays in fragment and keeps zeroes',()=>{
 assert.equal(destination('world','00001234'),'https://world-karaoke-connect.almondjoy11.chatgpt.site/phone#00001234');
 for(const code of ['','1234567','123456789','1234567a'])assert.throws(()=>destination('world',code));
});
test('no cached grant on changed networks, denied or malformed replies',async()=>{
 for(const [status,body,expected] of [[200,{items:[],more:false},true],[403,{},false],[503,{},false],[200,{},false]]){
  assert.equal(await checkWifi(async(url,options)=>{
   assert.equal(options.cache,'no-store');
   return Response.json(body,{status});
  }),expected);
 }
 assert.equal(await checkWifi(()=>{throw Error()}),false);
});
