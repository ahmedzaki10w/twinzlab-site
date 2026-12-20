// Shared pointer for mouse users. Keep native controls and text editing intact.
(()=>{
 const media=matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 if(!media.matches)return;
 const root=document.documentElement;
 const style=document.createElement('style');
 style.textContent=`
 html.tz-point,html.tz-point *{cursor:none!important}
 #tz-point{position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;width:10px;height:10px;border-radius:50%;background:#efe6dc;box-shadow:0 0 0 1px #17100b99}
 #tz-point.hot{background:#eaab78}
 `;
 document.head.append(style);
 const dot=document.createElement('div');
 dot.id='tz-point';
 dot.setAttribute('aria-hidden','true');
 let x,y,tx,ty,frame=0,last=0;
 function hide(){
   if(!dot.isConnected)return;
   root.classList.remove('tz-point');
   dot.remove();
   cancelAnimationFrame(frame);
   frame=0;
 }
 function draw(now){
   const f=reduce.matches?1:1-Math.exp(-Math.max(1,now-last)/26);
   last=now;
   x+=(tx-x)*f;y+=(ty-y)*f;
   const distance=Math.hypot(tx-x,ty-y);
   if(distance<.2){x=tx;y=ty}
   else if(distance>12){x=tx+(x-tx)*12/distance;y=ty+(y-ty)*12/distance}
   dot.style.transform='translate3d('+(x-5)+'px,'+(y-5)+'px,0) scale('+(dot.classList.contains('hot')?1.35:1)+')';
   frame=distance<.2?0:requestAnimationFrame(draw);
 }
 function move(e){
   if(!media.matches||e.pointerType!=='mouse'||e.target.closest('input,textarea,select,iframe,[contenteditable],:disabled,.twin-orbit canvas,dialog:modal'))return hide();
   tx=e.clientX;ty=e.clientY;
   const hot=!!e.target.closest('a,button,[role="button"],summary,label[for],[tabindex="0"]');
   if(hot!==dot.classList.contains('hot'))dot.classList.toggle('hot',hot);
   if(!dot.isConnected||e.type==='pointerdown'){
     cancelAnimationFrame(frame);
     x=tx;y=ty;
     draw(performance.now());
     if(!dot.isConnected){document.body.append(dot);root.classList.add('tz-point')}
   }else if(!frame){last=performance.now()-8;frame=requestAnimationFrame(draw)}
 }
 for(const type of ['pointermove','pointerover','pointerdown'])document.addEventListener(type,move,{passive:true,capture:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()});
 for(const type of ['blur','pagehide','dragstart','pointercancel','keydown'])window.addEventListener(type,hide);
 media.addEventListener('change',hide);
})();