/* Desktop wheel inertia via Lenis 1.3.30. Touch stays native. Reduced motion stays native. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function nativeScrollTo(target, immediate) {
    var behavior = immediate || reduce ? "auto" : "smooth";
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: behavior });
      return;
    }
    if (target && target.scrollIntoView) target.scrollIntoView({ behavior: behavior, block: "start" });
  }

  if (reduce || typeof Lenis !== "function") {
    window.TwinzScroll = {
      stop: function () {},
      start: function () {},
      scrollTo: function (target, opts) { nativeScrollTo(target, opts && opts.immediate); }
    };
    return;
  }

  var lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: true,
    anchors: true,
    stopInertiaOnNavigate: true
  });

  window.TwinzScroll = {
    stop: function () { lenis.stop(); },
    start: function () { lenis.start(); },
    scrollTo: function (target, opts) { lenis.scrollTo(target, opts || {}); }
  };
})();
