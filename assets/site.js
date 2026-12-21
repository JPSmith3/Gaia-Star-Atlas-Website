// Gaia site: drifting star field with constellations that light up, nav state, reveals, night mode.
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Star field ----------
  // Real star positions (RA hours, Dec degrees) so the shapes are true to the sky.
  const CONSTELLATIONS = [
    {
      name: "ORION", at: [0.52, 0.3], scale: 0.5,
      stars: { bet: [5.92, 7.4], bel: [5.42, 6.35], mei: [5.59, 9.93], min: [5.53, -0.3], aln: [5.6, -1.2], alt: [5.68, -1.94], sai: [5.8, -9.67], rig: [5.24, -8.2] },
      lines: [["bet", "mei"], ["mei", "bel"], ["bet", "alt"], ["bel", "min"], ["min", "aln"], ["aln", "alt"], ["alt", "sai"], ["min", "rig"]],
    },
    {
      name: "CASSIOPEIA", at: [0.12, 0.14], scale: 0.42,
      stars: { caph: [0.15, 59.1], sch: [0.68, 56.5], navi: [0.95, 60.7], ruch: [1.43, 60.2], seg: [1.91, 63.7] },
      lines: [["caph", "sch"], ["sch", "navi"], ["navi", "ruch"], ["ruch", "seg"]],
    },
    {
      name: "URSA MAJOR", at: [0.46, 0.9], scale: 0.5,
      stars: { dub: [11.06, 61.75], mer: [11.03, 56.4], phe: [11.9, 53.7], meg: [12.26, 57.0], ali: [12.9, 55.96], miz: [13.4, 54.9], alk: [13.79, 49.3] },
      lines: [["dub", "mer"], ["mer", "phe"], ["phe", "meg"], ["meg", "dub"], ["meg", "ali"], ["ali", "miz"], ["miz", "alk"]],
    },
  ];

  function project(c) {
    const pts = {};
    const keys = Object.keys(c.stars);
    const dec0 = keys.reduce((s, k) => s + c.stars[k][1], 0) / keys.length;
    const ra0 = keys.reduce((s, k) => s + c.stars[k][0], 0) / keys.length;
    let max = 0;
    for (const k of keys) {
      const [ra, dec] = c.stars[k];
      const x = -(ra - ra0) * 15 * Math.cos((dec0 * Math.PI) / 180);
      const y = -(dec - dec0);
      pts[k] = [x, y];
      max = Math.max(max, Math.abs(x), Math.abs(y));
    }
    for (const k of keys) pts[k] = [pts[k][0] / max, pts[k][1] / max];
    return pts;
  }

  function starField(canvas, opts) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w, h, stars, figures;
    const showFigures = opts && opts.figures;

    function size() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 2600);
      stars = Array.from({ length: n }, () => {
        const m = Math.random();
        const tint = Math.random();
        return {
          x: Math.random() * w, y: Math.random() * h,
          r: m > 0.985 ? 1.6 : m > 0.9 ? 1.1 : 0.6,
          a: 0.25 + Math.random() * 0.7,
          tw: Math.random() * Math.PI * 2, sp: 0.4 + Math.random() * 1.4,
          c: tint > 0.88 ? "255,214,170" : tint > 0.75 ? "190,210,255" : "255,253,248",
        };
      });
      const unit = Math.min(w, h) * (w < 700 ? 0.32 : 0.26);
      figures = showFigures && w >= 700 ? CONSTELLATIONS.map((c, i) => {
        const p = project(c);
        const cx = (w < 960 ? [0.78, 0.82, 0.25][i] : c.at[0]) * w;
        const cy = (w < 960 ? [0.1, 0.5, 0.62][i] : c.at[1]) * h;
        const s = unit * c.scale;
        const pts = {};
        for (const k in p) pts[k] = [cx + p[k][0] * s, cy + p[k][1] * s];
        const low = Math.max(...Object.values(pts).map((q) => q[1]));
        return { name: c.name, pts, lines: c.lines, cx, cy: low + 24, phase: i * 4.2 };
      }) : [];
    }

    let t0 = performance.now();
    function frame(now) {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      const drift = reduce ? 0 : t * 3;
      for (const s of stars) {
        const x = (s.x + drift) % w;
        const a = reduce ? s.a : s.a * (0.7 + 0.3 * Math.sin(t * s.sp + s.tw));
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.c},${a})`;
        ctx.arc(x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const f of figures) {
        // Each figure fades in, holds, fades out, on a 12.6 s cycle, staggered.
        const cyc = reduce ? 6 : (t + 12.6 - f.phase) % 12.6;
        const glow = cyc < 1.6 ? cyc / 1.6 : cyc < 7 ? 1 : cyc < 8.6 ? 1 - (cyc - 7) / 1.6 : 0;
        const shift = (p) => p;
        if (glow > 0) {
          ctx.lineWidth = 1.1;
          ctx.strokeStyle = `rgba(150,180,255,${0.45 * glow})`;
          ctx.shadowColor = "rgba(120,160,255,0.8)";
          ctx.shadowBlur = 8 * glow;
          for (const [a, b] of f.lines) {
            const p = shift(f.pts[a]), q = shift(f.pts[b]);
            ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
          }
          ctx.shadowBlur = 0;
          ctx.fillStyle = `rgba(254,253,250,${0.5 * glow})`;
          ctx.font = "500 11px -apple-system, BlinkMacSystemFont, sans-serif";
          ctx.textAlign = "center";
          if ("letterSpacing" in ctx) ctx.letterSpacing = "3px";
          ctx.fillText(f.name, f.cx, f.cy);
        }
        for (const k in f.pts) {
          const p = shift(f.pts[k]);
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,253,245,${0.55 + 0.45 * glow})`;
          ctx.shadowColor = "rgba(255,255,255,0.9)";
          ctx.shadowBlur = 6 + 6 * glow;
          ctx.arc(p[0], p[1], 1.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    }

    let raf;
    size();
    if (reduce) frame(performance.now());
    else {
      // Only animate while visible.
      new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) raf = requestAnimationFrame(frame);
      }).observe(canvas);
    }
    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { size(); if (reduce) frame(performance.now()); }, 150);
    });
  }

  starField(document.getElementById("sky"), { figures: true });
  starField(document.getElementById("sky-2"), { figures: false });

  // ---------- Nav background on scroll ----------
  const nav = document.querySelector(".nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // ---------- Night mode ----------
  const toggle = document.getElementById("night-toggle");
  if (toggle) {
    const swap = document.getElementById("map-swap");
    toggle.addEventListener("click", () => {
      const on = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", String(on));
      document.documentElement.classList.toggle("night", on);
      if (swap) swap.classList.toggle("on", on);
    });
  }
})();
