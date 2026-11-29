(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMobile = window.matchMedia("(max-width: 700px)").matches;
  var fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var heading = document.querySelector(".vc.vh");
  var headingEl = heading && heading.querySelector("h2");
  var cells = Array.prototype.slice.call(document.querySelectorAll(".vc.rv"));

  var CREAM = "#EFE6DC";
  var PEACH = "#EAAB78";

  // Master sequence (desktop). Times in ms.
  // Heading first, then values every STAGGER ms. Each value: rule+title,
  // then icon morph, then description. Whole run ~2.36s.
  var HEADING_START = 0;
  var HEADING_DUR = 500;
  var FIRST_VALUE = 280;
  var STAGGER = 200;
  var TITLE_DUR = 400;
  var ICON_FADE_DELAY = 40;
  var ICON_FADE_DUR = 380;
  var MORPH_DELAY = 160;
  var MORPH_MS = 720;
  var RING_DELAY = 22;
  var MORPH_TOTAL = MORPH_MS + 7 * RING_DELAY; // 874
  var DESC_DELAY = 160 + 720; // 880 — as the morph settles
  var DESC_DUR = 400;
  var CELL_TOTAL = DESC_DELAY + DESC_DUR; // 1280
  var SEQUENCE_END = FIRST_VALUE + 4 * STAGGER + CELL_TOTAL; // 2360

  var runs = new WeakMap();

  function clamp(t) {
    if (t < 0) return 0;
    if (t > 1) return 1;
    return t;
  }

  function ease(t) {
    t = clamp(t);
    return 1 - Math.pow(1 - t, 4);
  }

  function mix(a, b, t) {
    if (t <= 0) return a;
    if (t >= 1) return b;
    function hex(s) {
      return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
    }
    var A = hex(a), B = hex(b);
    var r = Math.round(A[0] + (B[0] - A[0]) * t);
    var g = Math.round(A[1] + (B[1] - A[1]) * t);
    var bl = Math.round(A[2] + (B[2] - A[2]) * t);
    return "#" + [r, g, bl].map(function (n) { return n.toString(16).padStart(2, "0"); }).join("");
  }

  function paint(c, e) {
    if (c.dataset.fade === "out") {
      c.setAttribute("opacity", (1 - e).toFixed(3));
    } else {
      c.setAttribute("opacity", "1");
    }
    if (c.dataset.accent === "1") {
      if (e <= 0) c.setAttribute("fill", CREAM);
      else if (e >= 1) c.setAttribute("fill", PEACH);
      else {
        var a = e < 0.45 ? 0 : (e - 0.45) / 0.55;
        c.setAttribute("fill", mix(CREAM, PEACH, a));
      }
    } else {
      c.setAttribute("fill", CREAM);
    }
  }

  function applyToSvg(svg, p) {
    if (!svg) return;
    p = clamp(p);
    var now = p * MORPH_TOTAL;
    svg.querySelectorAll("circle.d").forEach(function (c) {
      var delay = (7 - Number(c.dataset.ring)) * RING_DELAY;
      var t = (now - delay) / MORPH_MS;
      if (t < 0) t = 0;
      if (t > 1) t = 1;
      var e = ease(t);
      var sx = Number(c.dataset.sx);
      var sy = Number(c.dataset.sy);
      var x = Number(c.dataset.x);
      var y = Number(c.dataset.y);
      c.setAttribute("cx", (sx + (x - sx) * e).toFixed(3));
      c.setAttribute("cy", (sy + (y - sy) * e).toFixed(3));
      paint(c, e);
    });
  }

  function setFadeUp(el, p, fromY) {
    if (!el) return;
    var e = ease(p);
    el.style.opacity = String(e);
    el.style.transform = e >= 1 ? "none" : "translateY(" + ((fromY || 14) * (1 - e)).toFixed(2) + "px)";
  }

  function setRule(el, p) {
    if (!el) return;
    var e = ease(p);
    el.style.opacity = "1";
    el.style.transform = "scaleX(" + e.toFixed(4) + ")";
  }

  function ensureRule(cell) {
    var rule = cell.querySelector(".rule");
    if (rule) return rule;
    rule = document.createElement("i");
    rule.className = "rule";
    rule.setAttribute("aria-hidden", "true");
    cell.insertBefore(rule, cell.firstChild);
    return rule;
  }

  cells.forEach(ensureRule);

  function setHeading(p) {
    setFadeUp(headingEl, p, 16);
    if (heading) {
      if (p > 0) heading.classList.add("in");
      else heading.classList.remove("in");
    }
  }

  function setCellLocal(cell, local) {
    var rule = cell.querySelector(".rule");
    var dt = cell.querySelector("dt");
    var vicw = cell.querySelector(".vicw");
    var dd = cell.querySelector("dd");
    var svg = cell.querySelector("svg.vic");

    if (local < 0) {
      cell.classList.remove("in", "ready");
      cell.dataset.done = "0";
      setRule(rule, 0);
      setFadeUp(dt, 0, 14);
      setFadeUp(vicw, 0, 16);
      setFadeUp(dd, 0, 14);
      applyToSvg(svg, 0);
      return;
    }

    cell.classList.add("in");
    setRule(rule, local / TITLE_DUR);
    setFadeUp(dt, local / TITLE_DUR, 14);
    setFadeUp(vicw, (local - ICON_FADE_DELAY) / ICON_FADE_DUR, 16);
    applyToSvg(svg, (local - MORPH_DELAY) / MORPH_TOTAL);
    setFadeUp(dd, (local - DESC_DELAY) / DESC_DUR, 14);

    if (local >= CELL_TOTAL) {
      cell.dataset.done = "1";
      cell.classList.add("ready");
    } else {
      cell.dataset.done = "0";
      cell.classList.remove("ready");
    }
  }

  function setTime(ms) {
    setHeading((ms - HEADING_START) / HEADING_DUR);
    cells.forEach(function (cell, i) {
      var start = FIRST_VALUE + i * STAGGER;
      setCellLocal(cell, ms - start);
    });
  }

  function cancel(svg) {
    var run = runs.get(svg);
    if (!run) return;
    run.id += 1;
    if (run.raf) {
      cancelAnimationFrame(run.raf);
      run.raf = 0;
    }
  }

  function playMorph(svg, then) {
    if (!svg) return;
    if (reduce) {
      applyToSvg(svg, 1);
      if (then) then();
      return;
    }
    var run = runs.get(svg);
    if (!run) {
      run = { id: 0, raf: 0 };
      runs.set(svg, run);
    }
    run.id += 1;
    var my = run.id;
    if (run.raf) {
      cancelAnimationFrame(run.raf);
      run.raf = 0;
    }
    applyToSvg(svg, 0);
    var cell = svg.closest(".vc");
    if (cell) cell.classList.add("replaying");
    var t0 = performance.now();
    function frame(now) {
      if (runs.get(svg).id !== my) return;
      var p = (now - t0) / MORPH_TOTAL;
      if (p >= 1) {
        applyToSvg(svg, 1);
        run.raf = 0;
        if (cell) cell.classList.remove("replaying");
        if (then) then();
        return;
      }
      applyToSvg(svg, p);
      run.raf = requestAnimationFrame(frame);
    }
    run.raf = requestAnimationFrame(frame);
  }

  function replay(cell) {
    if (reduce) return;
    if (cell.dataset.done !== "1") return;
    var svg = cell.querySelector("svg.vic");
    if (svg) playMorph(svg);
  }

  var masterRaf = 0;
  var masterId = 0;

  function playSequence() {
    if (reduce) {
      setTime(SEQUENCE_END);
      return;
    }
    masterId += 1;
    var my = masterId;
    if (masterRaf) cancelAnimationFrame(masterRaf);
    setTime(0);
    var t0 = performance.now();
    function frame(now) {
      if (my !== masterId) return;
      var ms = now - t0;
      if (ms >= SEQUENCE_END) {
        setTime(SEQUENCE_END);
        masterRaf = 0;
        return;
      }
      setTime(ms);
      masterRaf = requestAnimationFrame(frame);
    }
    masterRaf = requestAnimationFrame(frame);
  }

  var cellRaf = new WeakMap();

  function playCell(cell) {
    if (reduce) {
      setCellLocal(cell, CELL_TOTAL);
      return;
    }
    var rec = cellRaf.get(cell) || { id: 0, raf: 0 };
    rec.id += 1;
    var my = rec.id;
    if (rec.raf) cancelAnimationFrame(rec.raf);
    cellRaf.set(cell, rec);
    setCellLocal(cell, 0);
    var t0 = performance.now();
    function frame(now) {
      if (cellRaf.get(cell).id !== my) return;
      var local = now - t0;
      if (local >= CELL_TOTAL) {
        setCellLocal(cell, CELL_TOTAL);
        rec.raf = 0;
        return;
      }
      setCellLocal(cell, local);
      rec.raf = requestAnimationFrame(frame);
    }
    rec.raf = requestAnimationFrame(frame);
  }

  if (reduce) {
    setTime(SEQUENCE_END);
    return;
  }

  cells.forEach(function (cell) {
    cell.setAttribute("tabindex", "0");
    if (fineHover) {
      cell.addEventListener("mouseenter", function () { replay(cell); });
    } else {
      cell.addEventListener("click", function () { replay(cell); });
    }
    cell.addEventListener("focusin", function () { replay(cell); });
  });

  if (!("IntersectionObserver" in window)) {
    if (isMobile) cells.forEach(playCell);
    else playSequence();
    if (heading && isMobile) setHeading(1);
    return;
  }

  if (isMobile) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          if (e.target.classList.contains("vh")) {
            if (reduce) setHeading(1);
            else {
              var t0 = performance.now();
              (function tick(now) {
                var p = (now - t0) / HEADING_DUR;
                if (p >= 1) {
                  setHeading(1);
                  return;
                }
                setHeading(p);
                requestAnimationFrame(tick);
              })(t0);
            }
          } else {
            playCell(e.target);
          }
          io.unobserve(e.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
    );
    if (heading) io.observe(heading);
    cells.forEach(function (c) { io.observe(c); });
  } else {
    var started = false;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting || started) return;
          started = true;
          playSequence();
          io.disconnect();
        });
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    io.observe(document.getElementById("values") || heading || cells[0]);
    setTimeout(function () {
      if (!started) {
        started = true;
        playSequence();
      }
    }, 4000);
  }
})();
