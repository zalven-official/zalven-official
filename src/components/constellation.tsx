import { useEffect, useRef } from "react";

type Kind = "square" | "square-fill" | "ring" | "dot" | "triangle" | "cross";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  kind: Kind;
  angle: number;
  spin: number;
}

const KINDS: Kind[] = ["square", "dot", "ring", "square-fill", "triangle", "dot", "cross"];
const LINK_DISTANCE = 260;

function createNodes(width: number, height: number): Node[] {
  // phones get far fewer shapes so the hero stays calm
  const count = width < 640 ? 4 : Math.round(Math.min(18, Math.max(8, (width * height) / 110000)));
  return Array.from({ length: count }, (_, i) => {
    const kind = KINDS[i % KINDS.length]!;
    const big = kind !== "dot";
    return {
      x: Math.random() * width,
      y: Math.random() * height * 0.78,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      size: big ? 8 + Math.random() * 14 : 2 + Math.random() * 3,
      kind,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.004,
    };
  });
}

/** Drifting squares/rings/dots joined by faint lines, with gentle pointer repulsion. */
export function Constellation({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes(width, height);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Few lines: each node links only to its single nearest neighbour.
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]!;
        let best: Node | undefined;
        let bestD = LINK_DISTANCE;
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(a.x - nodes[j]!.x, a.y - nodes[j]!.y);
          if (d < bestD) {
            bestD = d;
            best = nodes[j];
          }
        }
        if (best) {
          ctx.strokeStyle = `rgba(255,255,255,${(1 - bestD / LINK_DISTANCE) * 0.3})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(best.x, best.y);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = "#fff";
      ctx.fillStyle = "#fff";
      for (const n of nodes) {
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.rotate(n.angle);
        if (n.kind === "square") {
          ctx.lineWidth = 3;
          ctx.strokeRect(-n.size / 2, -n.size / 2, n.size, n.size);
        } else if (n.kind === "square-fill") {
          ctx.fillRect(-n.size / 2, -n.size / 2, n.size, n.size);
        } else if (n.kind === "ring") {
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, n.size / 2, 0, Math.PI * 2);
          ctx.stroke();
        } else if (n.kind === "triangle") {
          const r = n.size / 2;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r, r * 0.8);
          ctx.lineTo(-r, r * 0.8);
          ctx.closePath();
          ctx.stroke();
        } else if (n.kind === "cross") {
          const r = n.size / 2;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-r, -r);
          ctx.lineTo(r, r);
          ctx.moveTo(r, -r);
          ctx.lineTo(-r, r);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, n.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const step = () => {
      for (const n of nodes) {
        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 160 && d > 0) {
          n.vx += (dx / d) * 0.02;
          n.vy += (dy / d) * 0.02;
        }
        n.vx *= 0.995;
        n.vy *= 0.995;
        n.x += n.vx;
        n.y += n.vy;
        n.angle += n.spin;
        if (n.x < -30) n.x = width + 30;
        if (n.x > width + 30) n.x = -30;
        if (n.y < -30) n.y = height * 0.78;
        if (n.y > height * 0.8) n.y = -30;
      }
      draw();
      raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(step);
    };

    resize();
    if (reduced) draw();
    else raf = requestAnimationFrame(step);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
