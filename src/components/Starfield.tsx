"use client";

import { useEffect, useRef } from "react";

/**
 * The night-sky backdrop: a fixed canvas of stars behind every page.
 *
 * Kept deliberately light: a few hundred dots, redrawn about 24 times a second,
 * stopped while the tab is hidden, and drawn once and left still when the visitor
 * has asked for reduced motion. Star positions come from a fixed seed, so the sky
 * looks the same on every visit. The backing store is capped at 1.5x device pixels:
 * at 2x the full-viewport repaint every frame costs more than the slightly softer
 * dots are worth, and small height-only resizes (mobile URL bars) are ignored so
 * scrolling never triggers a rebuild of the sky.
 */

type Star = { x: number; y: number; r: number; a: number; depth: number; tw: number; phase: number; tint: number };

// Constellation shapes in a 0..1 box: points, then pairs of point indexes to join.
// They are made-up shapes, loosely like a dipper, a W and a kite.
const SHAPES: { pts: [number, number][]; lines: [number, number][] }[] = [
  { pts: [[0, 0.35], [0.2, 0.2], [0.4, 0.28], [0.58, 0.45], [0.62, 0.8], [0.92, 0.85], [1, 0.5]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { pts: [[0, 0.2], [0.25, 0.8], [0.5, 0.35], [0.75, 0.9], [1, 0.3]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { pts: [[0.5, 0], [0.9, 0.4], [0.5, 0.62], [0.1, 0.4], [0.5, 1]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]] },
];
// Where each shape sits (fractions of the viewport), its size in px and depth for parallax.
const PLACES = [
  { shape: 0, x: 0.8, y: 0.52, size: 190, depth: 0.5 },
  { shape: 1, x: 0.015, y: 0.66, size: 140, depth: 0.35 },
  { shape: 2, x: 0.46, y: 0.9, size: 120, depth: 0.6 },
];

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TINTS = ["233,237,244", "190,225,255", "200,205,255", "170,240,228"];

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let raf = 0;
    let last = 0;
    let shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextShoot = 9000;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const rand = rng(20261217);
      const count = Math.min(260, Math.round((w * h) / 7000));
      stars = Array.from({ length: count }, () => {
        const depth = 0.2 + rand() * 0.8;
        return {
          x: rand() * w,
          y: rand() * h,
          r: 0.35 + depth * depth * 1.05,
          a: 0.25 + rand() * 0.55,
          depth,
          tw: rand() < 0.28 ? 0.5 + rand() * 1.1 : 0,
          phase: rand() * Math.PI * 2,
          tint: Math.floor(rand() * TINTS.length),
        };
      });
      draw(performance.now());
    }

    function draw(now: number) {
      const still = reduce.matches;
      const scroll = still ? 0 : window.scrollY;
      // Phones have text across the full width, so the sky is kept dimmer there.
      const dim = w < 700 ? 0.7 : 1;
      ctx!.clearRect(0, 0, w, h);

      // Stars are drawn tint by tint so the fill style is set once per tint
      // instead of once per star; globalAlpha carries each star's brightness,
      // which multiplies out to the same rgba() the per-star string built.
      for (let t = 0; t < TINTS.length; t++) {
        ctx!.fillStyle = `rgb(${TINTS[t]})`;
        for (const s of stars) {
          if (s.tint !== t) continue;
          // Nearer stars slide a little further as the page scrolls.
          let y = (s.y - scroll * 0.06 * s.depth) % h;
          if (y < 0) y += h;
          const flicker = s.tw && !still ? 0.62 + 0.38 * Math.sin(now * 0.001 * s.tw + s.phase) : 1;
          ctx!.globalAlpha = s.a * flicker * dim;
          ctx!.beginPath();
          ctx!.arc(s.x, y, s.r, 0, 6.2832);
          ctx!.fill();
        }
      }
      ctx!.globalAlpha = 1;

      // Constellations: faint lines with slightly brighter stars at the joints.
      const small = w < 700;
      const scale = small ? 0.7 : 1;
      for (const p of PLACES) {
        const shape = SHAPES[p.shape];
        const size = p.size * scale;
        const ox = p.x * w;
        const oy = p.y * h - scroll * 0.06 * p.depth;
        ctx!.strokeStyle = small ? "rgba(160,190,255,0.06)" : "rgba(160,190,255,0.13)";
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        for (const [a, b] of shape.lines) {
          ctx!.moveTo(ox + shape.pts[a][0] * size, oy + shape.pts[a][1] * size);
          ctx!.lineTo(ox + shape.pts[b][0] * size, oy + shape.pts[b][1] * size);
        }
        ctx!.stroke();
        ctx!.fillStyle = small ? "rgba(225,235,255,0.3)" : "rgba(225,235,255,0.6)";
        for (const [px, py] of shape.pts) {
          ctx!.beginPath();
          ctx!.arc(ox + px * size, oy + py * size, 1.5, 0, 6.2832);
          ctx!.fill();
        }
      }

      if (shoot) {
        const tail = 70;
        const g = ctx!.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * tail, shoot.y - shoot.vy * tail);
        g.addColorStop(0, `rgba(233,237,244,${(0.75 * shoot.life).toFixed(3)})`);
        g.addColorStop(1, "rgba(233,237,244,0)");
        ctx!.strokeStyle = g;
        ctx!.lineWidth = 1.2;
        ctx!.beginPath();
        ctx!.moveTo(shoot.x, shoot.y);
        ctx!.lineTo(shoot.x - shoot.vx * tail, shoot.y - shoot.vy * tail);
        ctx!.stroke();
      }
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const dt = now - last;
      if (dt < 41) return; // about 24 frames a second is plenty for a slow twinkle
      last = now;
      nextShoot -= dt;
      if (!shoot && nextShoot <= 0) {
        shoot = { x: w * (0.15 + Math.random() * 0.6), y: h * (0.05 + Math.random() * 0.3), vx: 0.9, vy: 0.42, life: 1 };
        nextShoot = 18000 + Math.random() * 22000;
      }
      if (shoot) {
        shoot.x += shoot.vx * dt * 0.5;
        shoot.y += shoot.vy * dt * 0.5;
        shoot.life -= dt / 900;
        if (shoot.life <= 0) shoot = null;
      }
      draw(now);
    }

    function start() {
      cancelAnimationFrame(raf);
      if (reduce.matches || document.hidden) {
        draw(performance.now());
        return;
      }
      last = 0;
      raf = requestAnimationFrame(frame);
    }

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    function onResize() {
      // Mobile browsers fire resize as the URL bar shows and hides during
      // scroll. Rebuilding the sky for a small height-only change stalls the
      // scroll, and the canvas is CSS-sized to the viewport anyway, so only
      // rebuild when the width changes or the height genuinely jumps
      // (rotation, a resized window).
      const wNow = window.innerWidth;
      const hNow = window.innerHeight;
      if (wNow === lastW && Math.abs(hNow - lastH) < 200) return;
      lastW = wNow;
      lastH = hNow;
      resize();
    }

    resize();
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className="stars" />;
}
