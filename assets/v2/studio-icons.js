/* Dot-grid icons: Home "A studio, open both ways" (Our apps / Collaborations /
   Investment), About Mission / Vision, and the About Values icons
   (Clarity / Iterate / Purpose / Craft / Explore).

   Geometry: exact dot centres from Ahmed's Figma icons (116 px frames,
   dots 8 px, pitch ~11.4 x 11). Colours as drawn: white, one #EAAB78 accent.

   Motion: measured from his reference clip (frame by frame, 30 fps):
   - dots KEEP THEIR SIZE (blob area 52 px median, p5-p95 48-60) and never
     fade: they physically slide between two grid poses, overlapping while
     they cross (ink area is constant to 0.5 % on the chevrons);
   - one shared 5.0 s loop, long holds (about 2 s) and short moves;
   - arrow family: squeeze onto the mid line (ease-in 0.36 s, flat 0.10 s,
     snap back with an ease-out-expo 0.33 s), beat every 2.5 s;
   - chevron family: row-wise mirror flip, ~0.57 s, out at 2.30 s, back at 4.55 s;
   - bar family: row-wise mirror flip, bottom rows first, 0.70 s per row,
     A to B from 2.17 s, B to A from 4.53 s.
   prefers-reduced-motion: static Figma pose. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const WHITE = "#FFFFFF";
  const PEACH = "#EAAB78";
  const R = 4;               // Figma dot radius (8 px)
  const LOOP = 5.0;          // seconds, shared by every icon
  const START_PHASE = 0.95;  // first frame is just after every move has settled

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
  const smooth = (t) => t * t * (3 - 2 * t);

  /* ---- measured profiles ------------------------------------------------ */
  // Arrow-family squeeze: 0 = rest, 1 = flat on the mid line. Beat every 2.5 s.
  const SQ_START = 0.05, SQ_IN = 0.36, SQ_FLAT = 0.10, SQ_OUT = 0.33, SQ_BEAT = 2.5;
  function squeeze(phase) {
    const t = (((phase - SQ_START) % SQ_BEAT) + SQ_BEAT) % SQ_BEAT;
    if (t < SQ_IN) return Math.pow(t / SQ_IN, 1.8);
    if (t < SQ_IN + SQ_FLAT) return 1;
    const u = clamp01((t - SQ_IN - SQ_FLAT) / SQ_OUT);
    const q = (Math.pow(2, -10 * u) - Math.pow(2, -10)) / (1 - Math.pow(2, -10));
    return q;
  }
  // Chevron-family flip: 0 = in (> <), 1 = out (< >).
  const CH_OUT = 2.30, CH_MOVE = 0.57, CH_BACK = 4.55;
  function flip(phase) {
    const t = (((phase - CH_OUT) % LOOP) + LOOP) % LOOP;
    if (t < CH_MOVE) return smooth(t / CH_MOVE);
    if (t < CH_BACK - CH_OUT) return 1;
    if (t < CH_BACK - CH_OUT + CH_MOVE) return 1 - smooth((t - (CH_BACK - CH_OUT)) / CH_MOVE);
    return 0;
  }
  // Bar-family flip, per row. Row 0 is the bottom row (moves first).
  const BAR_AB = 2.17, BAR_BA = 4.53, BAR_ROW = 0.70, BAR_SPAN = 0.33; // BAR_SPAN = whole-stack stagger
  function skew(tn) {
    const u = Math.pow(clamp01(tn), 2.1);
    return (u * u) / (u * u + (1 - u) * (1 - u));
  }
  function barFlip(phase, row, rows) {
    const d = rows > 1 ? (BAR_SPAN * row) / (rows - 1) : 0;
    const t = (((phase - BAR_AB - d) % LOOP) + LOOP) % LOOP;
    const back = BAR_BA - BAR_AB;
    if (t < BAR_ROW) return skew(t / BAR_ROW);
    if (t < back) return 1;
    if (t < back + BAR_ROW) return 1 - skew((t - back) / BAR_ROW);
    return 0;
  }

  /* ---- icon definitions (Figma coordinates, 116 box) ---------------------- */
  const X = 11.375; // Figma column pitch
  // Each dot: rest pose a = [x, y], second pose b = [x, y], accent flag.
  const sqY = (pts, mid) => pts.map((p) => ({ a: [p[0], p[1]], b: [p[0], mid], acc: p[2] === 1 }));
  const sqX = (pts, line) => pts.map((p) => ({ a: [p[0], p[1]], b: [line, p[1]], acc: p[2] === 1 }));

  // Our apps 273:14811, 13 dots. Diamond ring + centre; squeezes onto the mid line (the Home arrow's move, both ways).
  const OURAPPS = sqY([
    [58, 25], [46.63, 36], [69.38, 36], [35.25, 47], [80.75, 47], [23.88, 58], [58, 58], [92.13, 58],
    [35.25, 69], [80.75, 69], [46.63, 80], [69.38, 80], [58, 91],
  ], 58);

  // Collaborations 273:14826, 10 dots. Rows mirror about x=58; peach = right inner tip.
    const COLLAB = [
    [29.56, 36, 0], [86.44, 36, 0], [40.94, 47, 0], [75.06, 47, 0], [52.31, 58, 0], [63.69, 58, 1],
    [40.94, 69, 0], [75.06, 69, 0], [29.56, 80, 0], [86.44, 80, 0],
  ].map((p) => {
    // Same pairs as the ref chevrons: outer rows slide inward, the tip row slides out, middle rows hold.
    const y = p[1], x = p[0];
    let x2;
    if (y === 36 || y === 80) x2 = x < 58 ? 52.31 : 63.69;
    else if (y === 58) x2 = x < 58 ? 29.56 : 86.44;
    else x2 = x;                 // rows 47/69 hold; rows 36/80 and the tips pass through their column
    return { a: [x, y], b: [x2, y], acc: p[2] === 1 };
  });

  // Investment 273:14838, 15 dots. 4/5/6 bars, mirror about x=58 row by row. Peach = top of tallest.
  const BAR_ROWS = [85.5, 74.5, 63.5, 52.5, 41.5, 30.5]; // bottom to top
  const BAR_PTS = [
    [80.75, 30.5, 1], [58, 41.5, 0], [80.75, 41.5, 0], [35.25, 52.5, 0], [58, 52.5, 0], [80.75, 52.5, 0],
    [35.25, 63.5, 0], [58, 63.5, 0], [80.75, 63.5, 0], [35.25, 74.5, 0], [58, 74.5, 0], [80.75, 74.5, 0],
    [35.25, 85.5, 0], [58, 85.5, 0], [80.75, 85.5, 0],
  ];
  const INVEST = BAR_PTS.map((p) => ({
    a: [p[0], p[1]], b: [116 - p[0], p[1]], acc: p[2] === 1, row: BAR_ROWS.indexOf(p[1]),
  }));

  // Mission 273:14795 (in section 273:14941), 14 dots. Pole stays; the cloth furls onto the pole and unfurls.
  const MISSION = sqX([
    [35.25, 25], [35.25, 36], [46.63, 36], [35.25, 47], [58, 47], [35.25, 58], [69.38, 58],
    [35.25, 69], [46.63, 69], [58, 69], [69.38, 69], [80.75, 69], [35.25, 80], [35.25, 91],
  ], 35.25);

  // Vision 273:14855 (in section 273:14923), 15 dots. Lids close onto the mid line and open again (a blink).
  const VISION = sqY([
    [46.63, 36], [58, 36], [69.38, 36], [35.25, 47], [80.75, 47], [23.88, 58], [35.25, 58], [58, 58],
    [80.75, 58], [92.13, 58], [35.25, 69], [80.75, 69], [46.63, 80], [58, 80], [69.38, 80],
  ], 58);


  /* ---- Values (Figma section 258:13822; loose copies 273:14770 / 14752 / 14733 / 14872 / 14889) ---- */
  const VAL = {
    clarity: [[24.16,43],[24.16,54],[35.53,32],[35.53,43],[35.53,54],[35.53,65],[46.91,32],[46.91,43],[46.91,54],[46.91,65],[46.91,76],[58.28,32],[58.28,43],[58.28,54],[58.28,65],[58.28,76],[58.28,87],[69.66,32],[69.66,43,1],[69.66,76],[81.03,32],[81.03,65],[92.41,43],[92.41,54]],
    iterate: [[23.88,57.68],[23.88,68.68],[35.25,79.68],[46.63,90.68],[58,24.68],[46.63,24.68],[58,35.68],[58,13.68],[58,79.68],[58,102.32],[58,90.68],[69.38,24.68],[69.38,90.68,1],[80.75,35.68],[92.13,46.68],[92.13,57.68]],
    purpose: [[23.88,58],[35.25,58],[46.63,47],[46.63,58],[46.63,69],[58,25],[58,36],[58,47],[58,58,1],[58,69],[58,80],[58,91],[69.38,47],[69.38,58],[69.38,69],[80.75,58],[92.13,58]],
    craft:   [[23.88,69],[23.88,80],[23.88,91,1],[35.25,58],[35.25,80],[35.25,91],[46.63,47],[46.63,91],[58,36],[58,80],[69.38,25],[69.38,69],[80.75,36],[80.75,58],[92.13,47]],
    explore: [[23.88,47],[23.88,58],[23.88,69],[35.25,36],[35.25,47],[35.25,58],[35.25,69],[35.25,80],[46.63,25],[46.63,36],[46.63,58],[46.63,80],[46.63,91],[58,25],[58,47],[58,58,1],[58,69],[58,91],[69.38,25],[69.38,36],[69.38,58],[69.38,80],[69.38,91],[80.75,36],[80.75,47],[80.75,58],[80.75,69],[80.75,80],[92.13,47],[92.13,58],[92.13,69]],
  };
  const vdot = (p, b, row) => ({ a: [p[0], p[1]], b: b, acc: p[2] === 1, row: row });
  const rowOf = (y, base, pitch) => Math.round((base - y) / pitch); // 0 = bottom row

  // Clarity: the gem's clear window swaps sides (mirror flip, bottom row first, like the bars).
  const CLARITY = VAL.clarity.map((p) => vdot(p, [116.56 - p[0], p[1]], rowOf(p[1], 87, 11)));
  // Craft: the pencil turns to write the other way (mirror flip, bottom row first).
  const CRAFT = VAL.craft.map((p) => vdot(p, [116 - p[0], p[1]], rowOf(p[1], 91, 11)));
  // Iterate: the loop turns half a turn; each dot slides through the middle to its opposite partner.
  const ITER = VAL.iterate.map((p) => {
    let best = 0, bd = 1e9;
    VAL.iterate.forEach((q, j) => { const d = Math.pow(q[0] - (116 - p[0]), 2) + Math.pow(q[1] - (116 - p[1]), 2); if (d < bd) { bd = d; best = j; } });
    return vdot(p, [VAL.iterate[best][0], VAL.iterate[best][1]], rowOf(p[1], 102.32, 11));
  });
  // Purpose: the arms pull back onto the core and spring out again (the arrow's squeeze beat).
  const PURPOSE = VAL.purpose.map((p) => {
    const dx = p[0] - 58, dy = p[1] - 58;
    let b = [p[0], p[1]];
    if (Math.abs(dx) > 14 && Math.abs(dy) < 4) b = [58 + Math.sign(dx) * X, p[1]];
    else if (Math.abs(dy) > 14 && Math.abs(dx) < 4) b = [p[0], 58 + Math.sign(dy) * 11];
    return vdot(p, b, 0);
  });
  // Explore: the compass turns a quarter each beat (two beats = half a turn, which maps the icon onto itself).
  const PX = 11.375, PY = 11;
  const rotK = (p, k) => {
    const dx = p[0] - 58, dy = p[1] - 58;
    if (k === 0) return [p[0], p[1]];
    if (k === 1) return [58 - dy * (PX / PY), 58 + dx * (PY / PX)];
    return [58 - dx, 58 - dy];
  };
  function exploreAt(phase) {
    const t = (((phase - CH_OUT) % LOOP) + LOOP) % LOOP;
    const back = CH_BACK - CH_OUT;
    let k0 = 2, e = 0;
    if (t < CH_MOVE) { k0 = 0; e = smooth(t / CH_MOVE); }
    else if (t < back) { k0 = 1; e = 0; }
    else if (t < back + CH_MOVE) { k0 = 1; e = smooth((t - back) / CH_MOVE); }
    return VAL.explore.map((p) => {
      const a = rotK(p, k0), b = rotK(p, k0 + 1);
      return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
    });
  }
  const EXPLORE = VAL.explore.map((p) => vdot(p, [p[0], p[1]], 0));

  const SPECS = {
    "ourapps": { dots: OURAPPS, clock: (ph) => squeeze(ph), view: [19.88, 21, 76.25, 74] },
    "collab":  { dots: COLLAB,  clock: (ph) => flip(ph),    view: [25.56, 21, 64.88, 74] },
    "invest":  { dots: INVEST,  clock: null,                view: [31.25, 21, 53.5, 74] },
    "mission": { dots: MISSION, clock: (ph) => squeeze(ph), view: [0, 0, 116, 116] },
    "vision":  { dots: VISION,  clock: (ph) => squeeze(ph), view: [0, 0, 116, 116] },
    // Values: delay (s) before the first move, in reading order. Same loop and clocks as above.
    "clarity": { dots: CLARITY, clock: null, rows: 6, view: [0, 0, 116, 116], delay: 0.00 },
    "iterate": { dots: ITER, clock: null, rows: 9, view: [0, 0, 116, 116], delay: 0.15 },
    "purpose": { dots: PURPOSE, clock: (ph) => squeeze(ph), view: [0, 0, 116, 116], delay: 0.30 },
    "craft":   { dots: CRAFT, clock: null, rows: 7, view: [0, 0, 116, 116], delay: 0.45 },
    "explore": { dots: EXPLORE, clock: null, custom: exploreAt, view: [0, 0, 116, 116], delay: 0.60 },
  };

  function build(svg, spec) {
    svg.replaceChildren();
    const v = spec.view;
    svg.setAttribute("viewBox", v.join(" "));
    svg.setAttribute("width", String(v[2]));
    svg.setAttribute("height", String(v[3]));
    return spec.dots.map((d) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("r", String(R));
      c.setAttribute("fill", d.acc ? PEACH : WHITE);
      if (d.acc) c.setAttribute("class", "accent");
      svg.appendChild(c);
      return c;
    });
  }
  function draw(nodes, spec, phase) {
    if (spec.custom) {
      const pts = spec.custom(phase);
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].setAttribute("cx", pts[i][0].toFixed(2));
        nodes[i].setAttribute("cy", pts[i][1].toFixed(2));
      }
      return;
    }
    const rows = spec.rows || 6;
    for (let i = 0; i < nodes.length; i++) {
      const d = spec.dots[i];
      const p = spec.clock ? spec.clock(phase) : barFlip(phase, d.row, rows);
      nodes[i].setAttribute("cx", lerp(d.a[0], d.b[0], p).toFixed(2));
      nodes[i].setAttribute("cy", lerp(d.a[1], d.b[1], p).toFixed(2));
    }
  }

  const IDS = { ourapps: "icon-arrow", collab: "icon-chevrons", invest: "icon-bars", mission: "icon-mission", vision: "icon-vision" };
  const found = [];
  Object.keys(IDS).forEach((key) => {
    const svg = document.getElementById(IDS[key]);
    if (!svg) return;
    found.push({ svg, spec: SPECS[key], nodes: build(svg, SPECS[key]), delay: 0 });
  });
  document.querySelectorAll("svg[data-dicon]").forEach((svg) => {
    const spec = SPECS[svg.getAttribute("data-dicon")];
    if (!spec) return;
    found.push({ svg, spec, nodes: build(svg, spec), delay: spec.delay || 0 });
  });
  if (!found.length) return;
  // Rest pose (Figma): phase 0.95 is settled for every icon.
  found.forEach((f) => draw(f.nodes, f.spec, START_PHASE));
  if (reduced) return;

  let raf = 0, t0 = null;
  function tick(now) {
    const el = (now - t0) / 1000;
    found.forEach((f) => {
      // each icon waits out its own delay at rest, then joins the shared 5.0 s loop
      const phase = (START_PHASE + Math.max(0, el - f.delay)) % LOOP;
      draw(f.nodes, f.spec, phase);
    });
    raf = requestAnimationFrame(tick);
  }
  function start() {
    if (raf) return;
    if (t0 == null) t0 = performance.now();   // one continuous clock; pausing off-screen does not reset it
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  // Run only while an icon is on screen.
  if (!("IntersectionObserver" in window)) { start(); return; }
  const visible = new Set();
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
    });
    if (visible.size) start(); else stop();
  }, { rootMargin: "0px 0px -8% 0px" });
  found.forEach((f) => io.observe(f.svg));
})();
