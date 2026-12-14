/* One canvas for the dots. Portrait controls and copy remain native HTML. */
(function () {
  const panel=document.getElementById('panel');
  const mobileQuery=matchMedia('(max-width:900px)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce');
  const POP_WINDOW=1400, CELL_POP=220, SEQ_END=2040;
  const EASE_OUT=t=>1-(1-t)**3;
  const clamp01=t=>Math.max(0,Math.min(1,t));
  let dots=[], visibleDots=[], frame=0, onScreen=false, start=null, pausedAt=null;
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function assignDelays(list) {
    const rng = mulberry32(0xC0FFEE);
    const order = list.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    const n = order.length;
    for (let k = 0; k < n; k++) {
      const jitter = (rng() - 0.5) * 80;
      list[order[k]].d = Math.max(0, Math.round((k / Math.max(1, n - 1)) * POP_WINDOW + jitter));
    }
  }


 const root=document.querySelector('.founders-hero'),grid=root.querySelector('.grid');
 const list=root.querySelector('.chips'),buttons=[...list.querySelectorAll('.portrait')];
 const rows=[...list.children],copy=root.querySelector('.copy');
 let active=null;
 function layout(animate=false){
  if(!mobileQuery.matches) grid.style.transform='scale('+panel.clientWidth/1280+')';
  else grid.style.transform='';
  const mobile=matchMedia('(max-width:900px)').matches;
  const range=document.createRange();
  range.selectNodeContents(copy);
  const room=rows[0].getBoundingClientRect().left-range.getBoundingClientRect().right-24;
  const rise=Math.floor(Math.max(0,Math.min(152,grid.parentElement.clientWidth*.13,room)));
  list.style.setProperty('--rise',rise+'px');
  list.style.setProperty('--zoom',1+rise/72);
  const field=grid.getBoundingClientRect(),scale=field.width/1280;
  const bounds=grid.parentElement.getBoundingClientRect();
  const clips=[];
  if(!mobile){
   const text=copy.getBoundingClientRect();
   clips.push([text.left,text.top,text.right,text.bottom+20]);
   rows.forEach((row,i)=>{
    const b=row.getBoundingClientRect(),dy=Number(row.dataset.dy||0),grow=active===buttons[i]?rise:0;
    const shift=i===0&&active===buttons[1]?rise:0;
    clips.push([b.left-18,b.top-dy-shift-18,b.right+18,b.bottom-dy+18]);
    if(grow)clips.push([b.left-grow-22,b.top-dy-grow-22,b.left+94,b.bottom-dy+18]);
   });
  }
  const origin=active?.closest('.chip').getBoundingClientRect();
  const now=performance.now();
  if(!animate){
   ctx.clearRect(0,0,1280,640);
   for(const dot of dots)dot.painted=dot.drawn=false;
  }
  visibleDots=[];
  for(const dot of dots){
   const {hash}=dot;
   const x=field.left+dot.x*scale, y=field.top+dot.y*scale;
   // Suppress a whole circle before any part reaches the crop or copy.
   const radius=5*scale+.5;
   const inset=mobile?radius+hash*11:radius;
   const outside=x<bounds.left+inset||x>bounds.right-inset||
     y<bounds.top+inset+(mobile?10:0)||y>bounds.bottom-inset;
   if(outside)continue;
   visibleDots.push(dot);
   const quiet=clips.some(([l,t,r,b])=>x>l&&x<r&&y>t&&y<b);
   const target=quiet?0:1;
   if(!animate||reduce){
    dot.target=dot.alpha=target;
    dot.duration=0;
   }else if(dot.target!==target){
    if(quiet&&origin){
     const distance=Math.max(0,origin.left-x,origin.top-y-(x>origin.left+72?100:0));
     dot.delay=Math.round(175*Math.min(1,distance/Math.max(1,rise))+hash*48);
    }
    dot.from=dot.alpha;
    dot.target=target;
    dot.begin=now+(quiet?dot.delay:445-dot.delay);
    dot.duration=quiet?230:320;
   }
  }
  const ratio=Math.min(2,window.devicePixelRatio||1);
  if(grid.width!==Math.round(1280*ratio)||grid.height!==Math.round(640*ratio)){
   grid.width=Math.round(1280*ratio);
   grid.height=Math.round(640*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  schedule();
 }
 function expand(button){
  active=button;
  list.classList.toggle('lift',active===buttons[1]);
  buttons.forEach(b=>b.setAttribute('aria-expanded',String(b===active)));
  layout(true);
 }
 buttons.forEach(b=>{
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&innerWidth>900)expand(b)});
  b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&active===b&&innerWidth>900)expand(null)});
  b.addEventListener('click',()=>expand(active===b?null:b));
  b.addEventListener('blur',()=>{if(active===b)expand(null)});
 });
 document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')expand(null)});
 document.addEventListener('pointerdown',e=>{if(active&&!active.contains(e.target))expand(null)});

 const ctx=grid.getContext('2d');
 function schedule(){
  if(onScreen&&!frame)frame=requestAnimationFrame(draw);
 }
 function draw(now){
  frame=0;
  if(!onScreen)return;
  if(start===null)start=now;
  const ms=reduce?SEQ_END:now-start;
  let again=ms<SEQ_END;
  for(const d of visibleDots){
   // Each circle fits inside its own 16px cell. Leave finished cells intact.
   if(!d.duration && (d.painted || !d.alpha))continue;
   if(d.duration){
    const t=clamp01((now-d.begin)/d.duration);
    d.alpha=d.from+(d.target-d.from)*EASE_OUT(t);
    if(t<1)again=true;
    else d.duration=0;
   }
   if(ms<=d.d)continue;
   if(d.drawn)ctx.clearRect(d.x-7,d.y-7,14,14);
   d.drawn=d.alpha>0;
   d.painted=!d.duration && ms>=d.d+CELL_POP;
   if(!d.drawn)continue;
   const reveal=EASE_OUT(Math.min(1,(ms-d.d)/CELL_POP));
   ctx.globalAlpha=reveal*d.alpha;
   ctx.fillStyle=d.color;
   ctx.beginPath();
   ctx.arc(d.x,d.y,5*(.45+.55*reveal)*d.alpha,0,Math.PI*2);
   ctx.fill();
  }
  rows.forEach((row,i)=>{
   const t=EASE_OUT(clamp01((ms-1380-i*140)/520));
   const dy=(1-t)*16;
   if(row.style.opacity && row.dataset.dy===String(dy))return;
   row.dataset.dy=dy;
   row.style.opacity=t;
   row.style.transform='translateY('+dy+'px)';
  });
  if(again)schedule();
 }
 rows.forEach(row=>row.dataset.dy=reduce?'0':'16');
 const observer=new ResizeObserver(()=>layout());
 observer.observe(grid.parentElement);
 observer.observe(copy);
 document.fonts.ready.then(()=>layout());
 new IntersectionObserver(entries=>{
  const visible=entries[entries.length-1].isIntersecting;
  if(visible===onScreen)return;
  onScreen=visible;
  if(!visible){
   pausedAt=performance.now();
   cancelAnimationFrame(frame);
   frame=0;
  }else{
   if(start!==null&&pausedAt!==null)start+=performance.now()-pausedAt;
   schedule();
  }
 }).observe(panel);
 fetch('/assets/v2/founders/grid.json').then(r=>r.json()).then(data=>{
  const palette=['#ffbf86','#ffecd5','#fffaf2','#c1d9ff','#de8644'];
  const base=getComputedStyle(panel).getPropertyValue('--block').trim()||'rgba(239,230,220,.38)';
  dots=data.cells.map(({c,r})=>{
   const x=c*16+8,y=r*16+8;
   const hash=Math.abs(Math.sin((x-6)*12.9898+(y-6)*78.233)*43758.5453)%1;
   return {x,y,hash,delay:0,color:hash<.065?palette[Math.floor(hash/.013)]:base};
  });
  assignDelays(dots);
  layout();
 }).catch(err=>console.error('grid.json',err));
})();