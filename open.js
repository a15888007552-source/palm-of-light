// Both views run in the visitor's browser. Only a room view needs the
// light volume, the girl's hand meshes, and the five physical textures.
(()=>{
 const panel=document.getElementById('load'),entry=document.body.dataset.entry
 const isPaper=entry.includes('lines.js')
 const retry='<a href="">重新打开</a>',preview='<a href="./watch.html?v=1529c8e651">先看合奏短片</a>'
 const paper='<a href="./lines.html?v=1529c8e651">先看线稿</a>'
 const stage=()=>'<div><small>正在进入房间</small><progress max="6" value="0"></progress>'
 let finished=0,roomFetched=false,pending,returnToPaper
 function progress(){
   const bar=panel.querySelector('progress')
   if(bar)bar.value=finished
 }
 function fail(message='暂时无法载入三维画面'){
   if(panel.dataset.failed)return
   panel.dataset.failed='1'
   panel.classList.remove('gone')
   panel.innerHTML='<div><strong>'+message+'</strong>'+preview+retry+'</div>'
 }
 window.addEventListener('error',e=>{if(e.message&&!panel.classList.contains('gone'))fail()})
 window.addEventListener('unhandledrejection',()=>{if(!panel.classList.contains('gone'))fail()})
 document.querySelector('canvas').addEventListener('webglcontextlost',()=>fail('三维画面已中断'))
 async function geometry(){
   const plain=async()=>{const r=await fetch('./relief.bin');if(!r.ok)throw Error('Scene data');return r.arrayBuffer()}
   const packed=async()=>{const r=await fetch('./study.dat');if(!r.ok)throw Error('Scene data');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
   const buf=window.DecompressionStream?await packed().catch(plain):await plain()
   if(buf.byteLength!==3780756)throw Error('Scene data length')
   window.poseA=new Uint8Array(buf,0,2424864);window.poseB=new Uint8Array(buf,2424864)
 }
 const textures=[]
 function texture(src){
   return new Promise((ok,bad)=>{
     const im=new Image();im.crossOrigin='anonymous';im.onload=ok;im.onerror=bad;im.src=src;textures.push(im)
   })
 }
 function gather(){
   if(!pending){
     finished=0
     pending=Promise.all([geometry(),...["./Patina.webp","./Anatomy.webp","./Wall.webp","./Linen.webp","./Turnaround.webp"].map(texture)].map(f=>f.then(()=>{finished++;progress()})))
       .then(()=>{roomFetched=true})
   }
   return pending
 }
 function populate(back){
   if(roomFetched)return true
   if(!returnToPaper){
     returnToPaper=back
     panel.innerHTML=stage()+'<button id="cancel">返回线稿</button>'+preview+'</div>'
     panel.classList.remove('gone')
     progress()
     panel.querySelector('#cancel').onclick=()=>{
       returnToPaper=null;panel.classList.add('gone');back()
     }
     gather().catch(()=>{
       pending=null
       if(!returnToPaper)return
       panel.querySelector('small').textContent='房间加载中断，可以返回线稿后重试'
       panel.querySelector('progress').remove()
       panel.querySelector('#cancel').disabled=false
     })
   }
   return false
 }
 function launch(){
   const script=document.createElement('script');script.src=entry;script.onerror=()=>fail('网络中断，暂时无法载入');document.body.appendChild(script)
 }
 if(!window.WebGL2RenderingContext){fail('当前浏览器无法显示三维画面');return}
 if(isPaper){window.prepareQuartetRoom=populate;launch()}
 else gather().then(launch).catch(()=>fail('房间加载中断，请重新打开'))
})()