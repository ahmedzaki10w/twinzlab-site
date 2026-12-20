/* Shared v2 behaviour: mobile menu, scroll reveal companions, matrix dots, hero text. */
(function () {
  document.querySelectorAll("img.cv-fallback").forEach(function (img) {
    var canvas = img.parentElement && img.parentElement.querySelector("canvas");
    if (canvas && canvas.getContext) img.hidden = true;
  });

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var motionStyle = getComputedStyle(document.documentElement);
  function motionMs(name, fallback) {
    var value = motionStyle.getPropertyValue("--motion-" + name).trim();
    return /^\d+ms$/.test(value) ? parseInt(value, 10) : fallback;
  }

  /* Desktop nav pill: the active rectangle glides from the tab you just left.
     The outgoing key is stored before navigation; a fresh visit has nothing to glide from. */
  (function () {
    var pill = document.querySelector(".nav .pill");
    if (!pill) return;
    var KEY = "tz-pill";
    var TTL = 10000;
    var GLIDE_MS = motionMs("card", 400);
    var ind = document.createElement("span");
    ind.className = "pill-ind";
    ind.setAttribute("aria-hidden", "true");
    pill.insertBefore(ind, pill.firstChild);
    pill.classList.add("pill-live");
    var links = [].slice.call(pill.querySelectorAll("a"));
    var phase = "idle";
    var fromLink = null;
    var currentLink = null;
    var target = null;
    var raf = 0;
    var settleTimer = 0;

    function reduced() {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    function desktop() {
      return window.matchMedia("(min-width: 701px)").matches;
    }
    function keyFromPath(pathname) {
      var p = String(pathname || "/").replace(/\/index\.html$/, "").replace(/\/+$/, "");
      if (p === "") return "home";
      if (p === "/about") return "about";
      if (p === "/lab" || p.indexOf("/lab/") === 0) return "lab";
      return "";
    }
    function linkKey(a) {
      try { return keyFromPath(new URL(a.getAttribute("href"), location.href).pathname); }
      catch (err) { return ""; }
    }
    function linkFor(key) {
      if (!key) return null;
      for (var i = 0; i < links.length; i++) if (linkKey(links[i]) === key) return links[i];
      return null;
    }
    function measure(link) {
      var pb = pill.getBoundingClientRect();
      var lb = link.getBoundingClientRect();
      return { x: lb.left - pb.left, y: lb.top - pb.top, w: lb.width, h: lb.height };
    }
    function usable(r) {
      return !!(r && r.w > 1 && r.h > 1);
    }
    function moved(a, b) {
      return Math.abs(a.x - b.x) > 0.5 || Math.abs(a.y - b.y) > 0.5 || Math.abs(a.w - b.w) > 0.5 || Math.abs(a.h - b.h) > 0.5;
    }
    function write(r) {
      ind.style.transform = "translate3d(" + r.x + "px," + r.y + "px,0)";
      ind.style.width = r.w + "px";
      ind.style.height = r.h + "px";
    }
    function snapTo(r) {
      target = { x: r.x, y: r.y, w: r.w, h: r.h };
      ind.style.transition = "none";
      write(r);
      void ind.offsetWidth;
      ind.style.transition = "";
    }
    function glideTo(r) {
      if (target && !moved(target, r)) return;
      target = { x: r.x, y: r.y, w: r.w, h: r.h };
      ind.style.transition = "";
      write(r);
    }
    function hideInd() {
      target = null;
      ind.classList.remove("is-on");
      ind.style.transition = "none";
      ind.style.width = "0px";
      ind.style.height = "0px";
      void ind.offsetWidth;
      ind.style.transition = "";
    }
    function showAt(r) {
      snapTo(r);
      ind.classList.add("is-on");
    }
    function cancelMotion() {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (settleTimer) { clearTimeout(settleTimer); settleTimer = 0; }
    }
    function placeIdle() {
      if (!currentLink || !desktop()) { hideInd(); return; }
      var r = measure(currentLink);
      if (!usable(r)) { hideInd(); return; }
      showAt(r);
    }
    function finish() {
      settleTimer = 0;
      phase = "idle";
      fromLink = null;
      placeIdle();
    }
    function correct() {
      if (phase === "running" && currentLink && desktop()) {
        var live = measure(currentLink);
        if (usable(live)) glideTo(live);
        return;
      }
      if (phase === "armed") {
        var origin = fromLink || currentLink;
        if (origin && desktop()) {
          var start = measure(origin);
          if (usable(start)) showAt(start);
        }
        return;
      }
      placeIdle();
    }
    function glide(fromEl, toEl) {
      cancelMotion();
      var start = measure(fromEl);
      var end = measure(toEl);
      if (!usable(start) || !usable(end) || reduced() || !desktop()) {
        phase = "idle";
        fromLink = null;
        placeIdle();
        return;
      }
      if (!moved(start, end)) {
        phase = "idle";
        fromLink = null;
        showAt(end);
        return;
      }
      phase = "armed";
      fromLink = fromEl;
      showAt(start);
      raf = requestAnimationFrame(function () {
        raf = requestAnimationFrame(function () {
          raf = 0;
          if (phase !== "armed") return;
          phase = "running";
          var dest = measure(toEl);
          if (!usable(dest)) { finish(); return; }
          glideTo(dest);
          settleTimer = setTimeout(finish, GLIDE_MS + 90);
        });
      });
    }
    function takeIntent() {
      try {
        var raw = sessionStorage.getItem(KEY);
        if (!raw) return "";
        sessionStorage.removeItem(KEY);
        var d = JSON.parse(raw);
        if (d && d.from && (Date.now() - d.ts) < TTL) return d.from;
      } catch (err) {}
      return "";
    }
    function remember() {
      try {
        sessionStorage.setItem(KEY, JSON.stringify({
          from: keyFromPath(location.pathname),
          ts: Date.now()
        }));
      } catch (err) {}
    }
    function sync() {
      currentLink = pill.querySelector("a.on");
      var here = currentLink ? linkKey(currentLink) : "";
      var from = takeIntent();
      var fromEl = from && from !== here ? linkFor(from) : null;
      if (fromEl && currentLink) glide(fromEl, currentLink);
      else {
        cancelMotion();
        phase = "idle";
        fromLink = null;
        placeIdle();
      }
    }
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var node = e.target;
      var a = null;
      while (node && node !== document) {
        if (node.tagName === "A") { a = node; break; }
        node = node.parentNode;
      }
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      remember();
    }, true);
    window.addEventListener("pagehide", remember);
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      takeIntent();
      cancelMotion();
      phase = "idle";
      fromLink = null;
      currentLink = pill.querySelector("a.on");
      placeIdle();
    });
    window.addEventListener("resize", correct);
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { correct(); });
      ro.observe(pill);
      links.forEach(function (a) { ro.observe(a); });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(correct);
    var desk = window.matchMedia("(min-width: 701px)");
    if (desk.addEventListener) desk.addEventListener("change", correct);
    sync();
    try { if (window.performance && performance.mark) performance.mark("pill-ready"); } catch (err) {}
  })();

  var btn = document.querySelector(".menu-toggle");
  var sheet = document.getElementById("nav-sheet");
  var nav = document.querySelector(".nav");
  var isOpen = false;
  var openTimer = null;
  var closeTimer = null;
  var lastY = window.scrollY || 0;
  var scrollTick = false;
  var TOP = 80;
  var THRESHOLD = 6;
  var CLOSE_MS = reduce ? 160 : motionMs("card", 400);
  function applySticky(hide) {
    var header = hide ? 0 : (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0);
    var sbh = parseFloat(getComputedStyle(document.body).getPropertyValue("--sbh")) || 0;
    document.querySelectorAll(".subbar").forEach(function (el) { el.style.top = header + "px"; });
    document.querySelectorAll(".toc > .railbox, .toc > ol").forEach(function (el) { el.style.top = (header + sbh + 56) + "px"; });
    if (window.matchMedia("(max-width:700px)").matches) {
      document.querySelectorAll(".toc").forEach(function (el) { el.style.top = (header + sbh) + "px"; });
    }
  }
  var stickyTimer = 0, navHidden = null;
  window.addEventListener("resize", function () {
    if (navHidden !== null) applySticky(navHidden);
  });
  function setNavHidden(hide) {
    if (isOpen) hide = false;
    if (navHidden === hide) return;
    navHidden = hide;
    if (nav) nav.classList.toggle("is-hidden", !!hide);
    document.documentElement.classList.toggle("nav-is-hidden", !!hide);
    /* WebKit ignores a sticky top change made inside a scroll event until the
       next scroll. Apply it on a later turn so the sub-bar moves immediately. */
    clearTimeout(stickyTimer);
    stickyTimer = setTimeout(function () { applySticky(hide); }, 0);
  }
  function onScroll() {
    var y = window.scrollY || 0;
    if (isOpen || y < TOP) { setNavHidden(false); lastY = y; return; }
    var dy = y - lastY;
    if (Math.abs(dy) < THRESHOLD) return;
    setNavHidden(dy > 0);
    lastY = y;
  }
  window.addEventListener("scroll", function () {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () { onScroll(); scrollTick = false; });
  }, { passive: true });
  if (btn && sheet) {
    var links = [].slice.call(sheet.querySelectorAll(".nav-link"));
    // Wait for both the final link and the footer before clearing the wipe.
    var OPEN_SETTLE = reduce ? 160 : Math.max(
      motionMs("control", 200) + Math.max(0, links.length - 1) * motionMs("stagger", 100) + motionMs("menu", 600),
      700 + motionMs("card", 400)
    ) + 50;
    function focusables() {
      return [btn].concat([].slice.call(sheet.querySelectorAll("a")));
    }
    function setWiped(on) {
      links.forEach(function (a) { a.classList.toggle("is-wiped", on); });
    }
    function openMenu() {
      if (isOpen) return;
      isOpen = true;
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      sheet.classList.remove("is-closing", "is-settled");
      setWiped(false);
      sheet.removeAttribute("inert");
      sheet.setAttribute("aria-hidden", "false");
      btn.setAttribute("aria-expanded", "true");
      btn.setAttribute("aria-label", "Close menu");
      document.body.classList.add("nav-open");
      if (window.TwinzScroll) window.TwinzScroll.stop();
      setNavHidden(false);
      void sheet.offsetWidth;
      sheet.classList.add("is-open");
      if (links.length) links[0].focus({preventScroll:true});
      if (openTimer) clearTimeout(openTimer);
      openTimer = setTimeout(function () {
        sheet.classList.add("is-settled");
        setWiped(true);
        openTimer = null;
      }, OPEN_SETTLE);
    }
    function closeMenu() {
      if (!isOpen) return;
      isOpen = false;
      if (openTimer) { clearTimeout(openTimer); openTimer = null; }
      sheet.classList.remove("is-settled");
      setWiped(true);
      sheet.setAttribute("inert", "");
      sheet.classList.add("is-closing");
      sheet.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("nav-open");
      if (window.TwinzScroll) window.TwinzScroll.start();
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        sheet.classList.remove("is-closing");
        setWiped(false);
        sheet.setAttribute("inert", "");
        sheet.setAttribute("aria-hidden", "true");
        closeTimer = null;
      }, CLOSE_MS);
      btn.focus();
    }
    // A history restore may otherwise bring back a locked navigation sheet.
    window.addEventListener("pageshow", function (event) {
      if (event.persisted && isOpen) closeMenu();
    });
    btn.addEventListener("click", function () { if (isOpen) closeMenu(); else openMenu(); });
    document.addEventListener("keydown", function (e) {
      if (!isOpen) return;
      if (e.key === "Escape") { e.preventDefault(); closeMenu(); return; }
      if (e.key !== "Tab") return;
      var f = focusables();
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 701px)").matches && isOpen) closeMenu();
    });
  }

  if (!reduce) {
    requestAnimationFrame(function () {
      document.querySelectorAll(".t-stagger").forEach(function (el) { el.classList.add("is-shown"); });
    });
  } else {
    document.querySelectorAll(".t-stagger").forEach(function (el) { el.classList.add("is-shown"); });
  }

  var cyc = 1200;
  var tables = {
    scan: function (i) { return (i % 4) * cyc / 10; },
    twinkle: function (i) { return [7, 2, 11, 5, 14, 9, 0, 12, 3, 15, 6, 10, 13, 1, 8, 4].indexOf(i) * cyc / 16; },
    orbit: function (i) {
      var r = [1, 2, 7, 11, 14, 13, 8, 4].indexOf(i);
      return r < 0 ? -1 : r * cyc / 8;
    },
    pulse: function (i) { return [5, 6, 9, 10].indexOf(i) >= 0 ? 0 : cyc * 0.16; }
  };
  document.querySelectorAll(".t-matrix").forEach(function (matrix) {
    if (matrix.childElementCount) return;
    var fn = tables[matrix.dataset.variant] || tables.scan;
    for (var i = 0; i < 16; i++) {
      var cell = document.createElement("i");
      var delay = fn(i);
      if (delay < 0) cell.className = "is-still";
      else cell.style.setProperty("--d", delay);
      matrix.appendChild(cell);
    }
  });
})();

if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 const pointerScript=document.createElement('script');
 pointerScript.src='/assets/v2/dot-cursor.js';
 document.head.append(pointerScript);
}
