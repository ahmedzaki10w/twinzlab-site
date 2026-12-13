/* How we build — option F, restyled to the Figma "new enhancment" frame (258:12705):
   Feather-line glyphs, Inter Tight labels, gradient hub hexagon, two 294px photo slots. */
(function () {
  "use strict";

  var BG = "var(--bg)";
  var CREAM = "var(--cream)";
  var PEACH = "var(--peach)";
  var MUTED = "rgba(239,230,220,.55)";
  var WHITE = "var(--ink)";

  var STEPS = ["discover", "design", "develop", "launch"];
  var NEXT_OF = { discover: "design", design: "develop", develop: "launch", launch: "discover" };
  var PREV_OF = { discover: "launch", design: "discover", develop: "design", launch: "develop" };
  var PEOPLE = ["ahmed", "elmodather", "agents"];
  var PARTS = {
    discover: ["problem", "research", "fit"],
    design: ["flows", "prototype", "look"],
    develop: ["build", "test", "refine"],
    launch: ["ship", "learn", "next"]
  };

  var NODES = {
    hub:        { id: "hub",        label: "How we build",     sub: "The process", shape: "hub", kind: "hub" },
    discover:   { id: "discover",   label: "Discover",         sub: "Step 01",     shape: "hex", kind: "step", n: 1 },
    design:     { id: "design",     label: "Design",           sub: "Step 02",     shape: "hex", kind: "step", n: 2 },
    develop:    { id: "develop",    label: "Develop",          sub: "Step 03",     shape: "hex", kind: "step", n: 3 },
    launch:     { id: "launch",     label: "Launch",           sub: "Step 04",     shape: "hex", kind: "step", n: 4 },
    problem:    { id: "problem",    label: "Real problem",     sub: "Problem",    shape: "square", kind: "part", parent: "discover" },
    research:   { id: "research",   label: "Research",         sub: "Research",   shape: "square", kind: "part", parent: "discover" },
    fit:        { id: "fit",        label: "Fit",              sub: "Fit",        shape: "square", kind: "part", parent: "discover" },
    flows:      { id: "flows",      label: "Flows",            sub: "Flows",      shape: "square", kind: "part", parent: "design" },
    prototype:  { id: "prototype",  label: "Prototype",        sub: "Prototype",  shape: "square", kind: "part", parent: "design" },
    look:       { id: "look",       label: "Look & feel",      sub: "Look",       shape: "square", kind: "part", parent: "design" },
    build:      { id: "build",      label: "Build",            sub: "Build",      shape: "triangle", kind: "part", parent: "develop" },
    test:       { id: "test",       label: "Test",             sub: "Test",       shape: "triangle", kind: "part", parent: "develop" },
    refine:     { id: "refine",     label: "Refine",           sub: "Refine",     shape: "triangle", kind: "part", parent: "develop" },
    ship:       { id: "ship",       label: "Ship",             sub: "Ship",       shape: "circle", kind: "part", parent: "launch" },
    learn:      { id: "learn",      label: "Learn",            sub: "Learn",      shape: "circle", kind: "part", parent: "launch" },
    next:       { id: "next",       label: "What's next",      sub: "Next",       shape: "circle", kind: "part", parent: "launch", dashed: true },
    ahmed:      { id: "ahmed",      label: "Ahmed Zaki",       sub: "Founder",    shape: "ring", kind: "person" },
    elmodather: { id: "elmodather", label: "Elmodather Zaki",  sub: "Founder",    shape: "ring", kind: "person" },
    agents:     { id: "agents",     label: "TwinzLab agents",  sub: "AI team",    shape: "bot", kind: "person", dashed: true },
    ownapps:    { id: "ownapps",    label: "Own apps",         sub: "Own",        shape: "rsq", kind: "link" },
    partners:   { id: "partners",   label: "With partners",    sub: "Partners",   shape: "globe", kind: "link", dashed: true },
    converse:   { id: "converse",   label: "Start a conversation", sub: "Contact", shape: "triangle", kind: "link", dashed: true }
  };

  /* Copy — same as option E. */
  var COPY = {
    hubIntro: "We build our own apps, and we build with others. The work follows the same four steps, whether the problem starts with us or with you. Collaborations, challenges, and investment conversations are welcome.",
    stepsLead: "The same four steps, in order. Click one to open it on the map.",
    peopleLead: "TwinzLab was founded by twin brothers Ahmed Zaki and Elmodather Zaki.",
    partners: "Some of the work is our own. Some of it we take on with others. The process does not change from one to the other.",
    converse: "Bring an idea, a challenge, or a partnership. An investment conversation is welcome too.",
    step: {
      discover: { meta: "Step 01 · Discover", body: "We start from a real problem, ours or one you bring to us. We stay with it long enough to see what is actually going on, and whether it is a fit." },
      design:   { meta: "Step 02 · Design",   body: "We shape the product until it is clear and simple to use. We work on the path, try it in a prototype, and keep the look honest." },
      develop:  { meta: "Step 03 · Develop",  body: "We build, try it, and refine what we learn. The loop is short on purpose: make a version, see what fails, go again." },
      launch:   { meta: "Step 04 · Launch",   body: "We ship, then keep the door open for what should come next. Shipping is a step, not the moment the work stops." }
    },
    lists: {
      discover: [["problem","Real problem","Ours, or one you bring to us."],["research","Research","We look closely before we decide."],["fit","Fit","We are honest about whether to go on."]],
      design:   [["flows","Flows","How someone moves through the product."],["prototype","Prototype","Something we can try, early enough to be wrong."],["look","Look & feel","Clear, calm, and simple to use."]],
      develop:  [["build","Build","We make the thing, and keep the scope honest."],["test","Test","We try it, and we do not talk past what we see."],["refine","Refine","We go back to what we learned and make it better."]],
      launch:   [["ship","Ship","We put it out."],["learn","Learn","We pay attention to what people do with it."],["next","What's next","We keep the door open."]]
    },
    parts: {
      problem: "We start with a real problem, ours or one you bring to us. Not a feature list. The thing that is actually in the way.",
      research: "We look at the problem from more than one side: the people, the context, and what already exists. We write down what we learn.",
      fit: "Not every problem is ours to take. We are honest about that, early, so we can decide together whether to go on.",
      flows: "We map how someone moves through the product. The path should feel obvious, even when the problem is not.",
      prototype: "We make something we can try, early enough to be wrong. It is easier to change a sketch than a finished thing.",
      look: "The product should feel like itself: clear, calm, and simple to use. Nothing extra for its own sake.",
      build: "We build the thing, in the open with you where we can. We keep the scope honest as we go.",
      test: "We try it. We watch where it fails, and we do not talk ourselves out of what we see.",
      refine: "We go back to what we learned and make it better. Build, try, refine — until it holds.",
      ship: "We put it out. Shipping is a step, not the end of the work.",
      learn: "Once it is in the world, we pay attention. What people do with it is usually more useful than what we assumed.",
      next: "We keep the door open. The next problem might be an improvement, a new piece, or something we have not seen yet."
    },
    partMeta: {
      problem:"Discover · 01", research:"Discover · 02", fit:"Discover · 03",
      flows:"Design · 01", prototype:"Design · 02", look:"Design · 03",
      build:"Develop · 01", test:"Develop · 02", refine:"Develop · 03",
      ship:"Launch · 01", learn:"Launch · 02", next:"Launch · 03"
    },
    people: {
      ahmed: "TwinzLab was founded by twin brothers Ahmed Zaki and Elmodather Zaki. We build our own apps and welcome people who want to build with us.",
      elmodather: "TwinzLab was founded by twin brothers Ahmed Zaki and Elmodather Zaki. We build our own apps and welcome people who want to build with us.",
      agents: "TwinzLab agents help the founders with the work — our own apps, and the ones we take on with others."
    },
    peopleMeta: { ahmed: "Founder", elmodather: "Founder", agents: "AI team" }
  };

  /* Two photo slots, as drawn in Figma 258:12705 (294×294, 8px radius).
     Slot A = top slot (Figma "Frame 2"), slot B = lower slot (Figma "Frame 1").
     Each point shows two of the nine desert illustrations at native resolution.
     Parts use their step's pair. */
  var IMG = "/assets/v2/img/how-we-build/";
  function illo(name) {
    return { name: name };
  }
  var SLOTS = {
    hub:        [illo("birds"),       illo("figure")],
    discover:   [illo("dune-walker"), illo("beetle")],
    design:     [illo("cylinder"),    illo("pyramids")],
    develop:    [illo("pyramids"),    illo("beetle")],
    launch:     [illo("eagle"),       illo("lander")],
    ahmed:      [illo("dune-walker"), illo("pyramids")],
    elmodather: [illo("figure"),      illo("pyramids")],
    agents:     [illo("cylinder"),    illo("lander")],
    ownapps:    [illo("planting"),    illo("lander")],
    partners:   [illo("planting"),    illo("dune-walker")],
    converse:   [illo("figure"),      illo("eagle")]
  };

  /* Desktop Index map, in Figma pixels inside the 681×640 map frame (node centres). */
  var FIG_W = 681, FIG_H = 640;
  var HUB_PX = {
    hub:        [341, 356],
    ownapps:    [341, 188],
    partners:   [585, 210],
    discover:   [195, 334],
    design:     [504, 319],
    develop:    [495, 495],
    launch:     [224, 511],
    ahmed:      [165, 188],
    elmodather: [258, 110],
    agents:     [81, 262]
  };

  /* Layouts in a 1000×640 space. Hub map ~ref footprint: comfortable, not cramped, not edge-to-edge. */
  var HUB_POS = {
    hub:        [500, 360, "bottom"],
    ownapps:    [500, 160, "bottom"],
    partners:   [800, 185, "bottom"],
    discover:   [320, 340, "bottom"],
    design:     [700, 320, "bottom"],
    develop:    [690, 530, "bottom"],
    launch:     [355, 550, "bottom"],
    ahmed:      [290, 160, "bottom"],
    elmodather: [400, 65,  "bottom"],
    agents:     [180, 250, "bottom"]
  };

  /* Mobile Index: the Figma composition (681 x 640), stretched to fill the narrow graph. */
  var MOBILE_HUB_POS = {
    hub:        [515, 384, "bottom"],
    ownapps:    [515, 129, "bottom"],
    partners:   [960, 162, "bottom"],
    discover:   [248, 351, "bottom"],
    design:     [812, 328, "bottom"],
    develop:    [796, 596, "bottom"],
    launch:     [301, 620, "bottom"],
    ahmed:      [193, 129, "bottom"],
    elmodather: [363, 10, "bottom"],
    agents:     [40, 241, "bottom"]
  };

  function stepPos(stepId) {
    var base = {
      hub:        [280, 520, "bottom"],
      [stepId]:   [450, 300, "bottom"]
    };
    var parts = PARTS[stepId];
    base[parts[0]] = [310, 140, "bottom"];
    base[parts[1]] = [680, 185, "bottom"];
    base[parts[2]] = [560, 490, "bottom"];
    return base;
  }

  /* Mixed routes like the ref: direct diagonals, one-kink free-angle bends, a few 90° stairs. */
  var HUB_EDGES = [
    { from: "hub", to: "ownapps",    route: "direct" },
    { from: "hub", to: "discover",   route: "direct", badge: 1 },
    { from: "hub", to: "design",     route: "direct", badge: 2 },
    { from: "hub", to: "develop",    route: "kink",   badge: 3, stub: 58, pref: "v", leave: "right" },
    { from: "hub", to: "launch",     route: "stair",  badge: 4, stub: 40, leave: "left" },
    { from: "design", to: "partners", route: "direct", dash: true },
    { from: "ownapps", to: "ahmed",  route: "direct" },
    { from: "ownapps", to: "elmodather", route: "direct" },
    { from: "discover", to: "agents", route: "direct", dash: true }
  ];

  var STIFF = 96;
  var DAMP = 13.2;
  var ENTRANCE_HUB = 360;
  var ENTRANCE_L1 = 620;
  var ENTRANCE_L2 = 980;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var slotKey = null;
  var mobile = false;
  var graph = document.getElementById("graph");
  var svg = document.getElementById("gsvg");
  var labelsEl = document.getElementById("glabels");
  var slotEls = [document.getElementById("slotA"), document.getElementById("slotB")];
  var pbody = document.getElementById("pbody");
  var ichip = document.getElementById("ichip");
  var NW = 1000, NH = 640, W = 800, H = 640;
  var bodies = {}, edges = [];
  var view = "hub", selected = "hub", openAcc = "index", hoverId = null;
  var clock = 0, entered = false, lastTick = 0;
  var labelEls = {}, hitEls = {};
  var measureCtx = document.createElement("canvas").getContext("2d");

  function isMobile() { return window.matchMedia("(max-width:800px)").matches; }

  function graphPad() {
    /* Label (~36px) + node radius + spring overshoot, so nothing clips at 1440 / 1280 / 390. */
    return mobile ? 48 : 56;
  }
  function sx(x) { var p = graphPad(); return p + x * (W - 2 * p) / NW; }
  function sy(y) { var p = graphPad(); return p + y * (H - 2 * p) / NH; }

  function radiusOf(id, focused) {
    /* Visual outline radius of each Figma glyph (20px frames, hub 24px). */
    var n = NODES[id];
    var k = mobile ? 0.9 : 1;
    if (n.shape === "hub") return 10 * k;
    if (n.shape === "hex") return (focused ? 10 : 8.4) * k;
    if (n.shape === "ring") return 8 * k;
    if (n.shape === "bot") return 8 * k;
    if (n.shape === "rsq") return 8 * k;
    if (n.shape === "globe") return 9.1 * k;
    if (n.shape === "solid" || n.shape === "dot") return 6.5 * k;
    return 7 * k;
  }
  /* Half the glyph frame: labels sit 6px under the 20px (hub 24px) icon frame, as in Figma. */
  function halfOf(id, focused) {
    var n = NODES[id];
    var k = mobile ? 0.9 : 1;
    if (n.shape === "hub" || (n.shape === "hex" && focused)) return 12 * k;
    return 10 * k;
  }

  function measureLabel(node) {
    var maxW = mobile ? 100 : 120;
    var fs = mobile ? 13 : 14;
    measureCtx.font = "400 " + fs + "px 'Inter Tight',sans-serif";
    var words = node.label.split(" "), lines = [], line = "";
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (measureCtx.measureText(t).width > maxW && line) { lines.push(line); line = w; }
      else line = t;
    });
    if (line) lines.push(line);
    var w = 0;
    lines.forEach(function (l) { w = Math.max(w, measureCtx.measureText(l).width); });
    measureCtx.font = "400 " + (mobile ? 11 : 12) + "px 'Inter Tight',sans-serif";
    w = Math.max(w, measureCtx.measureText(node.sub).width);
    return { lines: lines, w: Math.ceil(w + 4), h: lines.length * 15 + (node.sub ? 13 : 0) };
  }

  function labelBox(x, y, side, box, r) {
    var gap = r + 6;
    var lx = x, ly = y;
    if (side === "left") { lx = x - gap - box.w / 2; ly = y - box.h * 0.4; }
    else if (side === "right") { lx = x + gap + box.w / 2; ly = y - box.h * 0.4; }
    else if (side === "top") { lx = x; ly = y - gap - box.h; }
    else { lx = x; ly = y + gap; }
    return { x: lx, y: ly, w: box.w, h: box.h, l: lx - box.w / 2, r: lx + box.w / 2, t: ly, b: ly + box.h };
  }

  function currentLayout(viewId) {
    var out = {};
    if (viewId === "hub" && !mobile) {
      Object.keys(HUB_PX).forEach(function (id) {
        var p = HUB_PX[id];
        out[id] = { x: p[0] * W / FIG_W, y: p[1] * H / FIG_H, side: "bottom", m: measureLabel(NODES[id]) };
      });
      return out;
    }
    var src = viewId === "hub" ? MOBILE_HUB_POS : stepPos(viewId);
    Object.keys(src).forEach(function (id) {
      var p = src[id];
      out[id] = { x: sx(p[0]), y: sy(p[1]), side: "bottom", m: measureLabel(NODES[id]) };
    });
    return out;
  }

  function currentEdges(viewId) {
    if (viewId === "hub") return HUB_EDGES.slice();
    var list = [{ from: "hub", to: viewId, route: "kink", stub: 28, pref: "v" }];
    PARTS[viewId].forEach(function (pid, i) {
      var kind = i === 2 ? "stair" : (i === 0 ? "kink" : "direct");
      list.push({ from: viewId, to: pid, route: kind, stub: 24, pref: "v", dash: !!NODES[pid].dashed, leave: i === 2 ? "right" : undefined });
    });
    return list;
  }

  /* Mixed-angle router, matching the ref: direct diagonals, one-kink free-angle
     polylines, and only occasional 90° stairs. Live positions, so kinks morph. */
  function routePoints(x1, y1, x2, y2, kind, stub, edge) {
    var dx = x2 - x1, dy = y2 - y1;
    stub = stub || 28;
    edge = edge || {};
    if (!kind || kind === "auto") {
      kind = (Math.abs(dx) < 10 || Math.abs(dy) < 10) ? "direct" : "kink";
    }
    var pts = [[x1, y1]];
    var leave = edge.leave === "left" ? -1 : (edge.leave === "right" ? 1 : 0);
    if (leave && (kind === "kink" || kind === "bend" || kind === "stair" || kind === "orth" || kind === "jog")) {
      /* First go sideways so a downward run clears the parent's under-label, like the ref forking around the hub name. */
      var go = 62;
      var ox = x1 + leave * go;
      if (kind === "kink" || kind === "bend") {
        pts.push([ox, y1 + (dy >= 0 ? 1 : -1) * 10], [x2, y2]);
        kind = "done";
      } else {
        var my = y1 + (dy >= 0 ? 1 : -1) * Math.max(stub, Math.abs(dy) * 0.45);
        pts.push([ox, y1], [ox, my], [x2, my], [x2, y2]);
        kind = "done";
      }
    }
    if (kind === "done") {
      /* already routed via leave */
    } else if (kind === "direct" || kind === "diag" || kind === "straight") {
      /* True straight segment at whatever angle the two nodes make — including
         vertical (Own apps / Information) and free diagonals. */
      pts.push([x2, y2]);
    } else if (kind === "kink" || kind === "bend") {
      /* Short departure from the parent (slightly axis-biased, not a 90° corner),
         then a free-angle run into the child — "diagonal then short bend". */
      var len = Math.hypot(dx, dy) || 1;
      var out = Math.min(stub, Math.max(16, len * 0.28));
      var pref = edge.pref || (Math.abs(dy) >= Math.abs(dx) ? "v" : "h");
      var fx, fy;
      if (pref === "v") {
        fx = (dx / len) * 0.12;
        fy = (dy >= 0 ? 1 : -1) * 0.99;
      } else {
        fx = (dx >= 0 ? 1 : -1) * 0.99;
        fy = (dy / len) * 0.12;
      }
      var nl = Math.hypot(fx, fy) || 1;
      pts.push([x1 + fx / nl * out, y1 + fy / nl * out], [x2, y2]);
    } else if (kind === "stair" || kind === "orth" || kind === "jog" || kind === "h" || kind === "v") {
      /* Occasional 90° step, used sparingly (e.g. Human Expression → Evolutionary Systems). */
      if (kind === "h" || (kind !== "v" && Math.abs(dx) >= Math.abs(dy))) {
        var mx = x1 + (dx >= 0 ? 1 : -1) * Math.max(stub, Math.abs(dx) * (kind === "stair" ? 0.45 : 0.22));
        if (kind === "h") mx = x1 + (dx >= 0 ? 1 : -1) * stub;
        if (Math.abs(dx) < stub + 8) pts.push([x2, y1], [x2, y2]);
        else pts.push([mx, y1], [mx, y2], [x2, y2]);
      } else {
        var my = y1 + (dy >= 0 ? 1 : -1) * Math.max(stub, Math.abs(dy) * (kind === "stair" ? 0.45 : 0.22));
        if (kind === "v") my = y1 + (dy >= 0 ? 1 : -1) * stub;
        if (Math.abs(dy) < stub + 8) pts.push([x1, y2], [x2, y2]);
        else pts.push([x1, my], [x2, my], [x2, y2]);
      }
    } else {
      pts.push([x2, y2]);
    }
    /* collapse near-duplicates */
    var clean = [pts[0]];
    for (var i = 1; i < pts.length; i++) {
      var a = clean[clean.length - 1];
      if (Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]) > 1.2) clean.push(pts[i]);
    }
    return clean;
  }

  /* Polyline with the Figma 16px corner radius on every bend. */
  var CORNER = 16;
  function pointsToD(pts) {
    var d = "M" + pts[0][0].toFixed(1) + "," + pts[0][1].toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i];
      if (i < pts.length - 1) {
        var a = pts[i - 1], c = pts[i + 1];
        var l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(c[0] - p[0], c[1] - p[1]);
        var r = Math.min(CORNER, l1 / 2, l2 / 2);
        if (r > 0.5 && l1 > 0 && l2 > 0) {
          var s1 = [p[0] - (p[0] - a[0]) / l1 * r, p[1] - (p[1] - a[1]) / l1 * r];
          var s2 = [p[0] + (c[0] - p[0]) / l2 * r, p[1] + (c[1] - p[1]) / l2 * r];
          d += " L" + s1[0].toFixed(1) + "," + s1[1].toFixed(1) + " Q" + p[0].toFixed(1) + "," + p[1].toFixed(1) + " " + s2[0].toFixed(1) + "," + s2[1].toFixed(1);
          continue;
        }
      }
      d += " L" + p[0].toFixed(1) + "," + p[1].toFixed(1);
    }
    return d;
  }

  function midOf(pts, t) {
    t = t == null ? 0.55 : t;
    var lens = [0], tot = 0;
    for (var i = 1; i < pts.length; i++) {
      tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      lens.push(tot);
    }
    var target = tot * t;
    for (var j = 1; j < pts.length; j++) {
      if (lens[j] >= target) {
        var seg = lens[j] - lens[j - 1] || 1;
        var u = (target - lens[j - 1]) / seg;
        return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * u, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * u];
      }
    }
    return pts[pts.length - 1];
  }

  /* Visible gap from the actual shape edge to the line end — constant on every
     node, every angle, desktop and mobile, including during spring motion. */
  var LINE_GAP = 6;
  var SHAPE_SW = 1.2;

  function isHexFocus(id) {
    var n = NODES[id];
    return !!(n && n.shape === "hex" && (id === view || selected === id) && view !== "hub");
  }

  function hexVerts(r) {
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 180 * (60 * i - 30);
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return pts;
  }
  function pentVerts(r) {
    var pts = [];
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * (2 * Math.PI / 5);
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return pts;
  }
  function triVerts(r) {
    var h = r * 2.05, w = r * 2.2;
    return [[0, -h * 0.62], [w * 0.5, h * 0.38], [-w * 0.5, h * 0.38]];
  }

  function rayPoly(verts, ux, uy, halfSw) {
    var tHit = Infinity, nx = 0, ny = 0;
    var n = verts.length;
    for (var i = 0; i < n; i++) {
      var x1 = verts[i][0], y1 = verts[i][1];
      var x2 = verts[(i + 1) % n][0], y2 = verts[(i + 1) % n][1];
      var ex = x2 - x1, ey = y2 - y1;
      var den = ux * ey - uy * ex;
      if (Math.abs(den) < 1e-9) continue;
      var t = (x1 * ey - y1 * ex) / den;
      var s = (x1 * uy - y1 * ux) / den;
      if (t > 1e-8 && s >= -1e-8 && s <= 1 + 1e-8 && t < tHit) {
        tHit = t;
        var px = -ey, py = ex;
        if (px * (x1 + x2) + py * (y1 + y2) < 0) { px = -px; py = -py; }
        var pl = Math.hypot(px, py) || 1;
        nx = px / pl; ny = py / pl;
      }
    }
    if (tHit === Infinity) return 0;
    if (halfSw > 0) tHit += halfSw / Math.max(0.25, nx * ux + ny * uy);
    return tHit;
  }

  function rayRect(hx, hy, ux, uy, halfSw) {
    var tx = Math.abs(ux) < 1e-9 ? Infinity : hx / Math.abs(ux);
    var ty = Math.abs(uy) < 1e-9 ? Infinity : hy / Math.abs(uy);
    var t = Math.min(tx, ty);
    if (halfSw > 0) {
      var nx = 0, ny = 0;
      if (tx < ty) nx = ux < 0 ? -1 : 1;
      else ny = uy < 0 ? -1 : 1;
      t += halfSw / Math.max(0.25, nx * ux + ny * uy);
    }
    return t;
  }

  function slabExit(x, y, w, h, ux, uy) {
    var tmin = -Infinity, tmax = Infinity;
    if (Math.abs(ux) < 1e-12) { if (0 < x || 0 > x + w) return 0; }
    else {
      var t1 = x / ux, t2 = (x + w) / ux;
      if (t1 > t2) { var tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    }
    if (Math.abs(uy) < 1e-12) { if (0 < y || 0 > y + h) return 0; }
    else {
      var t1 = y / uy, t2 = (y + h) / uy;
      if (t1 > t2) { var tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    }
    if (tmax < tmin || tmax < 0) return 0;
    return tmax;
  }

  function shapeBoundaryAlong(id, ux, uy) {
    var n = NODES[id];
    var focus = isHexFocus(id);
    var r = radiusOf(id, focus);
    var shape = n.shape;
    if (shape === "solid" || shape === "dot" || shape === "ring" || shape === "bot" || shape === "globe") return r;
    if (shape === "hub") return rayPoly(hexVerts(r), ux, uy, 0.75);
    if (shape === "rsq") return rayRect(r, r, ux, uy, 0);
    if (shape === "circle") return r + SHAPE_SW / 2;
    if (shape === "pentagon") return rayPoly(pentVerts(r), ux, uy, 0);
    if (shape === "hex") return rayPoly(hexVerts(r), ux, uy, SHAPE_SW / 2);
    if (shape === "square") return rayRect(r * 1.85 / 2, r * 1.85 / 2, ux, uy, SHAPE_SW / 2);
    if (shape === "triangle") return rayPoly(triVerts(r), ux, uy, SHAPE_SW / 2);
    if (shape === "dots") {
      var nC = 4, cell = r * 0.28, g = r * 0.16;
      var total = nC * cell + (nC - 1) * g;
      var ox = -total / 2, oy = -total / 2;
      var cells = [0,1,0,1, 1,0,1,0, 0,1,1,0, 1,0,1,0];
      var last = 0;
      for (var i = 0; i < cells.length; i++) {
        if (!cells[i]) continue;
        var rx = ox + (i % nC) * (cell + g);
        var ry = oy + Math.floor(i / nC) * (cell + g);
        var exit = slabExit(rx, ry, cell, cell, ux, uy);
        if (exit > last) last = exit;
      }
      return last > 0 ? last : total / 2;
    }
    return r;
  }

  function pathLength(pts) {
    var tot = 0;
    for (var i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return tot;
  }

  function pointAtPath(pts, dist) {
    var acc = 0;
    for (var i = 1; i < pts.length; i++) {
      var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
      var sl = Math.hypot(dx, dy) || 1;
      if (acc + sl >= dist) {
        var u = (dist - acc) / sl;
        return [pts[i - 1][0] + dx * u, pts[i - 1][1] + dy * u];
      }
      acc += sl;
    }
    return [pts[pts.length - 1][0], pts[pts.length - 1][1]];
  }

  function waypointsBetween(pts, d0, d1) {
    var acc = 0, out = [];
    for (var i = 1; i < pts.length - 1; i++) {
      acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc > d0 + 0.6 && acc < d1 - 0.6) out.push([pts[i][0], pts[i][1]]);
    }
    return out;
  }

  function trimLine(pts, bodyA, bodyB) {
    if (pts.length < 2) return pts;
    var total = pathLength(pts);
    var dax = pts[1][0] - pts[0][0], day = pts[1][1] - pts[0][1], la = Math.hypot(dax, day) || 1;
    var n = pts.length;
    var dbx = pts[n - 2][0] - pts[n - 1][0], dby = pts[n - 2][1] - pts[n - 1][1], lb = Math.hypot(dbx, dby) || 1;
    var dA = shapeBoundaryAlong(bodyA.id, dax / la, day / la) + LINE_GAP;
    var dB = shapeBoundaryAlong(bodyB.id, dbx / lb, dby / lb) + LINE_GAP;
    if (dA + dB >= total - 0.5) {
      var scale = Math.max(0, (total - 0.5) / (dA + dB));
      dA *= scale;
      dB *= scale;
    }
    var start = pointAtPath(pts, dA);
    var end = pointAtPath(pts, total - dB);
    return [start].concat(waypointsBetween(pts, dA, total - dB)).concat([end]);
  }


  function makeBody(id, x, y) {
    return { id: id, x: x, y: y, vx: 0, vy: 0, tx: x, ty: y, op: 0, top: 0, visible: false, side: "bottom", m: measureLabel(NODES[id]) };
  }

  function ensureBodies() {
    var cx = sx(HUB_POS.hub[0]), cy = sy(HUB_POS.hub[1]);
    Object.keys(NODES).forEach(function (id) {
      if (!bodies[id]) bodies[id] = makeBody(id, cx, cy);
    });
  }

  function applyTargets(viewId, instant, fromEntrance) {
    var layout = currentLayout(viewId);
    var origin = layout[viewId === "hub" ? "hub" : viewId] || layout.hub;
    Object.keys(NODES).forEach(function (id) {
      var b = bodies[id], L = layout[id];
      if (L) {
        var wasHidden = b.top < 0.05 || !b.visible;
        b.tx = L.x; b.ty = L.y; b.side = L.side; b.m = L.m;
        b.top = 1; b.visible = true;
        if (wasHidden && !instant) {
          b.x = origin.x; b.y = origin.y; b.vx = 0; b.vy = 0; b.op = 0;
        }
        if (instant) { b.x = L.x; b.y = L.y; b.vx = 0; b.vy = 0; b.op = 1; }
      } else {
        b.top = 0; b.visible = false;
        if (instant) { b.op = 0; b.vx = 0; b.vy = 0; }
        else {
          var ox = b.x - origin.x, oy = b.y - origin.y, len = Math.hypot(ox, oy) || 1;
          b.tx = b.x + (ox / len) * 16;
          b.ty = b.y + (oy / len) * 16;
        }
      }
    });
    if (fromEntrance && !instant) {
      var hubL = layout.hub;
      Object.keys(layout).forEach(function (id) {
        var b = bodies[id];
        b.x = hubL.x; b.y = hubL.y; b.vx = 0; b.vy = 0; b.op = 0;
        b.top = 0;
      });
      if (bodies.hub) bodies.hub.top = 1;
    }
    edges = currentEdges(viewId);
  }

  function stepPhysics(dt) {
    if (reduce) {
      Object.keys(bodies).forEach(function (id) {
        var b = bodies[id];
        b.x = b.tx; b.y = b.ty; b.vx = 0; b.vy = 0; b.op = b.top;
      });
      return;
    }
    dt = Math.max(0, Math.min(0.033, dt));
    Object.keys(bodies).forEach(function (id) {
      var b = bodies[id];
      b.vx += (STIFF * (b.tx - b.x) - DAMP * b.vx) * dt;
      b.vy += (STIFF * (b.ty - b.y) - DAMP * b.vy) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (Math.abs(b.vx) < 0.35 && Math.abs(b.tx - b.x) < 0.2) { b.x = b.tx; b.vx = 0; }
      if (Math.abs(b.vy) < 0.35 && Math.abs(b.ty - b.y) < 0.2) { b.y = b.ty; b.vy = 0; }
      /* Fade-out is faster than fade-in so pruned nodes clear in ~200ms (ref: 80–300ms). */
      var fade = b.top === 0 ? 18 : 9;
      b.op += (b.top - b.op) * (1 - Math.exp(-dt * fade));
      if (b.op < 0.02 && b.top === 0) b.op = 0;
      if (b.op > 0.02) keepInView(b);
    });
  }

  function keepInView(b) {
    if (!b) return;
    var r = halfOf(b.id, isHexFocus(b.id));
    var m = b.m || measureLabel(NODES[b.id]);
    var box = labelBox(b.x, b.y, b.side || "bottom", m, r);
    var inset = 8;
    var dx = 0, dy = 0;
    if (b.x - r < inset) dx = inset - (b.x - r);
    if (b.x + r > W - inset) dx = (W - inset) - (b.x + r);
    if (b.y - r < inset) dy = inset - (b.y - r);
    if (b.y + r > H - inset) dy = (H - inset) - (b.y + r);
    if (box.l + dx < inset) dx += inset - (box.l + dx);
    if (box.r + dx > W - inset) dx += (W - inset) - (box.r + dx);
    if (box.t + dy < inset) dy += inset - (box.t + dy);
    if (box.b + dy > H - inset) dy += (H - inset) - (box.b + dy);
    b.x += dx; b.y += dy;
  }

  function settle(maxSteps) {
    if (reduce) { stepPhysics(1); paint(); return; }
    maxSteps = maxSteps || 100;
    for (var i = 0; i < maxSteps; i++) {
      stepPhysics(1 / 60);
      var e = 0;
      Object.keys(bodies).forEach(function (id) {
        var b = bodies[id];
        e += b.vx * b.vx + b.vy * b.vy + Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) + Math.abs(b.top - b.op);
      });
      if (e < 0.08) break;
    }
    paint();
  }

  function el(name, attrs) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  var gLines, gNodes, gBadges;
  function setupSvg() {
    svg.innerHTML = "";
    gLines = el("g", { id: "glines" });
    gNodes = el("g", { id: "gnodes" });
    gBadges = el("g", { id: "gbadges" });
    svg.appendChild(gLines);
    svg.appendChild(gNodes);
    svg.appendChild(gBadges);
  }

  function paint() {
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(H));
    gLines.innerHTML = "";
    gNodes.innerHTML = "";
    gBadges.innerHTML = "";

    edges.forEach(function (e) {
      var a = bodies[e.from], b = bodies[e.to];
      if (!a || !b || a.op < 0.05 || b.op < 0.05) return;
      var pts = routePoints(a.x, a.y, b.x, b.y, e.route, e.stub, e);
      /* Stop short of each shape by a constant LINE_GAP past the real outline. */
      if (pts.length >= 2) pts = trimLine(pts, a, b);
      var op = Math.min(a.op, b.op);
      var faded = e.dash || NODES[e.to].dashed;
      var line = el("path", {
        d: pointsToD(pts),
        fill: "none",
        stroke: WHITE,
        "stroke-width": "1.25",
        "stroke-linecap": "butt",
        "stroke-linejoin": "round",
        "stroke-dasharray": faded ? "3.5 6" : "none",
        opacity: ((faded ? 0.32 : 0.55) * op).toFixed(3)
      });
      gLines.appendChild(line);

    });

    Object.keys(NODES).forEach(function (id) {
      var b = bodies[id], n = NODES[id];
      if (!b || b.op < 0.04) return;
      var g = el("g", { opacity: b.op.toFixed(3), "data-id": id });
      var on = selected === id || hoverId === id || (n.kind === "hub");
      var focus = (n.shape === "hex" && (id === view || selected === id) && view !== "hub");
      var num = null;
      if (n.shape === "hex") {
        if (focus) num = null;
        else if (n.n) num = n.n;
        else {
          /* incoming badge from the current edge list */
          for (var ei = 0; ei < edges.length; ei++) if (edges[ei].to === id && edges[ei].badge != null) { num = edges[ei].badge; break; }
        }
      }
      drawShape(g, n, b.x, b.y, radiusOf(id, focus), on, focus, num);
      gNodes.appendChild(g);
    });

    paintLabels();
    paintHits();
  }

  function hexPoints(x, y, r) {
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 180 * (60 * i - 30);
      pts.push((x + r * Math.cos(a)).toFixed(2) + "," + (y + r * Math.sin(a)).toFixed(2));
    }
    return pts.join(" ");
  }
  function pentPoints(x, y, r) {
    var pts = [];
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * (2 * Math.PI / 5);
      pts.push((x + r * Math.cos(a)).toFixed(2) + "," + (y + r * Math.sin(a)).toFixed(2));
    }
    return pts.join(" ");
  }

  /* Figma glyph paths (exported from 258:12705), drawn in their own 20/24px frames. */
  var HEX20 = "M17.5 13.33V6.67C17.5 6.37 17.42 6.09 17.28 5.83C17.13 5.58 16.92 5.37 16.67 5.22L10.83 1.89C10.58 1.75 10.29 1.67 10 1.67C9.71 1.67 9.42 1.75 9.17 1.89L3.33 5.22C3.08 5.37 2.87 5.58 2.72 5.83C2.58 6.09 2.5 6.37 2.5 6.67V13.33C2.5 13.63 2.58 13.91 2.72 14.17C2.87 14.42 3.08 14.63 3.33 14.78L9.17 18.11C9.42 18.25 9.71 18.33 10 18.33C10.29 18.33 10.58 18.25 10.83 18.11L16.67 14.78C16.92 14.63 17.13 14.42 17.28 14.17C17.42 13.91 17.5 13.63 17.5 13.33Z";
  var HEX24 = "M21 16V8C21 7.65 20.91 7.3 20.73 7C20.56 6.7 20.3 6.45 20 6.27L13 2.27C12.7 2.09 12.35 2 12 2C11.65 2 11.3 2.09 11 2.27L4 6.27C3.7 6.45 3.44 6.7 3.27 7C3.09 7.3 3 7.65 3 8V16C3 16.35 3.09 16.7 3.27 17C3.44 17.3 3.7 17.55 4 17.73L11 21.73C11.3 21.91 11.65 22 12 22C12.35 22 12.7 21.91 13 21.73L20 17.73C20.3 17.55 20.56 17.3 20.73 17C20.91 16.7 21 16.35 21 16Z";
  var GLOBE20 = ["M18.33 10C18.33 14.6 14.6 18.33 10 18.33C5.4 18.33 1.67 14.6 1.67 10C1.67 5.4 5.4 1.67 10 1.67C14.6 1.67 18.33 5.4 18.33 10Z", "M1.67 10H18.33", "M10 1.67C12.08 3.95 13.27 6.91 13.33 10C13.27 13.09 12.08 16.05 10 18.33C7.92 16.05 6.73 13.09 6.67 10C6.73 6.91 7.92 3.95 10 1.67Z"];
  var gradSeq = 0;
  function frameG(parent, x, y, size, k) {
    var s = k || 1;
    var g = el("g", { transform: "translate(" + (x - size * s / 2).toFixed(2) + "," + (y - size * s / 2).toFixed(2) + ") scale(" + s + ")" });
    parent.appendChild(g);
    return g;
  }
  /* Hub hexagon: peach fill + stroke, each with the Figma #D9D9D9 → #EAAB78 → #C1DAFF gradient on top. */
  function hubGlyph(parent, x, y, k) {
    var id = "hwbg" + (++gradSeq);
    var g = frameG(parent, x, y, 24, k);
    var defs = el("defs", {});
    [["a", "13.3", "2", "13.3", "22"], ["b", "12", "22", "12", "2"]].forEach(function (d) {
      var lg = el("linearGradient", { id: id + d[0], x1: d[1], y1: d[2], x2: d[3], y2: d[4], gradientUnits: "userSpaceOnUse" });
      [["0.706429", "var(--silver)"], ["0.826923", "var(--peach)"], ["1", "var(--sky)"]].forEach(function (st) {
        lg.appendChild(el("stop", { offset: st[0], "stop-color": st[1] }));
      });
      defs.appendChild(lg);
    });
    g.appendChild(defs);
    g.appendChild(el("path", { d: HEX24, fill: PEACH }));
    g.appendChild(el("path", { d: HEX24, fill: "url(#" + id + "a)" }));
    g.appendChild(el("path", { d: HEX24, fill: "none", stroke: PEACH, "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" }));
    g.appendChild(el("path", { d: HEX24, fill: "none", stroke: "url(#" + id + "b)", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" }));
  }

  function drawShape(g, n, x, y, r, on, focus, num) {
    var sw = 1.5;
    var k = mobile ? 0.9 : 1;
    var ink = on && n.kind !== "hub" ? PEACH : WHITE;
    if (n.shape === "hub" || (n.shape === "hex" && focus)) {
      hubGlyph(g, x, y, k);
      return;
    }
    if (n.shape === "hex") {
      var hg = frameG(g, x, y, 20, k);
      hg.appendChild(el("path", { d: HEX20, fill: BG, stroke: ink, "stroke-width": String(sw), "stroke-linecap": "round", "stroke-linejoin": "round" }));
      if (num != null) {
        var t = el("text", { x: "10", y: "13.64", "text-anchor": "middle", fill: ink, "font-family": "Inter Tight, sans-serif", "font-weight": "500", "font-size": "10" });
        t.textContent = String(num);
        hg.appendChild(t);
      }
      return;
    }
    if (n.shape === "ring") {
      var rg = frameG(g, x, y, 20, k);
      rg.appendChild(el("circle", { cx: "10", cy: "10", r: "7.25", fill: on ? PEACH : BG, stroke: ink, "stroke-width": String(sw) }));
      return;
    }
    if (n.shape === "rsq") {
      var qg = frameG(g, x, y, 20, k);
      qg.appendChild(el("rect", { x: "2.75", y: "2.75", width: "14.5", height: "14.5", rx: "3.6", fill: on ? PEACH : BG, stroke: ink, "stroke-width": String(sw) }));
      return;
    }
    if (n.shape === "globe") {
      var gg = frameG(g, x, y, 20, k);
      gg.appendChild(el("circle", { cx: "10", cy: "10", r: "8.3", fill: BG }));
      GLOBE20.forEach(function (d) {
        gg.appendChild(el("path", { d: d, fill: "none", stroke: ink, "stroke-width": String(sw), "stroke-linecap": "round", "stroke-linejoin": "round" }));
      });
      return;
    }
    if (n.shape === "bot") {
      /* TwinzLab agents: circle with two eyes (Figma "Frame 4"). */
      var bg = frameG(g, x, y, 20, k);
      bg.appendChild(el("circle", { cx: "10", cy: "10", r: "7.5", fill: BG, stroke: ink, "stroke-width": "1" }));
      bg.appendChild(el("rect", { x: "5.9", y: "5.2", width: "2.58", height: "4.91", rx: "1.29", fill: ink }));
      bg.appendChild(el("rect", { x: "11.52", y: "5.2", width: "2.58", height: "4.91", rx: "1.29", fill: ink }));
      return;
    }
    legacyShape(g, n, x, y, r, on, ink);
  }

  function legacyShape(g, n, x, y, r, on, CREAM) {
    /* Step-view part shapes (not drawn in Figma): same 1.5 line weight, white ink. */
    var sw = 1.5, focus = false;
    if (n.shape === "pentagon") {
      g.appendChild(el("polygon", { points: pentPoints(x, y, r), fill: PEACH, stroke: "none" }));
      return;
    }
    if (n.shape === "hex") {
      g.appendChild(el("polygon", {
        points: hexPoints(x, y, r),
        fill: focus ? PEACH : BG,
        stroke: focus ? PEACH : CREAM,
        "stroke-width": String(sw)
      }));
      if (num != null && !focus) {
        var tx = el("text", {
          x: x.toFixed(2), y: (y + 3.3).toFixed(2),
          "text-anchor": "middle",
          fill: CREAM,
          "font-family": "Inter Tight, sans-serif",
          "font-size": "8.5"
        });
        tx.textContent = String(num);
        g.appendChild(tx);
      }
      return;
    }
    if (n.shape === "solid" || n.shape === "dot") {
      g.appendChild(el("circle", { cx: x.toFixed(2), cy: y.toFixed(2), r: r.toFixed(2), fill: on ? PEACH : CREAM, stroke: "none" }));
      return;
    }
    if (n.shape === "circle") {
      g.appendChild(el("circle", {
        cx: x.toFixed(2), cy: y.toFixed(2), r: r.toFixed(2),
        fill: on ? "rgba(var(--peach-rgb),.18)" : "none",
        stroke: CREAM, "stroke-width": String(sw)
      }));
      return;
    }
    if (n.shape === "square") {
      var s = r * 1.85;
      g.appendChild(el("rect", {
        x: (x - s / 2).toFixed(2), y: (y - s / 2).toFixed(2),
        width: s.toFixed(2), height: s.toFixed(2),
        fill: on ? "rgba(var(--peach-rgb),.18)" : "none",
        stroke: CREAM, "stroke-width": String(sw), rx: "1.2"
      }));
      return;
    }
    if (n.shape === "triangle") {
      var h = r * 2.05, w = r * 2.2;
      var pts = [x, y - h * 0.62, x + w * 0.5, y + h * 0.38, x - w * 0.5, y + h * 0.38];
      g.appendChild(el("polygon", {
        points: pts.map(function (v) { return v.toFixed(2); }).join(" "),
        fill: on ? "rgba(var(--peach-rgb),.18)" : "none",
        stroke: CREAM, "stroke-width": String(sw), "stroke-linejoin": "round"
      }));
      return;
    }
    if (n.shape === "dots") {
      var cells = [0,1,0,1, 1,0,1,0, 0,1,1,0, 1,0,1,0];
      var nC = 4, cell = r * 0.28, gap = r * 0.16;
      var total = nC * cell + (nC - 1) * gap;
      var ox = x - total / 2, oy = y - total / 2;
      for (var i = 0; i < cells.length; i++) {
        if (!cells[i]) continue;
        var cx = ox + (i % nC) * (cell + gap), cy = oy + Math.floor(i / nC) * (cell + gap);
        var peach = i === 10 || on;
        g.appendChild(el("rect", {
          x: cx.toFixed(2), y: cy.toFixed(2), width: cell.toFixed(2), height: cell.toFixed(2), rx: "0.4",
          fill: peach ? PEACH : CREAM, opacity: peach ? "1" : "0.55"
        }));
      }
    }
  }

  function paintLabels() {
    Object.keys(NODES).forEach(function (id) {
      var b = bodies[id], n = NODES[id];
      var eln = labelEls[id];
      if (!b || b.op < 0.05) { if (eln) { eln.style.opacity = "0"; eln.style.pointerEvents = "none"; } return; }
      if (!eln) {
        eln = document.createElement("div");
        eln.className = "nlabel";
        eln.innerHTML = '<span class="lt"></span><span class="ls"></span>';
        eln.addEventListener("click", function (ev) { ev.preventDefault(); choose(id); });
        eln.addEventListener("pointerenter", function (ev) { if (ev.pointerType !== "touch") { hoverId = id; paint(); } });
        eln.addEventListener("pointerleave", function () { if (hoverId === id) { hoverId = null; paint(); } });
        labelsEl.appendChild(eln);
        labelEls[id] = eln;
      }
      eln.querySelector(".lt").textContent = n.label;
      var showSub = hoverId === id || selected === id || n.kind === "hub" || n.kind === "person" || n.kind === "link";
      eln.querySelector(".ls").textContent = showSub ? n.sub : "";
      var activeLabel = hoverId || (selected !== "hub" ? selected : null);
      eln.classList.toggle("is-muted", !!activeLabel && activeLabel !== id);
      eln.classList.toggle("is-dim", b.op < 0.8 && selected !== id && hoverId !== id);
      eln.classList.toggle("is-strike", !!n.struck);
      var box = labelBox(b.x, b.y, b.side, b.m, halfOf(id, isHexFocus(id)));
      eln.style.left = box.x + "px";
      eln.style.top = box.y + "px";
      eln.style.width = box.w + "px";
      eln.style.opacity = String(b.op);
      eln.style.pointerEvents = b.top > 0.5 ? "auto" : "none";
    });
  }

  function paintHits() {
    Object.keys(NODES).forEach(function (id) {
      var b = bodies[id];
      var hit = hitEls[id];
      if (!b || b.op < 0.08 || b.top < 0.5) {
        if (hit) { hit.style.display = "none"; hit.tabIndex = -1; }
        return;
      }
      if (!hit) {
        hit = document.createElement("button");
        hit.className = "node-hit";
        hit.type = "button";
        hit.addEventListener("focus", function () {
          if (hit.matches(":focus-visible")) { hoverId = id; paint(); }
        });
        hit.addEventListener("blur", function () {
          if (hoverId === id) { hoverId = null; paint(); }
        });
        hit.addEventListener("click", function (ev) { ev.preventDefault(); choose(id); });
        hit.addEventListener("pointerenter", function (ev) { if (ev.pointerType !== "touch") { hoverId = id; paint(); } });
        hit.addEventListener("pointerleave", function () { if (hoverId === id) { hoverId = null; paint(); } });
        graph.appendChild(hit);
        hitEls[id] = hit;
      }
      var r = Math.max(18, radiusOf(id, isHexFocus(id)) + 10);
      hit.style.display = "block";
      hit.style.left = b.x + "px";
      hit.style.top = b.y + "px";
      hit.style.width = hit.style.height = (r * 2) + "px";
      hit.tabIndex = 0;
      hit.setAttribute("aria-label", NODES[id].label + (NODES[id].sub ? ", " + NODES[id].sub : ""));
    });
  }

  /* ---------- two photo slots beside the card ---------- */
  function slotKeyFor(id) {
    if (!NODES[id] || id === "hub") return "hub";
    if (NODES[id].kind === "part") return NODES[id].parent;
    return SLOTS[id] ? id : "hub";
  }
  /* Each slot reveals its new photo by expanding from the corner that faces the card. */
  function mountIllo(spec) {
    var picture = document.createElement("picture");
    var avif = document.createElement("source");
    avif.type = "image/avif";
    avif.srcset = IMG + spec.name + ".avif";
    var webp = document.createElement("source");
    webp.type = "image/webp";
    webp.srcset = IMG + spec.name + ".webp";
    var img = document.createElement("img");
    img.className = "illo-" + spec.name;
    img.src = IMG + spec.name + ".webp";
    img.alt = "";
    img.decoding = "async";
    img.loading = "lazy";
    picture.appendChild(avif);
    picture.appendChild(webp);
    picture.appendChild(img);
    return picture;
  }
  function setSlots(id) {
    var key = slotKeyFor(id);
    if (key === slotKey) return;
    var pair = SLOTS[key];
    var already = slotEls.every(function (slot, i) {
      if (!slot) return false;
      var img = slot.querySelector(".slot-layer img");
      return slot.querySelectorAll(".slot-layer").length === 1 && img && img.classList.contains("illo-" + pair[i].name);
    });
    slotKey = key;
    if (already) return;
    slotEls.forEach(function (slot, i) {
      if (!slot) return;
      var layer = document.createElement("div");
      layer.className = "slot-layer";
      var spec = pair[i];
      layer.appendChild(mountIllo(spec));
      slot.appendChild(layer);
      var olds = Array.prototype.slice.call(slot.querySelectorAll(".slot-layer")).filter(function (l) { return l !== layer; });
      if (reduce) {
        layer.classList.add("is-in");
        olds.forEach(function (o) { o.remove(); });
        return;
      }
      void layer.offsetWidth;
      window.setTimeout(function () {
        requestAnimationFrame(function () { layer.classList.add("is-in"); });
      }, i * 90);
      window.setTimeout(function () { olds.forEach(function (o) { if (o.parentNode) o.remove(); }); }, 900 + i * 90);
    });
  }

  /* ---------- panel ---------- */
  /* Feather line icons, 20px, 1.5 stroke — the Streamline "Feather Line" set used in Figma. */
  var FEATHER = {
    book: '<path d="M1.67 2.5h5a3.33 3.33 0 0 1 3.33 3.33V17.5A2.5 2.5 0 0 0 7.5 15H1.67z"/><path d="M18.33 2.5h-5A3.33 3.33 0 0 0 10 5.83V17.5a2.5 2.5 0 0 1 2.5-2.5h5.83z"/>',
    flag: '<path d="M3.33 12.5s.84-.83 3.34-.83 4.16 1.66 6.66 1.66 3.34-.83 3.34-.83v-10s-.84.83-3.34.83-4.16-1.66-6.66-1.66-3.34.83-3.34.83z"/><path d="M3.33 18.33V12.5"/>',
    user: '<path d="M16.67 17.5v-1.67a3.33 3.33 0 0 0-3.34-3.33H6.67a3.33 3.33 0 0 0-3.34 3.33v1.67"/><circle cx="10" cy="5.83" r="3.33"/>',
    globe: '<circle cx="10" cy="10" r="8.33"/><path d="M1.67 10h16.66"/><path d="M10 1.67A12.75 12.75 0 0 1 13.33 10 12.75 12.75 0 0 1 10 18.33 12.75 12.75 0 0 1 6.67 10 12.75 12.75 0 0 1 10 1.67z"/>',
    pr: '<circle cx="15" cy="15" r="2.5"/><circle cx="5" cy="5" r="2.5"/><path d="M10.83 5h2.5A1.67 1.67 0 0 1 15 6.67v5.83"/><path d="M5 7.5v10"/>',
    list: '<path d="M6.67 5h10.83M6.67 10h10.83M6.67 15h10.83M2.5 5h.01M2.5 10h.01M2.5 15h.01"/>',
    square: '<rect x="2.5" y="2.5" width="15" height="15" rx="1.67"/>',
    target: '<circle cx="10" cy="10" r="8.33"/><circle cx="10" cy="10" r="5"/><circle cx="10" cy="10" r="1.67"/>',
    chat: '<path d="M17.5 9.58a6.98 6.98 0 0 1-.75 3.17 7.08 7.08 0 0 1-6.33 3.92 6.98 6.98 0 0 1-3.17-.75L2.5 17.5l1.58-4.75a6.98 6.98 0 0 1-.75-3.17 7.08 7.08 0 0 1 3.92-6.33 6.98 6.98 0 0 1 3.17-.75h.41a7.06 7.06 0 0 1 6.67 6.67z"/>',
    left: '<path d="M15.83 10H4.17M10 15.83 4.17 10 10 4.17"/>',
    x: '<path d="M15 5 5 15M5 5l10 10"/>'
  };
  function ico(kind) {
    var map = { tri: "flag", sq: "square", cir: "user", link: "pr", list: "list", book: "book", globe: "globe", target: "target", chat: "chat", left: "left", x: "x", flag: "flag", user: "user" };
    return '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + FEATHER[map[kind] || kind] + "</svg>";
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function acc(id, title, open, inner, opts) {
    opts = opts || {};
    var icon = '<span class="acc-ico" aria-hidden="true">' + ico(opts.icon || "book") + "</span>";
    var tog = opts.x ? '<span class="acc-x" aria-hidden="true">' + ico("x") + "</span>" : '<span class="acc-plus" aria-hidden="true"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><path class="h" d="M4.17 10h11.66"/><path class="v" d="M10 4.17v11.66"/></svg></span>';
    return '<div class="acc' + (open ? " open" : "") + '" data-acc="' + id + '">' +
      '<button class="acc-btn" type="button" aria-controls="hwb-body-' + id + '" aria-expanded="' + (open ? "true" : "false") + '" data-acc-btn="' + id + '">' +
      icon + '<span class="acc-title">' + esc(title) + "</span>" + tog + "</button>" +
      '<div class="acc-body" id="hwb-body-' + id + '"' + (open ? '' : ' inert') + '><div class="acc-inner"><div class="acc-content">' + inner + "</div></div></div></div>";
  }

  function listParts(stepId) {
    return '<ul class="plist">' + COPY.lists[stepId].map(function (it) {
      return '<li><button type="button" data-go="' + it[0] + '"' + (selected === it[0] ? ' class="is-on"' : "") + '><span class="pl-name">' + esc(it[1]) + '</span><span class="pl-note">' + esc(it[2]) + "</span></button></li>";
    }).join("") + "</ul>";
  }
  function connectionsHTML(stepId) {
    var html = '<div class="conn">';
    if (stepId !== "discover") html += '<button type="button" data-go="' + PREV_OF[stepId] + '"><span class="k">Previous</span>' + esc(NODES[PREV_OF[stepId]].label) + "</button>";
    if (stepId === "launch") html += '<button type="button" data-go="discover"><span class="k">Next</span>Discover — if the work should go around again.</button>';
    else html += '<button type="button" data-go="' + NEXT_OF[stepId] + '"><span class="k">Next</span>' + esc(NODES[NEXT_OF[stepId]].label) + "</button>";
    html += '<button type="button" data-go="hub"><span class="k">Index</span>How we build</button></div>';
    return html;
  }

  function renderPanel(withFade) {
    var html = "";
    var isHub = selected === "hub" && view === "hub";
    var personId = NODES[selected] && NODES[selected].kind === "person" ? selected : null;
    var partId = NODES[selected] && NODES[selected].kind === "part" ? selected : null;
    var linkId = NODES[selected] && NODES[selected].kind === "link" ? selected : null;
    var stepId = view !== "hub" ? view : null;

    ichip.hidden = !!isHub;

    if (isHub) {
      if (!["index","steps","people","partners","conn"].includes(openAcc)) openAcc = "index";
      html += acc("index", "Index", openAcc === "index", "<p>" + esc(COPY.hubIntro) + "</p>", { icon: "book" });
      var stepsList = STEPS.map(function (sid) {
        var line = COPY.step[sid].body.split(". ")[0] + ".";
        return '<li><button type="button" data-go="' + sid + '"><span class="pl-name">0' + NODES[sid].n + " / " + esc(NODES[sid].label) + '</span><span class="pl-note">' + esc(line) + "</span></button></li>";
      }).join("");
      html += acc("steps", "Steps", openAcc === "steps", "<p>" + esc(COPY.stepsLead) + "</p><ul class='plist'>" + stepsList + "</ul>", { icon: "flag" });
      var peopleList = PEOPLE.map(function (pid) {
        return '<li><button type="button" data-go="' + pid + '"><span class="pl-name">' + esc(NODES[pid].label) + '</span><span class="pl-note">' + esc(NODES[pid].sub) + "</span></button></li>";
      }).join("");
      html += acc("people", "People", openAcc === "people", "<p>" + esc(COPY.peopleLead) + "</p><ul class='plist'>" + peopleList + "</ul>", { icon: "user" });
      html += acc("partners", "Partners", openAcc === "partners", "<p>" + esc(COPY.partners) + "</p>", { icon: "globe" });
      html += acc("conn", "Connections", openAcc === "conn",
        '<div class="conn">' +
        '<button type="button" data-go="ownapps"><span class="k">Own</span>Own apps</button>' +
        '<button type="button" data-go="partners"><span class="k">Partners</span>With partners</button>' +
        '<button type="button" data-go="converse"><span class="k">Contact</span>Start a conversation</button></div>', { icon: "link" });
    } else if (personId) {
      if (!["person","conn"].includes(openAcc)) openAcc = "person";
      var ptitle = selected === "agents" ? "Team" : "Founder";
      var pconn = '<div class="conn">';
      PEOPLE.forEach(function (pid) {
        if (pid !== selected) pconn += '<button type="button" data-go="' + pid + '"><span class="k">' + esc(NODES[pid].sub) + "</span>" + esc(NODES[pid].label) + "</button>";
      });
      pconn += '<button type="button" data-go="hub"><span class="k">Index</span>How we build</button></div>';
      html += acc("person", ptitle, openAcc === "person",
        '<div class="ptitle">' + esc(NODES[personId].label) + "</div>" +
        '<div class="pmeta">' + esc(COPY.peopleMeta[personId]) + "</div>" +
        "<p>" + esc(COPY.people[personId]) + "</p>", { icon: "user", x: true });
      html += acc("conn", "Connections", openAcc === "conn", pconn, { icon: "link" });
    } else if (linkId) {
      if (!["link","conn"].includes(openAcc)) openAcc = "link";
      var body = linkId === "ownapps" ? COPY.partners : (linkId === "partners" ? COPY.partners : COPY.converse);
      var extra = linkId === "converse" ? '<p><a class="tl" href="/contact/">Start a conversation</a></p>' : "";
      html += acc("link", NODES[linkId].sub, openAcc === "link",
        '<div class="ptitle">' + esc(NODES[linkId].label) + "</div>" +
        '<div class="pmeta">' + esc(NODES[linkId].sub) + "</div>" +
        "<p>" + esc(body) + "</p>" + extra, { icon: linkId === "ownapps" ? "sq" : (linkId === "partners" ? "globe" : "chat"), x: true });
      html += acc("conn", "Connections", openAcc === "conn", '<div class="conn"><button type="button" data-go="hub"><span class="k">Index</span>How we build</button></div>', { icon: "link" });
    } else if (partId) {
      if (!["part","what","conn"].includes(openAcc)) openAcc = "part";
      html += acc("part", "Part", openAcc === "part",
        '<div class="ptitle">' + esc(NODES[partId].label) + "</div>" +
        '<div class="pmeta">' + esc(COPY.partMeta[partId]) + "</div>" +
        "<p>" + esc(COPY.parts[partId]) + "</p>", { icon: "target", x: true });
      html += acc("what", "What we do", openAcc === "what", listParts(stepId), { icon: "list" });
      html += acc("conn", "Connections", openAcc === "conn", connectionsHTML(stepId), { icon: "link" });
    } else {
      if (!["step","what","conn"].includes(openAcc)) openAcc = "step";
      html += acc("step", "Step", openAcc === "step",
        '<div class="ptitle">' + esc(NODES[stepId].label) + "</div>" +
        '<div class="pmeta">' + esc(COPY.step[stepId].meta) + "</div>" +
        "<p>" + esc(COPY.step[stepId].body) + "</p>", { icon: "tri", x: true });
      html += acc("what", "What we do", openAcc === "what", listParts(stepId), { icon: "list" });
      html += acc("conn", "Connections", openAcc === "conn", connectionsHTML(stepId), { icon: "link" });
    }

    function apply() { pbody.innerHTML = html; pbody.classList.remove("is-fade"); }
    if (withFade && !reduce) {
      pbody.classList.add("is-fade");
      window.setTimeout(apply, 160);
    } else apply();
  }

  pbody.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-acc-btn]");
    if (btn) {
      openAcc = btn.getAttribute("data-acc-btn");
      pbody.querySelectorAll(".acc").forEach(function (a) {
        var on = a.getAttribute("data-acc") === openAcc;
        a.classList.toggle("open", on);
        var b = a.querySelector(".acc-btn");
        if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
        a.querySelector(".acc-body").toggleAttribute("inert", !on);
      });
      return;
    }
    var go = ev.target.closest("[data-go]");
    if (go) choose(go.getAttribute("data-go"));
  });
  ichip.addEventListener("click", function () { choose("hub"); });

  function viewFor(id) {
    if (!NODES[id] || id === "hub") return "hub";
    if (NODES[id].kind === "step") return id;
    if (NODES[id].kind === "part") return NODES[id].parent;
    return "hub"; /* person / link stay on the hub map, just highlight + panel */
  }

  function choose(id) {
    if (!NODES[id]) return;
    var nextView = viewFor(id);
    var viewChanged = nextView !== view;
    selected = id;
    if (viewChanged) {
      view = nextView;
      openAcc = view === "hub" ? "index" : (NODES[id].kind === "part" ? "part" : "step");
      applyTargets(view, reduce, false);
    } else {
      if (NODES[id].kind === "person") openAcc = "person";
      else if (NODES[id].kind === "part") openAcc = "part";
      else if (NODES[id].kind === "link") openAcc = "link";
      else if (id === "hub") openAcc = "index";
      else openAcc = "step";
    }
    renderPanel(true);
    setSlots(id);
    paint();
  }

  function resetEntrance() {
    view = "hub"; selected = "hub"; openAcc = "index"; hoverId = null; entered = false; clock = 0;
    ensureBodies();
    applyTargets("hub", false, true);
    if (reduce) {
      applyTargets("hub", true, false);
      Object.keys(bodies).forEach(function (id) { if (bodies[id].visible) bodies[id].op = 1; });
    }
    renderPanel(false);
    paint();
  }

  function waveTop(ms) {
    /* Hub first, then first-level, then leaves — matches the expand-from-path motion. */
    /* Only raise top for nodes in the current layout — never revive pruned ones. */
    if (bodies.hub && bodies.hub.visible && ms >= ENTRANCE_HUB) bodies.hub.top = 1;
    var l1 = STEPS.concat(["ownapps","partners","ahmed","elmodather","agents","converse"]);
    l1.forEach(function (id, i) {
      if (bodies[id] && bodies[id].visible && ms >= ENTRANCE_L1 + i * 55) { bodies[id].top = 1; }
    });
    var l2 = [].concat(PARTS.discover, PARTS.design, PARTS.develop, PARTS.launch);
    l2.forEach(function (id, i) {
      if (bodies[id] && bodies[id].visible && ms >= ENTRANCE_L2 + i * 45) { bodies[id].top = 1; }
    });
    if (ms >= ENTRANCE_L1) entered = true;
  }

  function advanceEntrance(ms) {
    if (reduce) {
      if (ms > 40) {
        entered = true;
        Object.keys(bodies).forEach(function (id) {
          var b = bodies[id];
          if (b.visible) { b.op = 1; b.x = b.tx; b.y = b.ty; }
        });
      }
      return;
    }
    waveTop(ms);
  }

  function setClock(ms) {
    ms = Math.max(0, ms);
    if (ms < clock - 8) {
      resetEntrance();
      var jump = ms, t = 0, step = 1000 / 60;
      while (t < jump) {
        var dt = Math.min(step, jump - t);
        clock = t;
        advanceEntrance(clock);
        if (entered || t >= ENTRANCE_HUB) stepPhysics(dt / 1000);
        t += dt;
      }
      clock = jump;
      advanceEntrance(clock);
      paint();
      return;
    }
    var dtMs = ms - clock;
    if (dtMs > 80 && !reduce) {
      var step = 1000 / 60, t = clock;
      while (t < ms) {
        var dt = Math.min(step, ms - t);
        t += dt; clock = t;
        advanceEntrance(clock);
        if (entered || t >= ENTRANCE_HUB) stepPhysics(dt / 1000);
      }
    } else {
      clock = ms;
      advanceEntrance(clock);
      if (dtMs > 0 && (entered || clock >= ENTRANCE_HUB)) stepPhysics(Math.min(0.05, dtMs / 1000));
    }
    clock = ms;
    paint();
  }

  function measureStage() {
    var r = graph.getBoundingClientRect();
    var nw = Math.max(280, Math.round(r.width));
    var nh = Math.max(280, Math.round(r.height));
    var changed = Math.abs(nw - W) > 1 || Math.abs(nh - H) > 1;
    mobile = isMobile();
    W = nw; H = nh;
    return changed;
  }

  function relayout(instant) {
    measureStage();
    applyTargets(view, instant || reduce, false);
    settle(instant || reduce ? 20 : 50);
  }

  var inView=false, loopId=0, entranceDone=false;
  function syncLoop(){
    if(!inView || document.hidden || !entranceDone || reduce){
      if(loopId)cancelAnimationFrame(loopId);
      loopId=0;
      lastTick=0;
    }else if(!loopId)loopId=requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange",syncLoop);
  function loop(now) {
    loopId=0;
    var dt = lastTick ? Math.min(0.033, (now - lastTick) / 1000) : 1 / 60;
    lastTick = now;
    if (entered || reduce) {
      clock += dt * 1000;
      advanceEntrance(clock);
      stepPhysics(dt);
      paint();
    }
    syncLoop();
  }

  var ioStarted = false;
  function startLive() {
    if (ioStarted) return;
    ioStarted = true;
    setSlots("hub");
    if (reduce) { setClock(2000); settle(8); }
    else {
      resetEntrance();
      var t0 = performance.now();
      function enterLoop(now) {
        setClock(now - t0);
        if (now - t0 < 2800) requestAnimationFrame(enterLoop);
        else { entered = true; entranceDone=true; lastTick = now; syncLoop(); }
      }
      requestAnimationFrame(enterLoop);
    }
  }

  function init() {
    mobile = isMobile();
    measureStage();
    setupSvg();
    ensureBodies();
    resetEntrance();
    var sec = document.getElementById("how-we-build");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        inView=entries[entries.length-1].isIntersecting;
        if(inView)startLive();
        syncLoop();
      }, { threshold: 0 });
      io.observe(sec);
    } else { inView=true; startLive(); }
    if (window.ResizeObserver) {
      new ResizeObserver(function () { if (measureStage()) relayout(true); }).observe(graph);
    }
  }

  function waitFonts() {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(init);
    else init();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", waitFonts);
  else waitFonts();
})();
