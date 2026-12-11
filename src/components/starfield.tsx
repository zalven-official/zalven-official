import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dx: number; // resting drift
  dy: number;
  size: number;
  depth: number; // 0..1, scales scroll parallax
  phase: number;
  alpha: number;
}

const RADIUS = 340; // how far the cursor's pull reaches
const HORIZON = 11; // inside this a star is swallowed

/**
 * Page-wide starfield behind everything. Stars drift and parallax with scroll;
 * the cursor acts as a black hole that bends them into a spiral and swallows them.
 */
export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let raf = 0;
    let lastScroll = window.scrollY;
    let last = performance.now();
    const hole = { x: 0, y: 0, on: false, amount: 0 };

    const spawn = (s?: Star, edge = false): Star => {
      const depth = 0.25 + Math.random() * 0.75;
      let x = Math.random() * w;
      let y = Math.random() * h;
      if (edge) {
        // respawn off to a random side so a swallowed star "returns" from afar
        if (Math.random() < 0.5) x = Math.random() < 0.5 ? -4 : w + 4;
        else y = Math.random() < 0.5 ? -4 : h + 4;
      }
      const dx = (Math.random() - 0.5) * 0.08 * depth;
      const dy = (Math.random() - 0.5) * 0.05 * depth;
      const next: Star = {
        x,
        y,
        vx: dx,
        vy: dy,
        dx,
        dy,
        size: 0.6 + depth * 1.5 + (Math.random() < 0.06 ? 1 : 0),
        depth,
        phase: Math.random() * Math.PI * 2,
        alpha: edge ? 0 : 1,
      };
      return s ? Object.assign(s, next) : next;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // phones get a sparser sky
      const count = w < 640 ? 40 : Math.round(Math.min(320, Math.max(90, (w * h) / 6500)));
      stars = Array.from({ length: count }, () => spawn());
      if (reduced) draw(0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const tw = 0.65 + 0.35 * Math.sin(t * 0.0014 + s.phase);
        const speed = Math.hypot(s.vx, s.vy);
        const a = s.alpha * tw * (0.35 + s.depth * 0.65);
        ctx.fillStyle = `rgba(207,227,241,${a.toFixed(3)})`;
        if (speed > 1.2) {
          // streak along the direction of travel when being dragged in
          ctx.strokeStyle = `rgba(207,227,241,${(a * 0.7).toFixed(3)})`;
          ctx.lineWidth = s.size;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 2.6, s.y - s.vy * 2.6);
          ctx.stroke();
        }
        ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      const sy = window.scrollY;
      const dScroll = sy - lastScroll;
      lastScroll = sy;
      hole.amount += ((hole.on ? 1 : 0) - hole.amount) * Math.min(0.12 * dt, 1);

      for (const s of stars) {
        s.y -= dScroll * s.depth * 0.35; // parallax
        if (s.alpha < 1) s.alpha = Math.min(1, s.alpha + 0.01 * dt);

        if (hole.amount > 0.05) {
          const ex = hole.x - s.x;
          const ey = hole.y - s.y;
          const d = Math.hypot(ex, ey) || 1;
          if (d < HORIZON * 0.9 && hole.on) {
            spawn(s, true);
            continue;
          }
          if (d < RADIUS) {
            const pull = (1 - d / RADIUS) ** 2 * 0.85 * hole.amount;
            s.vx += (ex / d) * pull * dt + (-ey / d) * pull * 0.75 * dt; // gravity + swirl
            s.vy += (ey / d) * pull * dt + (ex / d) * pull * 0.75 * dt;
          }
        }
        // relax back to the resting drift
        s.vx = s.dx + (s.vx - s.dx) * 0.975 ** dt;
        s.vy = s.dy + (s.vy - s.dy) * 0.975 ** dt;
        const sp = Math.hypot(s.vx, s.vy);
        if (sp > 16) {
          s.vx = (s.vx / sp) * 16;
          s.vy = (s.vy / sp) * 16;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < -8) s.x = w + 8;
        else if (s.x > w + 8) s.x = -8;
        if (s.y < -8) s.y = h + 8;
        else if (s.y > h + 8) s.y = -8;
      }
      draw(now);
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hole.x = e.clientX;
      hole.y = e.clientY;
      hole.on = true;
    };
    const onLeave = () => (hole.on = false);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    if (!reduced) raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 size-full" />
  );
}
