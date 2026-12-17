// Shared motion layer for the project pages in works/.
// Lenis gives the page smooth, weighted scrolling; GSAP + ScrollTrigger run
// scroll-linked effects off the same clock so the two never drift apart.
//
// Load after the libraries, at the end of <body>:
//   <script src="https://cdn.jsdelivr.net/npm/lenis@1.3.31/dist/lenis.min.js"></script>
//   <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
//   <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
//   <script src="motion.js" data-accent="#0a8f8a" data-parallax=".device"></script>
//
// Options on the motion.js tag:
//   data-accent    colour of the thin reading-progress line (default #7fe7ff)
//   data-progress  "off" when the page already draws its own progress bar
//   data-parallax  CSS selector of elements that drift slower than the page
(() => {
  const me = document.currentScript;
  const opt = me ? me.dataset : {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { Lenis, gsap, ScrollTrigger } = window;
  if (!Lenis) return;

  // Lenis's recommended CSS, plus a guard so native smooth scrolling can't fight it.
  const css = document.createElement('style');
  css.textContent = `html.lenis,html.lenis body{height:auto}
html.lenis{scroll-behavior:auto!important}
.lenis:not(.lenis-autoToggle).lenis-stopped{overflow:clip}
.lenis [data-lenis-prevent]{overscroll-behavior:contain}
.lenis.lenis-smooth iframe{pointer-events:none}
#motion-progress{position:fixed;top:0;left:0;right:0;height:2px;z-index:9999;pointer-events:none;transform-origin:0 50%;transform:scaleX(0)}`;
  document.head.appendChild(css);

  // Anchor links land below a sticky header, using the page's own scroll-padding-top.
  const pad = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, anchors: { offset: -pad() }, autoRaf: !gsap });
  window.lenis = lenis;

  // Route the page's own smooth scrollIntoView calls through Lenis too.
  const native = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (o) {
    if (o && typeof o === 'object' && o.behavior === 'smooth' && (!o.block || o.block === 'start')) {
      lenis.scrollTo(this, { offset: -pad() });
    } else native.apply(this, arguments);
  };

  if (!gsap) return;
  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    lenis.on('scroll', ScrollTrigger.update);
  }
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  if (!ScrollTrigger) return;

  // Thin reading-progress line along the top edge.
  if (opt.progress !== 'off') {
    const bar = document.createElement('div');
    bar.id = 'motion-progress';
    bar.style.background = opt.accent || '#7fe7ff';
    document.body.appendChild(bar);
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  }

  // Parallax: chosen elements drift a little slower than the page as it passes.
  if (opt.parallax) {
    for (const el of document.querySelectorAll(opt.parallax)) {
      gsap.fromTo(el, { yPercent: -6 }, {
        yPercent: 10, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  }

  // Section headings settle in with a slight letter-spacing ease as they enter.
  for (const h of document.querySelectorAll('section h2')) {
    gsap.from(h, {
      letterSpacing: '0.05em', duration: 1.2, ease: 'expo.out', clearProps: 'letterSpacing',
      scrollTrigger: { trigger: h, start: 'top 88%', once: true },
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
