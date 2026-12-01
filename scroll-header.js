// Keep navigation and site search together when returning up the page.
const masthead=document.querySelector('.site-masthead');
if(masthead){
 let previous=Math.max(0,window.scrollY),distance=0,direction=0,scheduled=false;
 function update(){
  scheduled=false;
  const current=Math.max(0,window.scrollY),delta=current-previous;
  previous=current;
  if(current<=masthead.offsetHeight||masthead.contains(document.activeElement)){
   masthead.classList.remove('is-hidden');distance=0;return;
  }
  if(!delta)return;
  const nextDirection=Math.sign(delta);
  distance=nextDirection===direction?distance+Math.abs(delta):Math.abs(delta);
  direction=nextDirection;
  if(distance>=12)masthead.classList.toggle('is-hidden',direction>0);
 }
 window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}},{passive:true});
 masthead.addEventListener('focusin',()=>masthead.classList.remove('is-hidden'));
}
