/* ============================================================
   KIKKA 菊花 — interaktion & animation
   GSAP + ScrollTrigger + Draggable + SplitText + Lenis
   ============================================================ */

document.documentElement.classList.add("has-js");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Om GSAP inte laddats (t.ex. offline): visa allt innehåll och avbryt.
if (!window.gsap) {
  document.documentElement.classList.remove("has-js");
  const pre = document.querySelector(".preloader");
  if (pre) pre.remove();
} else {
  gsap.registerPlugin(ScrollTrigger, Draggable);
  if (window.InertiaPlugin) gsap.registerPlugin(InertiaPlugin);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ============================================================
     Smooth scroll (Lenis) + ScrollTrigger-koppling
     ============================================================ */
  let lenis = null;
  if (!prefersReducedMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function scrollToTarget(target) {
    const el = document.querySelector(target);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -70, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  }

  $$("[data-scroll-to]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToTarget(link.dataset.scrollTo);
    });
  });

  /* ============================================================
     Header — bakgrund vid scroll
     ============================================================ */
  const header = $(".header");
  const onScroll = () => header.classList.toggle("header--scrolled", window.scrollY > 60);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ============================================================
     Custom cursor
     ============================================================ */
  const cursor = $(".cursor");
  if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !prefersReducedMotion) {
    const dot = $(".cursor__dot");
    const ring = $(".cursor__ring");
    const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power2.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power2.out" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.4, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.4, ease: "power3.out" });

    window.addEventListener("mousemove", (e) => {
      dotX(e.clientX); dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
    });

    $$("[data-cursor='drag']").forEach((zone) => {
      zone.addEventListener("mouseenter", () => {
        cursor.classList.add("cursor--drag");
        gsap.to(ring, { scale: 1.6, duration: 0.35, ease: "power3.out" });
      });
      zone.addEventListener("mouseleave", () => {
        cursor.classList.remove("cursor--drag");
        gsap.to(ring, { scale: 1, duration: 0.35, ease: "power3.out" });
      });
    });

    $$("a, button").forEach((el) => {
      el.addEventListener("mouseenter", () => gsap.to(ring, { scale: 1.5, duration: 0.3 }));
      el.addEventListener("mouseleave", () => gsap.to(ring, { scale: 1, duration: 0.3 }));
    });
  }

  /* ============================================================
     Magnetiska knappar
     ============================================================ */
  if (!prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    $$(".magnetic").forEach((btn) => {
      const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3.out" });
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      btn.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ============================================================
     Marquee
     ============================================================ */
  if (!prefersReducedMotion) {
    gsap.to(".marquee__inner", { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
  }

  /* ============================================================
     Parallax-kanji
     ============================================================ */
  if (!prefersReducedMotion) {
    $$("[data-parallax]").forEach((el) => {
      const amount = parseFloat(el.dataset.parallax) || -10;
      gsap.fromTo(el, { yPercent: -amount }, {
        yPercent: amount,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });
    });
  }

  /* ============================================================
     Scroll-reveals
     ============================================================ */
  function initReveals() {
    if (prefersReducedMotion) return;

    $$("[data-reveal]").forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Stora rubriker: radvis mask-reveal med SplitText
    $$("[data-split]").forEach((el) => {
      let targets = [el];
      try {
        if (window.SplitText) {
          const split = new SplitText(el, { type: "lines", mask: "lines" });
          targets = split.lines;
        }
      } catch (err) { /* fall tillbaka till hel-elementet */ }

      gsap.from(targets, {
        yPercent: 115,
        opacity: window.SplitText ? 1 : 0,
        duration: 1.1,
        stagger: 0.09,
        ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });

    // Räknare i statistiken
    $$("[data-count]").forEach((el) => {
      const end = parseInt(el.dataset.count, 10);
      const start = end > 100 ? end - 50 : 0;
      const counter = { value: start };
      gsap.to(counter, {
        value: end,
        duration: 1.6,
        ease: "power2.out",
        snap: { value: 1 },
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
        onUpdate: () => { el.textContent = Math.round(counter.value); },
      });
    });
  }

  /* ============================================================
     Hero-intro
     ============================================================ */
  function heroIntro() {
    const lines = $$(".hero__line");
    const enso = $(".hero__enso path");

    if (prefersReducedMotion) {
      gsap.set([lines, "[data-hero-fade]"], { opacity: 1 });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    let lineTargets = lines;
    try {
      if (window.SplitText) {
        lineTargets = [];
        lines.forEach((line) => {
          const split = new SplitText(line, { type: "chars" });
          gsap.set(line, { opacity: 1 });
          lineTargets.push(split.chars);
        });
      } else {
        gsap.set(lines, { opacity: 1, yPercent: 100 });
      }
    } catch (err) {
      gsap.set(lines, { opacity: 1, yPercent: 100 });
    }

    if (window.SplitText && Array.isArray(lineTargets) && Array.isArray(lineTargets[0])) {
      lineTargets.forEach((chars, i) => {
        tl.from(chars, {
          yPercent: 115,
          duration: 1,
          stagger: 0.035,
        }, i * 0.12);
      });
    } else {
      tl.to(lines, { yPercent: 0, duration: 1, stagger: 0.12 });
    }

    tl.to("[data-hero-fade]", { opacity: 1, duration: 1, stagger: 0.12 }, "-=0.5");

    if (enso) {
      const len = enso.getTotalLength();
      gsap.set(enso, { strokeDasharray: len, strokeDashoffset: len });
      tl.to(enso, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, 0.2);
    }
  }

  /* ============================================================
     Preloader
     ============================================================ */
  function playPreloader(onDone) {
    const pre = $(".preloader");
    if (!pre) { onDone(); return; }

    if (prefersReducedMotion) {
      pre.remove();
      onDone();
      return;
    }

    if (lenis) lenis.stop();

    const tl = gsap.timeline({
      onComplete: () => {
        pre.remove();
        if (lenis) lenis.start();
        onDone();
      },
    });

    tl.from(".preloader__kanji", { opacity: 0, scale: 0.85, duration: 0.55, ease: "power3.out" })
      .from(".preloader__name", { opacity: 0, letterSpacing: "1em", duration: 0.55, ease: "power3.out" }, "-=0.25")
      .to(".preloader__inner", { opacity: 0, y: -30, duration: 0.4, ease: "power2.in" }, "+=0.35")
      .to(pre, { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, "-=0.1");
  }

  /* ============================================================
     Dish deck — svepbar meny
     ============================================================ */
  function initDeck() {
    const viewport = $(".deck__viewport");
    const track = $(".deck__track");
    const cards = $$(".dish-card");
    const bgKanji = $(".deck__bg-kanji");
    const counterEl = $(".deck__counter-current");
    const progressFill = $(".deck__progress-fill");
    const prevBtn = $(".deck__arrow--prev");
    const nextBtn = $(".deck__arrow--next");
    const deckSection = $(".deck");

    if (!track || !cards.length) return;

    let snaps = [];
    let activeIndex = 0;
    let draggable = null;

    function hexToDim(hex, alpha = 0.14) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
    }

    function computeSnaps() {
      const vw = viewport.clientWidth;
      snaps = cards.map((card) => -(card.offsetLeft - (vw - card.offsetWidth) / 2));
    }

    function nearestIndex(x) {
      let best = 0;
      let bestDist = Infinity;
      snaps.forEach((s, i) => {
        const d = Math.abs(x - s);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }

    // Skala/tona kort efter närhet till mitten + progressbar
    function updateVisuals() {
      const x = gsap.getProperty(track, "x");
      const step = Math.abs(snaps[1] - snaps[0]) || 1;

      cards.forEach((card, i) => {
        const t = gsap.utils.clamp(0, 1, 1 - Math.abs(x - snaps[i]) / step);
        gsap.set(card, {
          scale: 0.9 + 0.1 * t,
          opacity: 0.45 + 0.55 * t,
        });
      });

      const total = snaps[snaps.length - 1] - snaps[0];
      const p = total !== 0 ? gsap.utils.clamp(0, 1, (x - snaps[0]) / total) : 0;
      gsap.set(progressFill, { scaleX: p });

      const idx = nearestIndex(x);
      if (idx !== activeIndex) setActive(idx);
    }

    function setActive(index) {
      activeIndex = index;
      const card = cards[index];
      const accent = card.dataset.accent;
      const kanji = card.dataset.kanji;

      counterEl.textContent = String(index + 1).padStart(2, "0");

      gsap.to("html", {
        "--accent": accent,
        "--accent-dim": hexToDim(accent),
        duration: prefersReducedMotion ? 0 : 0.5,
        ease: "power2.out",
      });

      if (bgKanji.textContent !== kanji) {
        if (prefersReducedMotion) {
          bgKanji.textContent = kanji;
        } else {
          gsap.to(bgKanji, {
            opacity: 0,
            duration: 0.2,
            onComplete: () => {
              bgKanji.textContent = kanji;
              gsap.to(bgKanji, { opacity: 0.05, duration: 0.4 });
            },
          });
        }
      }
    }

    function goTo(index, instant = false) {
      const i = gsap.utils.clamp(0, snaps.length - 1, index);
      gsap.killTweensOf(track);
      if (instant || prefersReducedMotion) {
        gsap.set(track, { x: snaps[i] });
        updateVisuals();
        setActive(i);
      } else {
        gsap.to(track, {
          x: snaps[i],
          duration: 0.8,
          ease: "power3.out",
          onUpdate: updateVisuals,
        });
      }
    }

    function buildDraggable() {
      if (draggable) draggable.kill();

      const config = {
        type: "x",
        bounds: { minX: snaps[snaps.length - 1], maxX: snaps[0] },
        edgeResistance: 0.8,
        onDragStart: () => gsap.killTweensOf(track),
        onDrag: updateVisuals,
        onThrowUpdate: updateVisuals,
      };

      if (window.InertiaPlugin) {
        config.inertia = true;
        config.snap = (value) => snaps[nearestIndex(value)];
      } else {
        // Utan InertiaPlugin: snäpp manuellt när draget släpps
        config.onDragEnd = function () {
          goTo(nearestIndex(this.x));
        };
      }

      draggable = Draggable.create(track, config)[0];
    }

    computeSnaps();
    goTo(0, true);
    buildDraggable();

    prevBtn.addEventListener("click", () => goTo(activeIndex - 1));
    nextBtn.addEventListener("click", () => goTo(activeIndex + 1));

    // Piltangenter när sektionen är i bild
    let deckInView = false;
    ScrollTrigger.create({
      trigger: deckSection,
      start: "top 70%",
      end: "bottom 30%",
      onToggle: (self) => { deckInView = self.isActive; },
    });
    document.addEventListener("keydown", (e) => {
      if (!deckInView) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo(activeIndex - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(activeIndex + 1); }
    });

    // Tabbfokus på ett kort centrerar det
    cards.forEach((card, i) => {
      card.addEventListener("focus", () => { if (i !== activeIndex) goTo(i); });
    });

    // Räkna om vid resize
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        computeSnaps();
        goTo(activeIndex, true);
        buildDraggable();
        ScrollTrigger.refresh();
      }, 200);
    });
  }

  /* ============================================================
     Start — vänta in typsnitten så SplitText mäter rätt,
     men max 2,5 s så sidan aldrig fastnar bakom preloadern
     ============================================================ */
  let started = false;
  function start() {
    if (started) return;
    started = true;
    initDeck();
    initReveals();
    playPreloader(heroIntro);
    ScrollTrigger.refresh();
  }
  document.fonts.ready.then(start);
  setTimeout(start, 2500);
}
