/* Shared v2 behaviour: mobile menu, scroll reveal companions, matrix dots, hero text. */
(function () {
  document.querySelectorAll("img.cv-fallback").forEach(function (img) {
    var canvas = img.parentElement && img.parentElement.querySelector("canvas");
    if (canvas && canvas.getContext) img.hidden = true;
  });

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  var OPEN_SETTLE = reduce ? 160 : 1850;
  var CLOSE_MS = reduce ? 160 : 360;
  function applySticky(hide) {
    var header = hide ? 0 : (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0);
    var sbh = parseFloat(getComputedStyle(document.body).getPropertyValue("--sbh")) || 0;
    document.querySelectorAll(".subbar").forEach(function (el) { el.style.top = header + "px"; });
    document.querySelectorAll(".toc > .railbox, .toc > ol").forEach(function (el) { el.style.top = (header + sbh + 56) + "px"; });
    if (window.matchMedia("(max-width:700px)").matches) {
      document.querySelectorAll(".toc").forEach(function (el) { el.style.top = (header + sbh) + "px"; });
    }
  }
  var stickyTimer = 0;
  function setNavHidden(hide) {
    if (isOpen) hide = false;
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
