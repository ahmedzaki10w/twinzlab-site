/* Home: A studio, open both ways. Dot-grid icons above 01 / 02 / 03. */
(function () {
  const CREAM = "#EFE6DC";
  const PEACH = "#EAAB78";
  const SIZE = 56;
  const R = 3.15;          // diameter 6.3; tight even gaps, like the reference
  const G = 8;             // shared grid step for arrow + chevrons
  const STAGGER = 200;     // ms per column, matching the site's other reveals
  const NS = "http://www.w3.org/2000/svg";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }

  function makeCircles(svg, n, accentIndex) {
    svg.replaceChildren();
    const nodes = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("r", String(R));
      if (i === accentIndex) c.setAttribute("class", "accent");
      svg.appendChild(c);
      nodes.push(c);
    }
    return nodes;
  }

  function place(nodes, pts) {
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute("cx", pts[i][0].toFixed(2));
      nodes[i].setAttribute("cy", pts[i][1].toFixed(2));
    }
  }

  /* ------------------------------------------------------------------ */
  /*  01  Forward arrow — 7 dots. The chevron breathes: it holds, then  */
  /*      eases flat onto the shaft and springs back, like the ref clip. */
  /*      (The clip is a vertical squeeze, not a conveyor snap.)         */
  /* ------------------------------------------------------------------ */
  const arrowSvg = document.getElementById("icon-arrow");
  const arrowNodes = makeCircles(arrowSvg, 7, 4); // accent: the tip
  // Rest pose, left-aligned, vertically centred in the 56 box.
  //   . (2,0)
  //     . (3,1)
  // . . .  (0,2) (2,2) (4,2)   tail, spine, tip
  //     . (3,3)
  //   . (2,4)
  const arrowOx = R;
  const arrowH = 4 * G + 2 * R;
  const arrowOy = (SIZE - arrowH) / 2 + R;
  const ARROW = {
    // [xG, yG, squeezes?] — tail/spine/tip stay on the midline
    dots: [
      [2, 0, 1],
      [3, 1, 1],
      [0, 2, 0],
      [2, 2, 0],
      [4, 2, 0], // tip
      [3, 3, 1],
      [2, 4, 1],
    ],
  };
  const ARROW_PERIOD = 2500;
  const ARROW_HOLD = 1700;
  const ARROW_SQUEEZE = 400;
  const ARROW_EXPAND = 400;

  function arrowPoints(localMs) {
    let phase = localMs % ARROW_PERIOD;
    let squish = 0; // 0 expanded, 1 flat
    if (phase < ARROW_HOLD) {
      squish = 0;
    } else if (phase < ARROW_HOLD + ARROW_SQUEEZE) {
      squish = easeInOut((phase - ARROW_HOLD) / ARROW_SQUEEZE);
    } else {
      squish = 1 - easeInOut((phase - ARROW_HOLD - ARROW_SQUEEZE) / ARROW_EXPAND);
    }
    return ARROW.dots.map(([gx, gy, s]) => {
      const y = lerp(gy, 2, squish * s);
      return [arrowOx + gx * G, arrowOy + y * G];
    });
  }

  /* ------------------------------------------------------------------ */
  /*  02  Chevrons — 10 dots on a 7×5 grid. Inward >< holds, eases      */
  /*      horizontally through two columns into outward <> (a ring),    */
  /*      holds, and returns. Same y-rows the whole way.                */
  /* ------------------------------------------------------------------ */
  const chevSvg = document.getElementById("icon-chevrons");
  const chevNodes = makeCircles(chevSvg, 10, 5); // accent: right mid (outer when open)
  const chevW = 6 * G + 2 * R;
  const chevH = 4 * G + 2 * R;
  const chevOx = R;
  const chevOy = (SIZE - chevH) / 2 + R;
  // Pairs travel along a row: inward -> outward
  const CHEV = [
    // [inX, outX, y]
    [0, 2, 0],
    [6, 4, 0],
    [1, 1, 1],
    [5, 5, 1],
    [2, 0, 2],
    [4, 6, 2],
    [1, 1, 3],
    [5, 5, 3],
    [0, 2, 4],
    [6, 4, 4],
  ];
  const CHEV_PERIOD = 6000;
  const CHEV_HOLD_IN = 2200;
  const CHEV_TO_OUT = 800;
  const CHEV_HOLD_OUT = 2200;
  const CHEV_TO_IN = 800;

  function chevronT(localMs) {
    const phase = localMs % CHEV_PERIOD;
    if (phase < CHEV_HOLD_IN) return 0;
    if (phase < CHEV_HOLD_IN + CHEV_TO_OUT) {
      return easeInOut((phase - CHEV_HOLD_IN) / CHEV_TO_OUT);
    }
    if (phase < CHEV_HOLD_IN + CHEV_TO_OUT + CHEV_HOLD_OUT) return 1;
    return 1 - easeInOut((phase - CHEV_HOLD_IN - CHEV_TO_OUT - CHEV_HOLD_OUT) / CHEV_TO_IN);
  }
  function chevronPoints(localMs) {
    const t = chevronT(localMs);
    return CHEV.map(([ix, ox, y]) => [
      chevOx + lerp(ix, ox, t) * G,
      chevOy + y * G,
    ]);
  }

  /* ------------------------------------------------------------------ */
  /*  03  Bar chart — 3 columns × 4 slots, 9 visible dots at rest.      */
  /*      Heights 2/3/4 hold, ease to 4/3/2, hold, and return.          */
  /*      Extra dots merge into the current peak and split upward.      */
  /* ------------------------------------------------------------------ */
  const barsSvg = document.getElementById("icon-bars");
  const barsNodes = makeCircles(barsSvg, 12, 11); // up to 4 per column; accent: right-bar base (last of col 3)
  const GH = 16;
  const GV = 12;
  const barsW = 2 * GH + 2 * R;
  const barsH = 3 * GV + 2 * R;
  const barsOx = R;
  const barsOy = (SIZE - barsH) / 2 + R;
  const BAR_PERIOD = 6000;
  const BAR_HOLD_A = 2100;
  const BAR_MOVE = 900;
  const BAR_HOLD_B = 2100;
  const HEIGHTS_A = [2, 3, 4];
  const HEIGHTS_B = [4, 3, 2];

  function barT(localMs) {
    const phase = localMs % BAR_PERIOD;
    if (phase < BAR_HOLD_A) return 0;
    if (phase < BAR_HOLD_A + BAR_MOVE) {
      return easeInOut((phase - BAR_HOLD_A) / BAR_MOVE);
    }
    if (phase < BAR_HOLD_A + BAR_MOVE + BAR_HOLD_B) return 1;
    return 1 - easeInOut((phase - BAR_HOLD_A - BAR_MOVE - BAR_HOLD_B) / BAR_MOVE);
  }

  // Continuous height h (1–4). Full dots sit on the bottom grid rows;
  // a fractional remainder is a single traveling peak that is born on
  // the current top and slides to the next row. Its radius shrinks near
  // the parent so a split or merge never turns into a capsule.
  function columnDots(h) {
    const dots = []; // {y, r}, top → base
    const full = Math.floor(h + 1e-9);
    const frac = h - full;
    if (frac > 0.001 && full < 4) {
      const dist = frac * GV;
      dots.push({ y: 4 - h, r: Math.min(R, dist / 2) });
    }
    for (let i = full - 1; i >= 0; i--) dots.push({ y: 3 - i, r: R });
    return dots;
  }

  function placeBars(nodes, localMs) {
    const t = barT(localMs);
    for (let col = 0; col < 3; col++) {
      const h = lerp(HEIGHTS_A[col], HEIGHTS_B[col], t);
      const dots = columnDots(h); // last is the baseline
      const base = nodes[col * 4 + 3];
      const upper = dots.slice(0, -1);
      for (let slot = 0; slot < 3; slot++) {
        const c = nodes[col * 4 + slot];
        if (slot < upper.length) {
          c.setAttribute("cx", (barsOx + col * GH).toFixed(2));
          c.setAttribute("cy", (barsOy + upper[slot].y * GV).toFixed(2));
          c.setAttribute("r", upper[slot].r.toFixed(2));
        } else {
          c.setAttribute("r", "0");
        }
      }
      const b = dots[dots.length - 1];
      base.setAttribute("cx", (barsOx + col * GH).toFixed(2));
      base.setAttribute("cy", (barsOy + b.y * GV).toFixed(2));
      base.setAttribute("r", b.r.toFixed(2));
    }
  }

  const icons = [
    { nodes: arrowNodes, points: arrowPoints },
    { nodes: chevNodes, points: chevronPoints },
  ];

  function drawAt(globalMs) {
    icons.forEach((icon, i) => {
      const local = reduced ? 0 : Math.max(0, globalMs - i * STAGGER);
      place(icon.nodes, icon.points(local));
    });
    const barsLocal = reduced ? 0 : Math.max(0, globalMs - 2 * STAGGER);
    placeBars(barsNodes, barsLocal);
  }

  let raf = 0;
  let t0 = null;
  function tick(now) {
    if (t0 == null) t0 = now;
    drawAt(now - t0);
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (reduced || raf) return;
    t0 = null;
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  drawAt(0);
  if (reduced) return;
  var section = document.querySelector(".studio");
  if (!section) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        start();
        io.disconnect();
      }
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  io.observe(section);
  requestAnimationFrame(function () {
    var r = section.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.88) start();
  });
})();
