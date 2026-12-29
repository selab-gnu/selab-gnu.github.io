// Viewer-only zoom: wheel around the pointer, drag to pan; a new photo starts at fit-to-screen.
export function setupPhotoZoom(viewer,image){
 let scale=1,x=0,y=0,drag=null;
 image.draggable=false;
 function paint(){
  const fit=Math.min(viewer.clientWidth/(image.naturalWidth||1),viewer.clientHeight/(image.naturalHeight||1));
  const maxX=Math.max(0,((image.naturalWidth||1)*fit*scale-viewer.clientWidth)/2);
  const maxY=Math.max(0,((image.naturalHeight||1)*fit*scale-viewer.clientHeight)/2);
  x=Math.max(-maxX,Math.min(maxX,x));y=Math.max(-maxY,Math.min(maxY,y));
  image.style.transform=`translate(${x}px,${y}px) scale(${scale})`;
  image.dataset.zoom=String(scale);image.style.cursor=scale>1?(drag?'grabbing':'grab'):'zoom-in';
 }
 function reset(){scale=1;x=0;y=0;drag=null;paint();}
 viewer.addEventListener('wheel',event=>{
  if(!viewer.open||event.target.closest('button,.viewer-controls'))return;
  event.preventDefault();
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?viewer.clientHeight:1);
  const next=Math.max(1,Math.min(6,scale*Math.exp(-delta*.0015))),ratio=next/scale;
  const rect=viewer.getBoundingClientRect(),px=event.clientX-rect.left-rect.width/2,py=event.clientY-rect.top-rect.height/2;
  x=px-(px-x)*ratio;y=py-(py-y)*ratio;scale=next;paint();
 },{passive:false});
 image.addEventListener('pointerdown',event=>{
  if(scale<=1||event.button!==0)return;
  event.preventDefault();drag={id:event.pointerId,x:event.clientX,y:event.clientY};image.setPointerCapture(event.pointerId);paint();
 });
 image.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  x+=event.clientX-drag.x;y+=event.clientY-drag.y;drag.x=event.clientX;drag.y=event.clientY;paint();
 });
 const end=()=>{drag=null;paint();};image.addEventListener('pointerup',end);image.addEventListener('pointercancel',end);image.addEventListener('lostpointercapture',end);
 image.addEventListener('dblclick',reset);image.addEventListener('load',reset);viewer.addEventListener('close',reset);
 window.addEventListener('resize',reset);viewer.addEventListener('keydown',event=>{if(event.key==='0'){event.preventDefault();reset();}});
 reset();return {reset};
}
