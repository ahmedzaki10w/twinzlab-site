/* About: Mission / Vision and Values dot icons (Figma "new enhancment" 258:12893, 258:13822).
   Same motion language as the Home "A studio, open both ways" icons (studio-icons.js):
   the cell fades up with the site .rv reveal, then each icon starts its own dot loop,
   staggered 200ms apart — hold, ease into a second pose, hold, ease back.
   Hovering (or focusing) a cell replays the move straight away. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var PEACH = "#EAAB78";
  var WHITE = "#FFFFFF";
  var STAGGER = 200;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* Dot centres exported from Figma (x, y, accent). Accent = #EAAB78. */
  var ICONS = {
    mission: { box: 56, r: 5, dots: [[13.49,7,0],[13.49,21,0],[13.49,35,0],[13.49,49,0],[28,12,1],[42.51,21,1],[28,30,1]] },
    vision:  { box: 56, r: 5, dots: [[28,11.87,0],[42.05,15.12,0],[13.95,15.12,0],[5,26.87,0],[28.11,26.87,1],[51,26.87,0],[15.21,36.87,0],[41,36.87,0],[28.11,44.13,0]] },
    clarity: { box: 116, r: 4, dots: [[24.16,43,0],[24.16,54,0],[35.53,32,0],[35.53,43,0],[35.53,54,0],[35.53,65,0],[46.91,32,0],[46.91,43,0],[46.91,54,0],[46.91,65,0],[46.91,76,0],[58.28,32,0],[58.28,43,0],[58.28,54,0],[58.28,65,0],[58.28,76,0],[58.28,87,0],[69.66,32,0],[69.66,43,1],[69.66,76,0],[81.03,32,0],[81.03,65,0],[92.41,43,0],[92.41,54,0]] },
    iterate: { box: 116, r: 4, dots: [[23.88,57.68,0],[23.88,68.68,0],[35.25,79.68,0],[46.63,90.68,0],[58,24.68,0],[46.63,24.68,0],[58,35.68,0],[58,13.68,0],[58,79.68,0],[58,102.32,0],[58,90.68,0],[69.38,24.68,0],[69.38,90.68,1],[80.75,35.68,0],[92.13,46.68,0],[92.13,57.68,0]] },
    purpose: { box: 116, r: 4, dots: [[23.88,58,0],[35.25,58,0],[46.63,47,0],[46.63,58,0],[46.63,69,0],[58,25,0],[58,36,0],[58,47,0],[58,58,1],[58,69,0],[58,80,0],[58,91,0],[69.38,47,0],[69.38,58,0],[69.38,69,0],[80.75,58,0],[92.13,58,0]] },
    craft:   { box: 116, r: 4, dots: [[23.88,69,0],[23.88,80,0],[23.88,91,1],[35.25,58,0],[35.25,80,0],[35.25,91,0],[46.63,47,0],[46.63,91,0],[58,36,0],[58,80,0],[69.38,25,0],[69.38,69,0],[80.75,36,0],[80.75,58,0],[92.13,47,0]] },
    explore: { box: 116, r: 4, dots: [[23.88,47,0],[23.88,58,0],[23.88,69,0],[35.25,36,0],[35.25,47,0],[35.25,58,0],[35.25,69,0],[35.25,80,0],[46.63,25,0],[46.63,36,0],[46.63,58,0],[46.63,80,0],[46.63,91,0],[58,25,0],[58,47,0],[58,58,1],[58,69,0],[58,91,0],[69.38,25,0],[69.38,36,0],[69.38,58,0],[69.38,80,0],[69.38,91,0],[80.75,36,0],[80.75,47,0],[80.75,58,0],[80.75,69,0],[80.75,80,0],[92.13,47,0],[92.13,58,0],[92.13,69,0]] }
  };

  /* Timings, as in studio-icons.js. "breathe" = arrow (2.5s), "swing" = chevrons/bars (6s), "turn" = stepwise rotation. */
  function breatheT(ms) {
    var p = ms % 2500;
    if (p < 1700) return 0;
    if (p < 2100) return easeInOut((p - 1700) / 400);
    return 1 - easeInOut((p - 2100) / 400);
  }
  function swingT(ms) {
    var p = ms % 6000;
    if (p < 2200) return 0;
    if (p < 3000) return easeInOut((p - 2200) / 800);
    if (p < 5200) return 1;
    return 1 - easeInOut((p - 5200) / 800);
  }
  function turnA(ms) { /* quarter turn every 3s: hold 2.2s, turn 0.8s */
    var n = Math.floor(ms / 3000), p = ms % 3000;
    var e = p < 2200 ? 0 : easeInOut((p - 2200) / 800);
    return (n + e) * Math.PI / 2;
  }
  var HOLD = { breathe: 1700, swing: 2200, turn: 2200 };

  function centroid(d) {
    var x = 0, y = 0;
    d.forEach(function (p) { x += p[0]; y += p[1]; });
    return [x / d.length, y / d.length];
  }

  /* Second pose per icon. */
  var MOTION = {
    mission: { clock: "breathe", pose: function (p, t) {           /* chevron squeezes flat onto its middle, like the Home arrow */
      return p[2] ? [p[0], lerp(p[1], 21, t)] : [p[0], p[1]]; } },
    vision:  { clock: "breathe", pose: function (p, t) {           /* the eye blinks */
      return [p[0], lerp(p[1], 26.87 + (p[1] - 26.87) * 0.12, t)]; } },
    clarity: { clock: "swing", pose: function (p, t, c) {          /* draws in tight, then opens again */
      return [lerp(p[0], c[0] + (p[0] - c[0]) * 0.78, t), lerp(p[1], c[1] + (p[1] - c[1]) * 0.78, t)]; } },
    iterate: { clock: "turn", rotate: true },                      /* the loop keeps turning, a quarter at a time */
    explore: { clock: "turn", rotate: true },
    purpose: { clock: "swing", pose: function (p, t) {             /* arms pull into the centre point */
      var dx = p[0] - 58, dy = p[1] - 58, d = Math.hypot(dx, dy);
      var f = d < 16 ? 1 : 0.62;
      return [lerp(p[0], 58 + dx * f, t), lerp(p[1], 58 + dy * f, t)]; } },
    craft:   { clock: "swing", pose: function (p, t, c) {          /* the stroke is pressed thin along its diagonal */
      var ux = 0.7071, uy = -0.7071, dx = p[0] - c[0], dy = p[1] - c[1];
      var along = dx * ux + dy * uy, ax = along * ux, ay = along * uy;
      var px = dx - ax, py = dy - ay;
      return [lerp(p[0], c[0] + ax + px * 0.35, t), lerp(p[1], c[1] + ay + py * 0.35, t)]; } }
  };

  function build(svg) {
    var key = svg.getAttribute("data-dicon");
    var def = ICONS[key];
    if (!def) return null;
    svg.setAttribute("viewBox", "0 0 " + def.box + " " + def.box);
    svg.replaceChildren();
    var nodes = def.dots.map(function (p) {
      var c = document.createElementNS(NS, "circle");
      c.setAttribute("r", String(def.r));
      c.setAttribute("fill", p[2] ? PEACH : WHITE);
      svg.appendChild(c);
      return c;
    });
    var icon = { key: key, def: def, nodes: nodes, m: MOTION[key], c: centroid(def.dots), start: null, svg: svg };
    draw(icon, 0);
    return icon;
  }

  function draw(icon, ms) {
    var m = icon.m, d = icon.def.dots, c = icon.c;
    if (m.rotate) {
      var a = turnA(ms), cs = Math.cos(a), sn = Math.sin(a), cx = icon.def.box / 2, cy = icon.def.box / 2;
      for (var i = 0; i < d.length; i++) {
        var x = d[i][0] - cx, y = d[i][1] - cy;
        icon.nodes[i].setAttribute("cx", (cx + x * cs - y * sn).toFixed(2));
        icon.nodes[i].setAttribute("cy", (cy + x * sn + y * cs).toFixed(2));
      }
      return;
    }
    var t = m.clock === "breathe" ? breatheT(ms) : swingT(ms);
    for (var j = 0; j < d.length; j++) {
      var q = m.pose(d[j], t, c);
      icon.nodes[j].setAttribute("cx", q[0].toFixed(2));
      icon.nodes[j].setAttribute("cy", q[1].toFixed(2));
    }
  }

  function group(section, svgs) {
    var icons = svgs.map(build).filter(Boolean);
    if (!icons.length || reduced) return;
    var raf = 0;
    function tick(now) {
      icons.forEach(function (ic) {
        if (ic.start == null) return;
        draw(ic, Math.max(0, now - ic.start));
      });
      raf = requestAnimationFrame(tick);
    }
    function start() {
      if (raf) return;
      var now = performance.now();
      icons.forEach(function (ic, i) { ic.start = now + i * STAGGER; });
      raf = requestAnimationFrame(tick);
    }
    /* Hover / focus replays: jump the icon's clock to the start of its move. */
    icons.forEach(function (ic) {
      var host = ic.svg.closest("[data-dicon-host]") || ic.svg;
      function replay() {
        if (ic.start == null) return;
        var now = performance.now();
        var ms = now - ic.start;
        if (ic.m.rotate) { ic.start = now - (Math.floor(ms / 3000) * 3000 + HOLD.turn); return; }
        var period = ic.m.clock === "breathe" ? 2500 : 6000;
        var phase = ((ms % period) + period) % period;
        if (phase >= HOLD[ic.m.clock] && phase < HOLD[ic.m.clock] + 800) return; /* already moving */
        ic.start = now - HOLD[ic.m.clock];
      }
      host.addEventListener("mouseenter", replay);
      host.addEventListener("focus", replay);
    });
    if (!("IntersectionObserver" in window)) { start(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { start(); io.disconnect(); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(section);
    requestAnimationFrame(function () {
      var r = section.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.88 && r.bottom > 0) start();
    });
  }

  function init() {
    var seen = [];
    document.querySelectorAll("[data-dicon-group]").forEach(function (section) {
      group(section, Array.prototype.slice.call(section.querySelectorAll("svg[data-dicon]")));
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
