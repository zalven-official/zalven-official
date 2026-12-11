import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { skillIcon } from "@/lib/skill-icons";
import { describeNode, graphLinks, graphNodes, type GraphNodeData } from "@/data/resume";
import { reducedMotion } from "@/lib/mode";

interface SimNode extends GraphNodeData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  pinned: boolean;
  /** brand icon for skill nodes that have one */
  icon?: { path: Path2D; color: string };
}

const ICON_RADIUS = 12;
const RADIUS = { me: 20, role: 13, skill: 6.5, project: 8 } as const;
const COLOR = { me: "#ffffff", role: "#8cc4e6", skill: "#cfe3f1", project: "#f2f8fc" } as const;

/* ---------- Brain silhouette used as the graph's starting layout ---------- */

/** Radius of the cerebrum outline at angle t (unit ellipse 1 x 0.72 with gyri-like wobble). */
const cerebrumR = (t: number) => 1 + 0.04 * Math.sin(9 * t) + 0.03 * Math.sin(5 * t + 1);

function inBrain(x: number, y: number) {
  const r = Math.hypot(x, y / 0.72);
  if (r <= cerebrumR(Math.atan2(y / 0.72, x))) return true;
  if (((x - 0.42) / 0.3) ** 2 + ((y - 0.62) / 0.2) ** 2 <= 1) return true; // cerebellum
  return x > 0.1 && x < 0.24 && y > 0.6 && y < 0.92; // brain stem
}

/** Half-width of the brain in px so the whole silhouette fits the canvas. */
const brainScale = (w: number, h: number) =>
  Math.min(w / 2 - Math.min(100, w * 0.14), (h / 2 - 90) / 0.92);

/** Deterministic spread of `count` points inside the brain (dart throwing with a shrinking min distance). */
function brainPoints(count: number) {
  let seed = 7;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const pts: [number, number][] = [];
  let minD = 0.2;
  while (pts.length < count) {
    let placed = false;
    for (let k = 0; k < 200 && !placed; k++) {
      const x = (rand() * 2 - 1) * 1.05;
      const y = (rand() * 2 - 1) * 0.95;
      if (!inBrain(x, y)) continue;
      if (pts.every(([px, py]) => Math.hypot(px - x, py - y) > minD)) {
        pts.push([x, y]);
        placed = true;
      }
    }
    if (!placed) minD *= 0.92;
  }
  return pts;
}

/** Force-directed knowledge graph: roles and skills orbiting me. Hover to trace, drag to move. */
export function KnowledgeGraph() {
  const ref = useRef<HTMLCanvasElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const placeRef = useRef<() => void>(undefined);
  const [activeId, setActiveId] = useState<string | null>(null);
  // node types the visitor switched off with the legend (they fade out, labels hidden)
  const [hiddenTypes, setHiddenTypes] = useState<Set<string>>(new Set());
  const hiddenRef = useRef(hiddenTypes);
  const drawRef = useRef<() => void>(undefined);

  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const [a, b] of graphLinks) {
      (map.get(a) ?? map.set(a, new Set()).get(a)!).add(b);
      (map.get(b) ?? map.set(b, new Set()).get(b)!).add(a);
    }
    return map;
  }, []);

  // legend toggles: keep the canvas loop's ref in step and repaint (needed when motion is reduced)
  useEffect(() => {
    hiddenRef.current = hiddenTypes;
    drawRef.current?.();
  }, [hiddenTypes]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = reducedMotion();
    let width = 0;
    let height = 0;
    let raf = 0;
    let running = false;
    let alpha = 1;
    let hover: SimNode | null = null;
    let drag: SimNode | null = null;
    let lastActive: string | null = null;
    let selected: SimNode | null = null;
    let downNode: SimNode | null = null;
    let downAt = { x: 0, y: 0 };

    // Start as a brain: nodes sit inside the silhouette, then are released to flow into the graph.
    const initW = canvas.clientWidth || 900;
    const initH = canvas.clientHeight || 600;
    const S0 = brainScale(initW, initH);
    const spots = brainPoints(graphNodes.length);
    const nodes: SimNode[] = graphNodes.map((n, i) => {
      const brand = n.type === "skill" ? skillIcon(n.label) : null;
      return {
        ...n,
        x: n.type === "me" ? 0 : spots[i]![0] * S0,
        y: n.type === "me" ? 0 : spots[i]![1] * S0,
        vx: 0,
        vy: 0,
        r: brand ? ICON_RADIUS : RADIUS[n.type],
        pinned: n.type === "me",
        icon: brand ? { path: new Path2D(brand.path), color: brand.color } : undefined,
      };
    });
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const links = graphLinks.map(([a, b]) => ({ a: byId.get(a)!, b: byId.get(b)! }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      alpha = Math.max(alpha, 0.5);
      draw();
    };

    const simulate = () => {
      const scale = Math.min(width / 1.5, height) / 480;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]!;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]!;
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          const d2 = Math.max(dx * dx + dy * dy, 60);
          const f = (2600 * scale * scale) / d2;
          const d = Math.sqrt(d2);
          dx /= d;
          dy /= d;
          a.vx -= dx * f;
          a.vy -= dy * f;
          b.vx += dx * f;
          b.vy += dy * f;
        }
      }
      for (const { a, b } of links) {
        const rest = (a.type === "me" || b.type === "me" ? 170 : 88) * scale;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const f = (d - rest) * 0.02;
        a.vx += (dx / d) * f;
        a.vy += (dy / d) * f;
        b.vx -= (dx / d) * f;
        b.vy -= (dy / d) * f;
      }
      for (const n of nodes) {
        if (n.pinned) {
          n.vx = n.vy = 0;
          continue;
        }
        // gentle pull to centre + slow tangential swirl so it keeps breathing
        n.vx += -n.x * 0.004 - n.y * 0.00045;
        n.vy += -n.y * 0.004 + n.x * 0.00045;
        // ambient wander: each node meanders on its own phase so the graph never goes still
        const t = performance.now() / 1000 + n.x * 0.01;
        n.vx += Math.cos(t * 0.7 + n.r) * 0.05;
        n.vy += Math.sin(t * 0.6 + n.r * 2) * 0.05;
        n.vx *= 0.86;
        n.vy *= 0.86;
        n.x += n.vx * Math.max(alpha, 0.35);
        n.y += n.vy * Math.max(alpha, 0.35);
        // keep nodes and their labels inside the canvas
        const mx = Math.min(70, width * 0.1);
        n.x = Math.max(-width / 2 + mx, Math.min(width / 2 - mx, n.x));
        n.y = Math.max(-height / 2 + 30, Math.min(height / 2 - 50, n.y));
      }
      alpha = Math.max(alpha * 0.992, 0.35);
    };

    /** Position the popup beside the focused node: right on the left half, left on the right half, above in the middle. */
    const place = () => {
      const el = popRef.current;
      const focus = hover ?? drag ?? selected;
      if (!el || !focus) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const px = focus.x + width / 2;
      const py = focus.y + height / 2;
      const gap = focus.r + 18;
      const centered = Math.abs(px - width / 2) < width * 0.16;
      let left: number;
      let top: number;
      if (centered) {
        left = px - w / 2;
        top = py > h + gap + 24 ? py - gap - h - 6 : py + gap + 28;
      } else {
        left = px < width / 2 ? px + gap : px - gap - w;
        top = py - h / 2;
      }
      left = Math.max(8, Math.min(width - w - 8, left));
      top = Math.max(8, Math.min(height - h - 8, top));
      el.style.transform = `translate(${left}px, ${top}px)`;
      el.style.visibility = "visible";
    };
    placeRef.current = place;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);
      const focus = hover ?? drag ?? selected;
      const near = focus ? adjacency.get(focus.id) : undefined;
      const lit = (n: SimNode) => !focus || n === focus || near?.has(n.id);

      for (const { a, b } of links) {
        const on = focus && (a === focus || b === focus);
        ctx.strokeStyle = on
          ? "rgba(140,196,230,0.9)"
          : focus
            ? "rgba(255,255,255,0.05)"
            : "rgba(255,255,255,0.16)";
        ctx.lineWidth = on ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (const n of nodes) {
        const on = lit(n);
        ctx.globalAlpha = hiddenRef.current.has(n.type) ? 0.06 : on ? 1 : 0.22;
        ctx.fillStyle = COLOR[n.type];
        ctx.strokeStyle = COLOR[n.type];
        if (n.type === "role") {
          ctx.lineWidth = 2.5;
          ctx.strokeRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
        } else if (n.type === "project") {
          ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
        } else if (n.type === "me") {
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (n.icon) {
          // skill with a brand icon: just the white logo, no disc behind it
          const r = n === focus ? n.r + 2 : n.r;
          const size = r * 1.3;
          ctx.save();
          ctx.translate(n.x - size / 2, n.y - size / 2);
          ctx.scale(size / 24, size / 24);
          ctx.fillStyle = n.icon.color;
          ctx.fill(n.icon.path);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n === focus ? n.r + 2 : n.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Labels in priority order; a label that would collide with one already placed is skipped
      // (unless it belongs to the focused node or its neighbours), so the outer ring stays legible.
      const PRIORITY = { me: 0, role: 1, project: 2, skill: 3 } as const;
      const placed: [number, number, number, number][] = [];
      const order = [...nodes].sort(
        (p, q) =>
          Number(!lit(p) || !focus) - Number(!lit(q) || !focus) ||
          PRIORITY[p.type] - PRIORITY[q.type],
      );
      for (const n of order) {
        if (hiddenRef.current.has(n.type)) continue;
        const big = n.type === "me" || n.type === "role";
        ctx.font = `${big ? 600 : 500} ${big ? 15 : 13}px Barlow, sans-serif`;
        ctx.textAlign = "center";
        const w = ctx.measureText(n.label).width + 8;
        const y = n.y + n.r + (big ? 20 : 17);
        const box: [number, number, number, number] = [n.x - w / 2, y - 13, w, 17];
        const must = n.type === "me" || (focus && lit(n));
        const clash = placed.some(
          ([x, y0, bw, bh]) =>
            box[0] < x + bw && box[0] + box[2] > x && box[1] < y0 + bh && box[1] + box[3] > y0,
        );
        if (clash && !must) continue;
        placed.push(box);
        ctx.globalAlpha = lit(n) ? 1 : 0.22;
        ctx.fillStyle = "#fff";
        ctx.fillText(n.label, n.x, y);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      place();
    };
    drawRef.current = draw;

    const frame = () => {
      simulate();
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const pick = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left - width / 2;
      const y = e.clientY - r.top - height / 2;
      let best: SimNode | null = null;
      let bestD = e.pointerType === "touch" ? 30 : 18;
      for (const n of nodes) {
        const d = Math.hypot(n.x - x, n.y - y) - n.r;
        if (d < bestD) {
          bestD = d;
          best = n;
        }
      }
      return { best, x, y };
    };
    const sync = () => {
      const id = (hover ?? drag ?? selected)?.id ?? null;
      if (id !== lastActive) {
        lastActive = id;
        setActiveId(id);
      }
    };
    const onMove = (e: PointerEvent) => {
      const { best, x, y } = pick(e);
      if (drag) {
        drag.x = x;
        drag.y = y;
        alpha = 0.8;
      } else {
        hover = best;
        canvas.style.cursor = best ? "grab" : "default";
      }
      sync();
      if (reduced) draw();
    };
    const onDown = (e: PointerEvent) => {
      const { best, x, y } = pick(e);
      downNode = best;
      downAt = { x, y };
      if (!best || best.type === "me" || e.pointerType === "touch") return;
      drag = best;
      best.pinned = true;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onUp = (e: PointerEvent) => {
      const { x, y } = pick(e);
      const isClick = Math.hypot(x - downAt.x, y - downAt.y) < 6;
      if (drag) {
        drag.pinned = false;
        drag = null;
        alpha = 0.8;
        canvas.style.cursor = "default";
      }
      if (e.type === "pointerup" && isClick) {
        selected = downNode && downNode !== selected ? downNode : null;
        sync();
        if (reduced) draw();
      }
      downNode = null;
    };
    const onLeave = () => {
      hover = null;
      sync();
      if (reduced) draw();
    };

    resize();
    if (reduced) {
      for (let i = 0; i < 400; i++) simulate();
      draw();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop()));
    io.observe(canvas);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [adjacency]);

  const ctx = activeId ? describeNode(activeId) : null;

  useLayoutEffect(() => {
    placeRef.current?.();
  }, [activeId]);

  return (
    <div>
      <div className="relative">
        <canvas
          ref={ref}
          aria-label="Knowledge graph connecting Zalven's roles and skills"
          className="block h-[44rem] w-full lg:h-[52rem]"
        />

        {ctx && (
          <div
            ref={popRef}
            aria-live="polite"
            style={{ visibility: "hidden" }}
            className="pointer-events-none absolute top-0 left-0 z-10 w-[min(22rem,calc(100%-1rem))] rounded-md border border-border bg-card/90 p-4 shadow-xl shadow-black/40 backdrop-blur-md"
          >
            <h3 className="font-semibold">{ctx.title}</h3>
            {ctx.subtitle && <p className="text-xs text-muted-foreground">{ctx.subtitle}</p>}
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-foreground/85">
              {ctx.bullets.slice(0, 5).map((b) => (
                <li
                  key={b}
                  className="relative pl-3.5 before:absolute before:left-0 before:text-wave-light before:content-['▪']"
                >
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-2 px-4 text-xs text-muted-foreground">
        <li className="flex items-center gap-2 px-2 py-1">
          <span className="size-3 rounded-full border-2 border-white" />
          Me
        </li>
        {(
          [
            [
              "role",
              "Roles / topics",
              <span key="r" className="size-3 border-2 border-[#8cc4e6]" />,
            ],
            ["project", "Projects", <span key="p" className="size-2.5 bg-[#f2f8fc]" />],
            ["skill", "Skills", <span key="s" className="size-2 rounded-full bg-[#cfe3f1]" />],
          ] as const
        ).map(([type, label, mark]) => (
          <li key={type}>
            <button
              type="button"
              aria-pressed={!hiddenTypes.has(type)}
              title={`Show or hide ${label.toLowerCase()}`}
              onClick={() =>
                setHiddenTypes((prev) => {
                  const next = new Set(prev);
                  if (!next.delete(type)) next.add(type);
                  return next;
                })
              }
              className={`flex items-center gap-2 rounded-full border px-3 py-1 transition-colors hover:text-foreground ${
                hiddenTypes.has(type)
                  ? "border-transparent line-through opacity-50"
                  : "border-border"
              }`}
            >
              {mark}
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
