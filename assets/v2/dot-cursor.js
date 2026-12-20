// Shared pointer for mouse users. Keep native controls and text editing intact.
(()=>{
 const media=matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 if(!media.matches)return;
 const root=document.documentElement;
 const style=document.createElement('style');
 style.textContent=`
 html.tz-point,html.tz-point *{cursor:none!important}
 #tz-point{position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:none;outline:none}
 /* Paint the hover underneath the foreground. The pointer never becomes a tint. */
 #tz-point.hot{opacity:0;width:0;height:0}
 html.tz-point :is(.btn,.nav-cta,.tz-btn):not(:disabled):hover{
   background:#0c0806;color:#fff;
   box-shadow:0 0 0 4px rgba(0,0,0,.24);
 }
 .scroll-cue::after{
   content:"";position:absolute;z-index:-1;pointer-events:none;
   left:50%;bottom:-6px;width:28px;height:28px;border-radius:5px;
   background:#0c0806;transform:translateX(-50%) scale(0);
 }
 html.tz-point .scroll-cue:hover::after{transform:translateX(-50%) scale(1)}
 @media(prefers-reduced-motion:no-preference){
   #tz-point{transition:opacity 90ms,width 170ms ease-out,height 170ms ease-out}
   .scroll-cue::after{transition:transform 230ms cubic-bezier(.22,1,.36,1)}
   html.tz-point :is(.btn,.nav-cta,.tz-btn):not(:disabled):hover{
     animation:tz-cta-fill 230ms cubic-bezier(.22,1,.36,1);
   }
   @keyframes tz-cta-fill{from{box-shadow:0 0 0 0 transparent}}
 }
 `;
 document.head.append(style);
 const dot=document.createElement('div');
 dot.id='tz-point';
 dot.setAttribute('aria-hidden','true');
 let x,y,tx,ty,vx=0,vy=0,frame=0,last=0;
 let active=null,mx,my,refresh=0;
 function hide(){
   cancelAnimationFrame(refresh);refresh=0;
   if(!dot.isConnected)return;
   root.classList.remove('tz-point');
   dot.remove();
   cancelAnimationFrame(frame);
   frame=0;
 }
 function draw(now){
   // Critically damped spring, integrated in milliseconds.
   const dt=Math.max(1,now-last), k=active ? .042 : .023, decay=Math.exp(-k*dt);
   last=now;
   const dx=x-tx, dy=y-ty, ax=vx+k*dx, ay=vy+k*dy;
   x=tx+(dx+ax*dt)*decay;
   y=ty+(dy+ay*dt)*decay;
   vx=(vx-k*ax*dt)*decay;
   vy=(vy-k*ay*dt)*decay;
   const distance=Math.hypot(tx-x,ty-y);
   const settled=reduce.matches||(distance<.15&&Math.hypot(vx,vy)<.01);
   if(settled){x=tx;y=ty;vx=vy=0}
   else if(!active&&distance>68){
     const ratio=68/distance;
     x=tx+(x-tx)*ratio;y=ty+(y-ty)*ratio;
     vx*=ratio;vy*=ratio;
   }
   dot.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
   frame=settled?0:requestAnimationFrame(draw);
 }
 function move(e){
   if(!media.matches||e.pointerType!=='mouse'||e.target.closest('input,textarea,select,iframe,[contenteditable],:disabled,.twin-orbit canvas,dialog:modal'))return hide();
   mx=tx=e.clientX;my=ty=e.clientY;
   const target=e.target.closest('.btn,.nav-cta,.tz-btn,.scroll-cue');
   if(active!==target){
     dot.classList.toggle('hot',!!target);
     vx=vy=0;
     active=target;
   }
   if(!dot.isConnected||e.type==='pointerdown'){
     cancelAnimationFrame(frame);
     x=tx;y=ty;vx=vy=0;
     draw(performance.now());
     if(!dot.isConnected){document.body.append(dot);root.classList.add('tz-point')}
   }else if(!frame){last=performance.now()-8;frame=requestAnimationFrame(draw)}
 }
 function sync(){
   if(!dot.isConnected||refresh)return;
   refresh=requestAnimationFrame(()=>{
     refresh=0;
     const target=document.elementFromPoint(mx,my);
     if(target)move({target,clientX:mx,clientY:my,pointerType:'mouse'});
     else hide();
   });
 }
 document.addEventListener('scroll',sync,{capture:true,passive:true});
 window.addEventListener('resize',sync);
 for(const type of ['pointermove','pointerover','pointerdown'])document.addEventListener(type,move,{passive:true,capture:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()});
 for(const type of ['blur','pagehide','dragstart','pointercancel','keydown'])window.addEventListener(type,hide);
 media.addEventListener('change',hide);
})();
