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
 #tz-point.hot{width:13.5px;height:13.5px}
 @media(prefers-reduced-motion:no-preference){#tz-point{transition:width 160ms ease-out,height 160ms ease-out}}
 `;
 document.head.append(style);
 const dot=document.createElement('div');
 dot.id='tz-point';
 dot.setAttribute('aria-hidden','true');
 let x,y,tx,ty,vx=0,vy=0,frame=0,last=0;
 function hide(){
   if(!dot.isConnected)return;
   root.classList.remove('tz-point');
   dot.remove();
   cancelAnimationFrame(frame);
   frame=0;
 }
 function draw(now){
   // Critically damped spring, integrated in milliseconds.
   const dt=Math.max(1,now-last), k=.032, decay=Math.exp(-k*dt);
   last=now;
   const dx=x-tx, dy=y-ty, ax=vx+k*dx, ay=vy+k*dy;
   x=tx+(dx+ax*dt)*decay;
   y=ty+(dy+ay*dt)*decay;
   vx=(vx-k*ax*dt)*decay;
   vy=(vy-k*ay*dt)*decay;
   const distance=Math.hypot(tx-x,ty-y);
   const settled=reduce.matches||(distance<.15&&Math.hypot(vx,vy)<.01);
   if(settled){x=tx;y=ty;vx=vy=0}
   else if(distance>48){
     const ratio=48/distance;
     x=tx+(x-tx)*ratio;y=ty+(y-ty)*ratio;
     vx*=ratio;vy*=ratio;
   }
   dot.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
   frame=settled?0:requestAnimationFrame(draw);
 }
 function move(e){
   if(!media.matches||e.pointerType!=='mouse'||e.target.closest('input,textarea,select,iframe,[contenteditable],:disabled,.twin-orbit canvas,dialog:modal'))return hide();
   tx=e.clientX;ty=e.clientY;
   const hot=!!e.target.closest('a,button,[role="button"],summary,label[for],[tabindex="0"]');
   if(hot!==dot.classList.contains('hot'))dot.classList.toggle('hot',hot);
   if(!dot.isConnected||e.type==='pointerdown'){
     cancelAnimationFrame(frame);
     x=tx;y=ty;vx=vy=0;
     draw(performance.now());
     if(!dot.isConnected){document.body.append(dot);root.classList.add('tz-point')}
   }else if(!frame){last=performance.now()-8;frame=requestAnimationFrame(draw)}
 }
 for(const type of ['pointermove','pointerover','pointerdown'])document.addEventListener(type,move,{passive:true,capture:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()});
 for(const type of ['blur','pagehide','dragstart','pointercancel','keydown'])window.addEventListener(type,hide);
 media.addEventListener('change',hide);
})();
