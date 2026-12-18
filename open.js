
const load=document.querySelector('#load')
function fail(){
  if(!load||load.dataset.failed)return
  load.dataset.failed='1'
  load.classList.remove('gone')
  load.innerHTML='<div><strong>这个浏览器暂时无法显示三维画面</strong><a href="./watch.html?v=7d3dd1f2cd">播放合奏短片</a><a href="">重新加载</a></div>'
}
window.addEventListener('error',e=>{if(e.message&&!load.classList.contains('gone'))fail()})
window.addEventListener('unhandledrejection',()=>{if(!load.classList.contains('gone'))fail()})
document.querySelector('canvas').addEventListener('webglcontextlost',fail)
async function start(){
 if(!window.WebGL2RenderingContext) return fail()
 const plain=async()=>{const r=await fetch('./relief.bin');if(!r.ok)throw Error('Scene data');return r.arrayBuffer()}
 const packed=async()=>{const r=await fetch('./study.dat');if(!r.ok)throw Error('Scene data');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 let buf=window.DecompressionStream?await packed().catch(plain):await plain()
 if(buf.byteLength!==3780756)throw Error('Scene data length')
 window.poseA=new Uint8Array(buf,0,2424864);window.poseB=new Uint8Array(buf,2424864)
 const script=document.createElement('script');script.src=document.body.dataset.entry;script.onerror=fail;document.body.appendChild(script)
}
start().catch(fail)
