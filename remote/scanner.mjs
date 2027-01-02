import {readQR} from './entry.mjs?v=2';
let decoder;
function getReader(){
 if(!decoder)decoder=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='./vendor/jsQR.js';
  script.onload=()=>resolve(window.jsQR);
  script.onerror=()=>{decoder=null;reject(Error('QR'))};
  document.head.append(script);
 });
 return decoder;
}
export function scanner(video,notice,accept){
 const canvas=document.createElement('canvas');
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 let session=0,timer;
 function stop(){
  session++;clearTimeout(timer);
  video.srcObject?.getTracks().forEach(t=>t.stop());
  video.srcObject=null;video.hidden=true;
 }
 function decode(source,w,h,read){
  const ratio=Math.min(1,960/Math.max(w,h));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const {width,height}=canvas;
  ctx.drawImage(source,0,0,width,height);
  const qr=read(ctx.getImageData(0,0,width,height).data,width,height,{inversionAttempts:'dontInvert'});
  if(!qr)return false;
  const proof=readQR(qr.data);
  if(!proof){
   notice.textContent='방에 있는 통합 QR 또는 P2 QR을 찍어 주세요. / Scan the room QR.';
   return false;
  }
  stop();accept(proof);return true;
 }
 async function start(){
  stop();
  const id=session;
  notice.textContent='카메라를 허용하고 방 QR을 비춰 주세요. / Scan the room QR.';
  try{
   const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   if(id!==session){stream.getTracks().forEach(t=>t.stop());return}
   video.srcObject=stream;video.hidden=false;
   await video.play();
   const read=await getReader();
   const frame=()=>{
    if(id!==session)return;
    if(video.readyState>=2&&video.videoWidth&&decode(video,video.videoWidth,video.videoHeight,read))return;
    timer=setTimeout(frame,220);
   };
   frame();
  }catch{
   if(id!==session)return;
   stop();notice.textContent='기본 카메라로 방 QR을 찍거나 아래에서 사진을 선택하세요. / Use your camera or choose a photo.';
  }
 }
 async function photo(file){
  if(!file)return;
  stop();
  const id=session,url=URL.createObjectURL(file);
  try{
   const img=new Image();img.src=url;
   await img.decode();
   const read=await getReader();
   if(id===session&&!decode(img,img.naturalWidth,img.naturalHeight,read))notice.textContent='방 QR이 잘 보이도록 다시 찍어 주세요. / Try again.';
  }catch{if(id===session)notice.textContent='사진을 읽지 못했습니다. / Try another photo.'}
  finally{URL.revokeObjectURL(url)}
 }
 return {start,stop,photo};
}
