(() => {
  const section = document.querySelector('.make');
  if (!section) return;
  const canvas = section.querySelector('canvas'), ctx = canvas.getContext('2d');
  const buttons = [...section.querySelectorAll('button.w')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2*Math.PI, count = 480;
  const palette = ['#fffaf2','#ffecd5','#ffbf86','#c1d9ff','#de8644'];
  let current = [], from, target, start, frame, visible = false;
  let mode = 0, pinned = 0, hover = 0, focus = 0, w, h, safe;
  const clamp = x => Math.max(0, Math.min(1,x));

  function pattern(id) {
    const vertical = w < 1050;
    const ring = Math.min(w*.465,h*.46);
    const space = vertical ? safe.y : safe.x;
    const size = Math.min(space*.45, (vertical?w:h)*.29);
    const offset = (vertical?h:w)/2-space*.51;
    return Array.from({length:count}, (_,i) => {
      const side = i%2 ? 1 : -1;
      const k = Math.floor(i/2), group = Math.floor(k/40), u = (k%40)/40;
      const a = tau*u, seed = (i*.618034)%1;
      let x,y;
      if (!id) {
        const t = tau*(i%48)/48;
        return [ring*Math.cos(t),ring*Math.sin(t),i<48?2.35:0];
      }
      if (id===1) {
        // Four broken rails and two axes with dots clustering near junctions.
        const v = Math.sin((u-.5)*Math.PI);
        const rail = group%3;
        const p = rail===2 ? 0 : (rail?1:-1)*.52;
        x = group<3 ? p : v;
        y = group<3 ? v : p;
        if (rail===2) { x*=.72; y*=.72; }
      } else if (id===2) {
        // Six intersecting petal loops.
        const t = group*tau/6, r = .54+.47*Math.cos(a);
        x = r*Math.cos(t)-.32*Math.sin(a)*Math.sin(t);
        y = r*Math.sin(t)+.32*Math.sin(a)*Math.cos(t);
      } else {
        // Two asymmetric vortices with staggered breaks.
        const sign = group<3 ? 1 : -1;
        const t = (group%3+u)*5.55, r = .075+.032*t;
        x = sign*(.31+r*Math.cos(t));
        y = sign*(.46+r*Math.sin(t));
      }
      const main = side*(offset+size*x), cross = size*y*1.17;
      const radius = (k%13===0?2.6:.8+seed*.85)*Math.min(1.15,Math.max(.69,size/86));
      return vertical?[cross,main,radius]:[main,cross,radius];
    });
  }

  function paint(now) {
    frame = 0;
    ctx.clearRect(-w/2,-h/2,w,h);
    const progress = reduced.matches ? 1 : clamp((now-start)/820);
    for(let i=0;i<count;i++){
      const t = clamp((progress-.17*((i*17)%47)/47)/.83);
      const ease = t*t*(3-2*t);
      const point=current[i];
      for(let j=0;j<3;j++) point[j]=from[i][j]+(target[i][j]-from[i][j])*ease;
      const [x,y,r]=point;
      if(r<.2) continue;
      const edge=Math.max(Math.abs(x)-(w/2-safe.x),Math.abs(y)-(h/2-safe.y));
      ctx.globalAlpha=(.29+.63*clamp((edge+12)/35))*Math.min(1,r);
      ctx.fillStyle=palette[[0,1,2,0,3,1,4,0,2,1,0][i%11]];
      ctx.beginPath();
      ctx.arc(x,y,r,0,tau);
      ctx.fill();
    }
    if(progress<1 && visible) frame=requestAnimationFrame(paint);
  }
  function update(reset=false){
    if(!w)return;
    const next=hover||focus||pinned;
    if(!reset && next===mode)return;
    mode=next;
    cancelAnimationFrame(frame);
    target=pattern(mode);
    if(reset)current=target.map(p=>p.slice());
    from=current.map(p=>p.slice());
    start=performance.now()-(reset?820:0);
    if(visible)frame=requestAnimationFrame(paint);
  }
  function resize(){
    const b=section.getBoundingClientRect(), text=section.querySelector('.statement').getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio,2);
    w=b.width;h=b.height;
    safe={x:text.left-b.left,y:Math.min(b.bottom-text.bottom,section.querySelector('.kicker').getBoundingClientRect().top-b.top)};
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
  new ResizeObserver(resize).observe(section);
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    cancelAnimationFrame(frame);
    if(visible)resize();
  }).observe(section);
})();