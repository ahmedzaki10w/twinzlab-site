/* Lab article reading progress: a 3-row mosaic of 4px cells.
   Mosaic of brand-derived square cells (peach / cream / blue) in a slowly drifting
   low-frequency noise field. Fill snaps column by column with a ragged leading edge. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROWS = 3;
  var CELL = 4;

  /* Brand + tints, ordered as a peach → cream → blue ramp so mixes stay clean. */
  var RAMP = [
    [0.00, 0xC47E48],
    [0.12, 0xD4925A],
    [0.24, 0xEAAB78],
    [0.36, 0xF3C399],
    [0.48, 0xEFE6DC],
    [0.58, 0xE4E4EE],
    [0.72, 0xC1D9FF],
    [0.86, 0xA8C6F0],
    [1.00, 0xD6E6FF]
  ];

  /* Per-row leading-edge offsets, in columns. Rows stay a column or two out of step. */
  var EDGE = [1, 0, 2];

  var el = null, canvas = null, ctx = null, pctEl = null;
  var cols = 0, rows = ROWS, cellPx = 4, dpr = 1;
  var progress = 0, shownCol = -1;
  var raf = 0, t0 = 0, lastPaintT = -1;
  var img = null, data = null;

  function hash2(ix, iy){
    var n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function fade(t){ return t * t * t * (t * (t * 6 - 15) + 10); }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function vnoise(x, y){
    var x0 = Math.floor(x), y0 = Math.floor(y);
    var fx = fade(x - x0), fy = fade(y - y0);
    var v00 = hash2(x0, y0), v10 = hash2(x0 + 1, y0);
    var v01 = hash2(x0, y0 + 1), v11 = hash2(x0 + 1, y0 + 1);
    return lerp(lerp(v00, v10, fx), lerp(v01, v11, fy), fy);
  }
  /* Two-octave value noise, domain-warped for soft painterly blobs. */
  function field(x, y){
    var wx = vnoise(x * 0.55 + 8.1, y * 0.55 + 2.4);
    var wy = vnoise(x * 0.55 + 31.7, y * 0.55 + 19.2);
    var n1 = vnoise(x + wx * 1.35, y + wy * 1.35);
    var n2 = vnoise(x * 1.85 + 40.0, y * 1.85 + 7.5);
    return n1 * 0.78 + n2 * 0.22;
  }
  function unpack(hex){ return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]; }
  function rampColor(u){
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    var i = 1;
    while (i < RAMP.length && RAMP[i][0] < u) i++;
    var a = RAMP[i - 1], b = RAMP[i];
    var t = (u - a[0]) / (b[0] - a[0] || 1);
    /* Smoothstep so regions linger on brand colours instead of sitting in muddy mids. */
    t = t * t * (3 - 2 * t);
    var A = unpack(a[1]), B = unpack(b[1]);
    return [
      Math.round(lerp(A[0], B[0], t)),
      Math.round(lerp(A[1], B[1], t)),
      Math.round(lerp(A[2], B[2], t))
    ];
  }
  /* Bias the noise toward peach / cream / blue attractors so the field isn't a uniform soup. */
  function cluster(n){
    var a = 0.22, b = 0.48, c = 0.78;
    var da = Math.abs(n - a), db = Math.abs(n - b), dc = Math.abs(n - c);
    var nearest = da < db ? (da < dc ? a : c) : (db < dc ? b : c);
    return lerp(n, nearest, 0.42);
  }

  function colorAt(c, r, t){
    /* Slow drift: ~2–3 cells over ~8s, plus a gentle hue rock. ~0.3 noticeable changes/sec. */
    var driftX = reduce ? 0 : t * 0.055;
    var driftY = reduce ? 0 : t * 0.018;
    var hue = reduce ? 0 : Math.sin(t * 0.22) * 0.045;
    var x = c * 0.072 + driftX;
    var y = r * 0.38 + driftY;
    var u = cluster(field(x, y) + hue);
    var rgb = rampColor(u);
    /* Slight per-pixel tone variation — mosaic, not confetti. */
    var v = vnoise(c * 0.37 + 90.2 + driftX * 0.4, r * 1.1 + 14.6);
    var d = (v - 0.5) * 22;
    return [
      clamp8(rgb[0] + d),
      clamp8(rgb[1] + d * 0.9),
      clamp8(rgb[2] + d * 0.75)
    ];
  }
  function clamp8(x){ return x < 0 ? 0 : x > 255 ? 255 : x | 0; }

  /* Unfilled cell: cream #EFE6DC at ~6% over #17100B, with a hair of per-cell variation
     so the empty grid stays visible. */
  function unfilled(c, r){
    var v = vnoise(c * 0.9, r * 1.7 + 3.3);
    var a = 0.045 + v * 0.03; /* 4.5–7.5% */
    return [
      clamp8(23 + (239 - 23) * a),
      clamp8(16 + (230 - 16) * a),
      clamp8(11 + (220 - 11) * a)
    ];
  }

  function filledCols(p){
    if (p >= 0.999) return cols;
    if (p <= 0) return 0;
    return Math.max(0, Math.min(cols, Math.floor(p * cols + 1e-6)));
  }
  function rowFilled(row, baseCol){
    if (baseCol <= 0) return 0;
    if (baseCol >= cols) return cols;
    var off = EDGE[row] || 0;
    /* Tiny extra jag that depends on the current front, so the edge isn't a fixed stair. */
    var jag = (hash2(baseCol * 13, row * 7) > 0.72) ? 1 : 0;
    return Math.max(0, Math.min(cols, baseCol + off + jag));
  }

  function ensureBuf(){
    var w = canvas.width, h = canvas.height;
    if (!img || img.width !== w || img.height !== h){
      img = ctx.createImageData(w, h);
      data = img.data;
    }
  }

  function paint(t, force){
    if (!ctx || !cols) return;
    var base = filledCols(progress);
    /* Always repaint on shimmer ticks; also when the quantized column changes. */
    if (!force && base === shownCol && reduce) return;
    shownCol = base;
    ensureBuf();
    var w = canvas.width, h = canvas.height;
    var cw = cellPx, ch = cellPx;
    var buf = data;
    var r, c, x0, y0, x1, y1, x, y, i, rgb, on, limit;
    for (r = 0; r < rows; r++){
      limit = rowFilled(r, base);
      y0 = r * ch;
      y1 = y0 + ch;
      for (c = 0; c < cols; c++){
        on = c < limit;
        rgb = on ? colorAt(c, r, t) : unfilled(c, r);
        x0 = c * cw;
        x1 = x0 + cw;
        for (y = y0; y < y1; y++){
          i = (y * w + x0) * 4;
          for (x = x0; x < x1; x++, i += 4){
            buf[i] = rgb[0];
            buf[i + 1] = rgb[1];
            buf[i + 2] = rgb[2];
            buf[i + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    if (pctEl){
      var n = Math.round(progress * 100);
      pctEl.textContent = n + '%';
    }
    if (el) el.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  }

  function loop(now){
    raf = 0;
    if (!t0) t0 = now;
    var t = (now - t0) / 1000;
    /* Redraw about 8 fps for the slow shimmer — light, and well above 0.3 changes/sec. */
    if (lastPaintT < 0 || now - lastPaintT > 120 || shownCol !== filledCols(progress)){
      lastPaintT = now;
      paint(t, true);
    }
    if (!reduce) raf = requestAnimationFrame(loop);
  }
  function kick(){ if (!raf) raf = requestAnimationFrame(loop); }

  function resize(){
    if (!el || !canvas) return;
    dpr = window.devicePixelRatio || 1;
    cellPx = Math.max(1, Math.round(CELL * dpr));
    rows = ROWS;
    var cssW = el.clientWidth || el.parentElement.clientWidth || 0;
    if (cssW < 2) return;
    cols = Math.max(1, Math.round(cssW * dpr / cellPx));
    var cssH = (rows * cellPx) / dpr;
    el.style.height = cssH + 'px';
    canvas.width = cols * cellPx;
    canvas.height = rows * cellPx;
    canvas.style.width = '100%';
    canvas.style.height = cssH + 'px';
    ctx = canvas.getContext('2d', { alpha: false });
    ctx.imageSmoothingEnabled = false;
    img = null;
    shownCol = -1;
    lastPaintT = -1;
    paint(reduce ? 0 : ((performance.now() - (t0 || performance.now())) / 1000), true);
    if (!reduce) kick();
  }

  function mount(node){
    if (el === node && canvas && canvas.parentNode === node) return;
    el = node;
    el.textContent = '';
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);
    pctEl = document.createElement('span');
    pctEl.className = 'sb-pct';
    pctEl.setAttribute('aria-hidden', 'true');
    pctEl.textContent = '0%';
    el.appendChild(pctEl);
    resize();
  }

  function setProgress(p){
    progress = p < 0 ? 0 : p > 1 ? 1 : p;
    if (reduce){
      paint(0, false);
    } else {
      kick();
    }
  }

  window.PixelBar = {
    mount: mount,
    resize: resize,
    setProgress: setProgress
  };

  /* If the layout script has not mounted us yet, try once the DOM is ready. */
  if (document.readyState !== 'loading'){
    var hook = document.querySelector('.sb-progress');
    if (hook && !hook.querySelector('canvas')) mount(hook);
  }
})();
