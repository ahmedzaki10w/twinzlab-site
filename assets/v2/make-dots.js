(() => {
  const section = document.querySelector('.make');
  if (!section) return;
  const canvas = section.querySelector('canvas'), ctx = canvas.getContext('2d');
  const buttons = [...section.querySelectorAll('button.w')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2*Math.PI;
  const palette = ['#fffaf2','#ffecd5','#ffbf86','#c1d9ff','#de8644'];
  let ambient=[], lastPaint=-Infinity, dots=[], start, frame, visible=false;
  let mode=0, pinned=0, hover=0, focus=0, w,h;
  const clamp=x=>Math.max(0,Math.min(1,x));

  // Generate fixed positions once per size. Each point has its own fade timing.
  function compose(){
    dots=[];
    let seed=8731;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    const unit=Math.min(w,h)*.464;
    const scale=Math.min(1.2,unit/260);
    let id=0;
    function dot(x,y,r=1.15){
      const px=x*unit,py=y*unit;
      const light=clamp((Math.abs(py)-h*.17)/(h*.18));
      const tone=random();
      dots.push({id,x:px,y:py,r:r*scale,
        color:palette[tone<.11?3:tone<.22?4:tone<.39?2:tone<.7?1:0],
        opacity:(.27+.63*light)*(.58+random()*.42),
        delay:0,alpha:0});
    }
    function arc(x,y,r,a=0,b=1,step=.029){
      const n=Math.ceil(Math.abs(b-a)*tau*r/step);
      for(let j=0;j<n;j++){
        const t=tau*(a+(b-a)*j/n);
        dot(x+r*Math.cos(t),y+r*Math.sin(t),j%17===0?2.45:.73+random()*.66);
      }
    }
    function ray(x,y,a,r1,r2){
      const n=Math.ceil((r2-r1)/.034);
      for(let j=0;j<=n;j++){
        const r=r1+(r2-r1)*j/n;
        dot(x+r*Math.cos(tau*a),y+r*Math.sin(tau*a),j===n?2.55:j%6===0?1.8:1);
      }
    }
    for(let i=0;i<48;i++)dot(.965*Math.cos(tau*i/48),.965*Math.sin(tau*i/48),2.32);
    id=1;
    // Apps — nested segmented bands with fine radial graduations.
    for(let i=0;i<8;i++){
      const t=i/8;
      arc(0,0,.91,t+.008,t+.096);
      arc(0,0,.78,t+.035,t+.118,.022);
      arc(0,0,.55,t+.005,t+.08);
      ray(0,0,t,.46,.99);
      const x=.695*Math.cos(t*tau),y=.695*Math.sin(t*tau);
      arc(x,y,.103,0,1,.022);
      dot(x,y,3.8);
      for(let j=1;j<=4;j++)ray(0,0,t+j*.013,.81,.82+.012*j);
    }
    arc(0,0,.375);
    id=2;
    // Play — interlocking scallops and a central ornamental spine.
    arc(0,0,.33);
    for(const sign of [-1,1]){
      const flip=sign<0?.5:0;
      ray(0,0,.25+flip,.36,.97);
      for(const r of [.13,.235,.32])arc(0,sign*.46,r,flip+.04,flip+.46);
      arc(0,sign*.83,.067,0,1,.024);
      for(const side of [-1,1]){
        const x=side*.39,y=sign*.43;
        arc(x,y,.244,flip-.09,flip+.59);
        arc(x,y,.168,flip+.07,flip+.43);
        arc(side*.69,sign*.205,.206,flip-.035,flip+.535);
        ray(0,0,Math.atan2(sign,side)/tau,.35,.84);
        dot(side*.066,sign*.95,3);
        dot(x,y,3.4);
        for(let i=0;i<16;i++)dot(side*(.07+random()*.64),sign*(.09+random()*.68),random()*1.9+.7);
      }
    }
    id=3;
    // AI — one tilted figure with interleaved broken rings and satellites.
    for(const [x,y,a] of [[-.19,-.32,.68],[.19,.32,.18]]){
      for(let j=0;j<5;j++){
        const r=.07+.103*j;
        arc(x,y,r,a+.04*j,a+.37+.04*j,.023);
        arc(x,y,r,a+.48+.04*j,a+.85+.04*j,.029);
      }
      for(const t of [-.26,-.11,0,.12,.19])ray(x,y,a+t,.12,t===0?.73:.55);
      arc(x,y,.575,a-.17,a+.18,.042);
      for(let i=0;i<66;i++){
        const t=random()*tau,r=.17+random()*.43;
        dot(x+Math.cos(t)*r,y+Math.sin(t)*r,random()*1.65+.55);
      }
    }
    for(const d of dots)d.phase=random();
    // Distribute a few independent points across the section, away from copy.
    ambient=[];
    const cols=w<700?4:8;
    for(let i=0;i<cols*4;i++){
      const x=((i%cols+.1+.8*random())/cols-.5)*w;
      const y=((Math.floor(i/cols)+.1+.8*random())/4-.5)*h;
      if(Math.abs(x)<Math.min(390,w*.43) && Math.abs(y)<h*.27)continue;
      ambient.push({x,y,r:.72+random()*.86,color:palette[i%5],phase:random()});
    }
  }
  // Match the eight-second fade and hold of the crater dots.
  function shimmer(time,phase){
    if(reduced.matches)return 1;
    const t=(time/8000+phase)%1;
    return .5-.5*Math.cos(Math.PI*clamp(Math.min(t,1-t)/.32));
  }
  function draw(d,alpha){
    ctx.globalAlpha=clamp(alpha);
    ctx.fillStyle=d.color;
    ctx.beginPath();
    ctx.arc(d.x,d.y,d.r,0,tau);
    ctx.fill();
  }
  const duration=1200;
  let entered=false;
  function paint(now){
    frame=0;
    const ms=reduced.matches?duration:now-start;
    if(visible && !reduced.matches)frame=requestAnimationFrame(paint);
    if(!reduced.matches && ms>duration+70 && now-lastPaint<48)return;
    lastPaint=now;
    ctx.clearRect(-w/2,-h/2,w,h);
    for(const d of ambient)draw(d,.72*shimmer(now,d.phase)**2);
    for(const d of dots){
      if(!d.from && !d.to)continue;
      const t=clamp((ms-d.delay)/(d.to?560:490));
      const ease=(1-Math.cos(Math.PI*t))/2;
      d.alpha=d.from+(d.to-d.from)*ease;
      if(!d.alpha)continue;
      draw(d,d.alpha*d.opacity*(.10+.90*shimmer(now,d.phase)));
    }
  }
  function update(reset=false){
    const next=hover||focus||pinned;
    if(!reset && next===mode)return;
    mode=next;
    cancelAnimationFrame(frame);
    const incoming=[];
    for(const d of dots){
      d.from=d.alpha;
      d.to=Number(d.id===mode);
      if(d.to)incoming.push(d);
      else if(d.alpha)d.delay=Math.random()*250;
    }
    // A different sparse set leads each reveal. Only opacity changes.
    for(let i=incoming.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [incoming[i],incoming[j]]=[incoming[j],incoming[i]];
    }
    const first=Math.ceil(incoming.length*.085);
    incoming.forEach((d,i)=>{
      d.delay=i<first ? 125*i/first : 280+360*(i-first)/(incoming.length-first);
    });
    start=performance.now()-(reset && entered?duration:0);
    if(visible)entered=true;
    if(visible)frame=requestAnimationFrame(paint);
  }
  function resize(){
    if(!visible)return;
    const b=section.getBoundingClientRect();
    if(w===b.width && h===b.height && dots.length){
      if(!frame)frame=requestAnimationFrame(paint);
      return;
    }
    const dpr=Math.min(devicePixelRatio,2);
    w=b.width;h=b.height;
    compose();
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,canvas.width/2,canvas.height/2);
    update(true);
  }
  function pin(id){
    pinned=id;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===id)));
    update();
  }
  buttons.forEach((b,i)=>{
    b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=i+1;update();}};
    b.onpointerleave=()=>{hover=0;update();};
    b.onfocus=()=>{if(b.matches(':focus-visible')){focus=i+1;update();}};
    b.onblur=()=>{focus=0;pin(0);};
    b.onclick=()=>{focus=0;pin(pinned===i+1?0:i+1);};
  });
  section.onkeydown=e=>{if(e.key==='Escape'){hover=focus=0;pin(0);}};
  section.onpointerdown=e=>{if(!e.target.closest('button')){focus=0;pin(0);}};
  reduced.addEventListener('change',()=>{if(visible)update(true);});
  new ResizeObserver(resize).observe(section);
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    cancelAnimationFrame(frame);
    frame=0;
    if(visible)resize();
  }).observe(section);
})();