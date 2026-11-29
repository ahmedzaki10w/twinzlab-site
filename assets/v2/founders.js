/* About founders hero: cream tiles on a dark Atlantic grid, then the founder chips. */
(function () {
  const CELL = 16;
  const TILE = 12;
  const PAD = (CELL - TILE) / 2;
  const POP_WINDOW = 1400; // shuffled delays spread across ~1.4s
  const CELL_POP = 220;    // quick fade + scale per tile
  const HEAD_START = 0;
  const HEAD_DUR = 480;
  const INTRO_START = 80;
  const INTRO_DUR = 480;
  const CHIP0_START = 1380;
  const CHIP1_START = 1520;
  const CHIP_DUR = 520;
  const SEQ_END = CHIP1_START + CHIP_DUR; // 2040
  const EASE_OUT = (t) => 1 - Math.pow(1 - t, 3);
  const CHIP_PAD_X = 22;
  const CHIP_PAD_Y = 12;

  const panel = document.getElementById("panel");
  const gridEl = document.getElementById("grid");
  const copy = document.querySelector(".copy");
  const heading = copy.querySelector("h1");
  const intro = copy.querySelector(".intro");
  const chips = Array.from(document.querySelectorAll(".chip"));
  const reduce = document.documentElement.classList.contains("reduce");

  let cells = [];
  let cellNodes = [];
  let ready = false;
  let playing = false;
  let raf = 0;
  let start = 0;
  let cleared = new Set();

  function clamp01(t) {
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }

  function isMobile() {
    return window.matchMedia("(max-width:700px)").matches;
  }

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

  function scaleGrid() {
    // Desktop: fit the 1280 field to the panel width. Mobile CSS handles zoom.
    if (isMobile()) {
      gridEl.style.transform = "";
      return;
    }
    const w = panel.clientWidth;
    const s = w / 1280;
    gridEl.style.transform = s === 1 ? "" : "scale(" + s + ")";
  }

  function clearBehindChips() {
    cleared = new Set();
    if (isMobile() || !cellNodes.length) {
      cellNodes.forEach((el) => {
        el.classList.remove("cleared");
        el.style.transform = "";
      });
      return;
    }
    // Measure chips at their resting position, after typography has settled.
    const saved = chips.map((el) => el.style.transform);
    const savedOp = chips.map((el) => el.style.opacity);
    chips.forEach((el) => {
      el.style.transform = "none";
      el.style.opacity = "1";
    });
    const pr = panel.getBoundingClientRect();
    const scale = pr.width / 1280 || 1;
    const boxes = chips.map((el) => {
      const inner = el.querySelector(".chip-inner") || el;
      const r = inner.getBoundingClientRect();
      return {
        x0: (r.left - pr.left) / scale - CHIP_PAD_X,
        y0: (r.top - pr.top) / scale - CHIP_PAD_Y,
        x1: (r.right - pr.left) / scale + CHIP_PAD_X,
        y1: (r.bottom - pr.top) / scale + CHIP_PAD_Y,
      };
    });
    chips.forEach((el, i) => {
      el.style.transform = saved[i];
      el.style.opacity = savedOp[i];
    });

    for (let i = 0; i < cells.length; i++) {
      const c = cells[i].c, r = cells[i].r;
      let hit = false;
      for (const b of boxes) {
        const c0 = Math.floor(b.x0 / CELL);
        const r0 = Math.floor(b.y0 / CELL);
        const c1 = Math.ceil(b.x1 / CELL);
        const r1 = Math.ceil(b.y1 / CELL);
        if (c >= c0 && c < c1 && r >= r0 && r < r1) {
          hit = true;
          break;
        }
      }
      if (hit) {
        cleared.add(i);
        cellNodes[i].classList.add("cleared");
        cellNodes[i].style.opacity = "0";
        cellNodes[i].style.transform = "none";
      } else {
        cellNodes[i].classList.remove("cleared");
      }
    }
  }

  function apply(ms) {
    if (!ready) return;
    for (let i = 0; i < cells.length; i++) {
      if (cleared.has(i)) {
        cellNodes[i].style.opacity = "0";
        cellNodes[i].style.transform = "none";
        continue;
      }
      const t = EASE_OUT(clamp01((ms - cells[i].d) / CELL_POP));
      cellNodes[i].style.opacity = t;
      const s = 0.45 + 0.55 * t;
      cellNodes[i].style.transform = t <= 0 ? "scale(0.45)" : t >= 1 ? "none" : "scale(" + s + ")";
    }
    const ht = EASE_OUT(clamp01((ms - HEAD_START) / HEAD_DUR));
    heading.style.opacity = ht;
    heading.style.transform = "translateY(" + ((1 - ht) * 14) + "px)";
    const it = EASE_OUT(clamp01((ms - INTRO_START) / INTRO_DUR));
    intro.style.opacity = it;
    intro.style.transform = "translateY(" + ((1 - it) * 12) + "px)";
    chips.forEach((el, i) => {
      const startAt = i === 0 ? CHIP0_START : CHIP1_START;
      const t = EASE_OUT(clamp01((ms - startAt) / CHIP_DUR));
      el.style.opacity = t;
      el.style.transform = "translateY(" + ((1 - t) * 16) + "px)";
    });
  }

  function setTime(ms) {
    if (raf) cancelAnimationFrame(raf);
    playing = false;
    apply(ms);
  }

  function playFrom(ms) {
    if (raf) cancelAnimationFrame(raf);
    if (reduce) {
      apply(4000);
      return;
    }
    start = performance.now() - (ms || 0);
    playing = true;
    const tick = (now) => {
      if (!playing) return;
      const t = now - start;
      apply(t);
      if (t < SEQ_END) raf = requestAnimationFrame(tick);
      else {
        apply(4000);
        playing = false;
      }
    };
    raf = requestAnimationFrame(tick);
  }

  function build(data) {
    const frag = document.createDocumentFragment();
    cells = data.cells;
    assignDelays(cells);
    cellNodes = new Array(cells.length);
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      const el = document.createElement("i");
      el.className = "cell";
      el.style.left = (c.c * CELL + PAD) + "px";
      el.style.top = (c.r * CELL + PAD) + "px";
      frag.appendChild(el);
      cellNodes[i] = el;
    }
    gridEl.appendChild(frag);
    scaleGrid();
    const start = () => {
      // Two frames so typography/layout (and panel scale) have settled
      // before we snap-clear tiles behind the chips.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          clearBehindChips();
          ready = true;
          if (reduce) {
            apply(4000);
            return;
          }
          apply(0);
          const io = new IntersectionObserver(
            (entries) => {
              entries.forEach((en) => {
                if (en.isIntersecting && !panel.dataset.played) {
                  panel.dataset.played = "1";
                  playFrom(0);
                }
              });
            },
            { threshold: 0.28 }
          );
          io.observe(panel);
        });
      });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
    else start();
  }

  window.addEventListener("resize", () => {
    scaleGrid();
    if (ready) clearBehindChips();
  });

  fetch("/assets/v2/founders/grid.json")
    .then((r) => r.json())
    .then(build)
    .catch((err) => console.error("grid.json", err));
})();
