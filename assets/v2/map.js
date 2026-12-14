/* TwinzLab contact map — round dot world, staggered accents, Wroclaw mark. */
(function () {
  const PALETTE = ['#ffbf86','#ffecd5','#fffaf2','#c1d9ff','#de8644'];
  function circle(ctx,x,y,r) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function hash(c, r, s) {
    let n = (c * 73856093) ^ (r * 19349663) ^ (s * 83492791);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function lightOf(cell, t) {
    const n = hash(cell.c, cell.r, 1);
    const n2 = hash(cell.c, cell.r, 2);
    const period = 6.2 + n * 5.2;
    const phase = ((t / period) + n) % 1;
    let pulse = 0;
    const win = 0.16;
    if (phase < win) pulse = Math.sin((phase / win) * Math.PI);
    const wave = 0.5 + 0.5 * Math.sin(t * 0.52 + cell.c * 0.068 - cell.r * 0.035);
    const wave2 = 0.5 + 0.5 * Math.sin(t * 0.33 - cell.c * 0.04 + cell.r * 0.07 + 2.1);
    const gate = 0.28 + 0.72 * (wave * wave * 0.65 + wave2 * 0.35);
    const active = n2 > 0.32 ? 1 : 0.18;
    return clamp(pulse * gate * active, 0, 1);
  }

  function revealOf(cell, t, col0, nCols, rows) {
    const delay = ((cell.c - col0) / nCols) * 0.9 + (cell.r / rows) * 0.07;
    return easeOut(clamp((t - delay) / 0.38, 0, 1));
  }

  function pickLayout(available, data) {
    const cols = data.cols;
    const rows = data.rows;
    if (available >= 1320) {
      return { col0: 0, col1: cols, cell: 12 };
    }
    /* Mobile / narrow: crop to Europe–Africa–Asia–Australia, integer cells. */
    if (available < 700) {
      const col0 = 50; /* ~16°W, west Africa / Iberia */
      const col1 = 108; /* ~170°E, Japan / Australia / NZ */
      const n = col1 - col0;
      const cell = available / n;
      return { col0, col1, cell };
    }
    /* Mid widths: full world, largest integer cell that fits. */
    const cell = Math.max(6, Math.floor(available / cols));
    return { col0: 0, col1: cols, cell };
  }

  window.TwinzMap = {
    async mount(root, dataUrl) {
      let data = window.__MAP_DATA;
      if (!data) {
        const res = await fetch(dataUrl || "assets/map-data.json");
        data = await res.json();
      }
      const { cols, rows, land, wroclaw } = data;
      const canvas = root.querySelector("canvas");
      const chip = root.querySelector(".map-chip");
      const wrap = root.parentElement || root;

      let layout, cssW, cssH, dpr;
      let start = performance.now();
      let frozen = null;

      function availableWidth() {
        const w = wrap.clientWidth || root.clientWidth || window.innerWidth;
        return Math.max(200, Math.floor(w - parseFloat(getComputedStyle(wrap).paddingLeft) - parseFloat(getComputedStyle(wrap).paddingRight)));
      }

      const base = 'rgba(239,230,220,.38)';
      const dots = land.map(({c,r}) => ({
        c,r,accent: PALETTE[Math.floor(hash(c,r,3)*PALETTE.length)],
        highlighted: hash(c,r,5)<.065 && Math.hypot(c-wroclaw.c,r-wroclaw.r)>2
      }));
      let label, settled=false;
      const accents=dots.filter(d=>d.highlighted);
      // Clear only the physical pixels inside this grid cell, including at fractional DPR.
      function erase(x,y,pitch){
        const left=Math.round((x-pitch/2)*dpr), top=Math.round((y-pitch/2)*dpr);
        ctx.clearRect(left/dpr,top/dpr,(Math.round((x+pitch/2)*dpr)-left)/dpr,
          (Math.round((y+pitch/2)*dpr)-top)/dpr);
      }
      function placeChip() {
        if (!chip) return;
        const { col0, col1, cell } = layout;
        const markX = (wroclaw.c - col0) * cell + cell / 2;
        const markY = wroclaw.r * cell + cell / 2;
        const cw = chip.offsetWidth || 280;
        const ch = chip.offsetHeight || 34;
        const mobile = col0 > 0;
        let left, top;
        if (mobile) {
          /* Sit below the marker, inset so it never clips. */
          left = clamp(markX - cw / 2, 8, cssW - 8 - cw);
          top = markY + Math.max(16, cell + 8);
          if (top + ch > cssH - 8) top = Math.max(8, markY - 14 - ch);
        } else {
          left = markX - 14 - cw;
          top = markY - ch / 2;
          if (left < 8) left = markX + 14;
          if (top < 8) top = 8;
          if (top + ch > cssH - 8) top = cssH - 8 - ch;
        }
        label={left:Math.round(left),top:Math.round(top),cw,ch};
        chip.style.left = Math.round(left) + "px";
        chip.style.top = Math.round(top) + "px";
      }

      function applyLayout() {
        settled=false;
        layout = pickLayout(availableWidth(), data);
        const { col0, col1, cell } = layout;
        cssW = (col1 - col0) * cell;
        cssH = rows * cell;
        dpr = Math.min(3, window.devicePixelRatio || 1);
        root.style.width = cssW + "px";
        root.style.height = cssH + "px";
        canvas.style.width = cssW + "px";
        canvas.style.height = cssH + "px";
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        placeChip();

        return ctx;
      }

      let ctx = applyLayout();

      function render(t) {
        const motion = reduced || t < 0;
        const time = motion ? 99 : t;
        const { col0, col1, cell } = layout;
        const nCols = col1 - col0;
        const markX = (wroclaw.c - col0) * cell + cell / 2;
        const markY = wroclaw.r * cell + cell / 2;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Once the last dot has appeared, retain the static map on the canvas.
        const updateOnly=settled && !motion && time>=1.35;
        settled=!motion && time>=1.35;
        if(!updateOnly)ctx.clearRect(0, 0, cssW, cssH);
        const radius = cell * 5 / 16;

        for (const cellData of (updateOnly ? accents : dots)) {
          if (cellData.c < col0 || cellData.c >= col1) continue;
          const isWr = cellData.c === wroclaw.c && cellData.r === wroclaw.r;
          const rev = motion ? 1 : revealOf(cellData, time, col0, nCols, rows);
          if (rev <= 0) continue;
          if (isWr) continue;
          const x = (cellData.c-col0+.5)*cell;
          const y = (cellData.r+.5)*cell;
          const pad=radius+cell*.4;
          if(label && x>label.left-pad && x<label.left+label.cw+pad &&
             y>label.top-pad && y<label.top+label.ch+pad) continue;
          if(updateOnly)erase(x,y,cell);
          ctx.fillStyle=cellData.highlighted?cellData.accent:base;
          ctx.globalAlpha=rev;
          circle(ctx,x,y,radius*(.45+.55*rev));
          if(!motion && cellData.highlighted) {
            ctx.globalAlpha=rev*lightOf(cellData,time)*.8;
            ctx.fillStyle='#fffaf2';
            circle(ctx,x,y,radius);
          }
        }
        ctx.globalAlpha = 1;

        if (wroclaw.c >= col0 && wroclaw.c < col1) {
          const wrRev = motion ? 1 : revealOf({ c: wroclaw.c, r: wroclaw.r }, time, col0, nCols, rows);
          if (wrRev > 0) {
            const pulse = motion ? 1 : 0.62 + 0.38 * (0.5 + 0.5 * Math.sin((time * Math.PI * 2) / 2.4));
            if(updateOnly)erase(markX,markY,cell);
            ctx.globalAlpha=wrRev;
            ctx.fillStyle='#eaab78';
            circle(ctx,markX,markY,cell*(.37+.1*pulse));
            ctx.globalAlpha = 1;
          }
        }

        if (chip && !updateOnly) {
          const chipT = motion ? 1 : easeOut(clamp((time - 0.7) / 0.45, 0, 1));
          chip.style.opacity = String(chipT);
        }
      }

      let visible = false;
      let hiddenAt = 0;
      let looping = false, lastPaint=-Infinity;
      function loop(now) {
        looping = false;
        if (frozen != null || !visible) return;
        if(!settled || now-lastPaint>=32){
          render((now-start)/1000);
          lastPaint=now;
        }
        if (!reduced) {
          looping = true;
          requestAnimationFrame(loop);
        }
      }
      new IntersectionObserver(function (entries) {
        const on = entries[0].isIntersecting;
        if (!on) {
          hiddenAt = performance.now();
          visible = false;
          return;
        }
        if (hiddenAt) start += performance.now() - hiddenAt;
        hiddenAt = 0;
        visible = true;
        if (!reduced && frozen == null && !looping) { looping=true; requestAnimationFrame(loop); }
      }).observe(root);

      window.__mapRender = function (t) {
        frozen = t;
        render(t);
        placeChip();
      };
      window.__mapResume = function () {
        frozen = null;
        start = performance.now();
        if (!reduced && visible && !looping) {looping=true;requestAnimationFrame(loop);}
      };
      window.__mapRelayout = function () {
        ctx = applyLayout();
        const t = frozen != null ? frozen : (reduced ? 99 : (performance.now() - start) / 1000);
        render(t);
        placeChip();
      };
      window.__mapData = data;
      window.__mapLayout = function () { return { ...layout, cssW, cssH }; };

      let resizeTimer;
      window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { window.__mapRelayout(); }, 80);
      });

      if (reduced) render(99);
      if(document.fonts) document.fonts.ready.then(window.__mapRelayout);

      return { render, data };
    },
  };
  function boot() {
    const root = document.querySelector(".worldmap");
    if (root) window.TwinzMap.mount(root);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
