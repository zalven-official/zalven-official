import {
  BookOpenText,
  Brain,
  Cloud,
  CreditCard,
  Database,
  Globe,
  KeyRound,
  ListChecks,
  Network,
  ToggleRight,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";

import { skillGroups } from "@/data/resume";
import { skillIcon } from "@/lib/skill-icons";
import { reducedMotion } from "@/lib/mode";

/** Generic icons for skills that have no brand icon. */
const FALLBACK: Record<string, LucideIcon> = {
  Hertz: Zap,
  "Bun ORM": Database,
  Asynq: ListChecks,
  "Salesforce CPQ": Cloud,
  Zuora: CreditCard,
  Unleash: ToggleRight,
  PASETO: KeyRound,
  gRPC: Network,
  REST: Globe,
  RAG: BookOpenText,
  DCNN: Brain,
  LSTM: Brain,
};

function SkillGlyph({ name }: { name: string }) {
  const brand = skillIcon(name);
  if (brand) {
    return (
      <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0" fill={brand.color}>
        <path d={brand.path} />
      </svg>
    );
  }
  const Fallback = FALLBACK[name];
  return Fallback ? <Fallback aria-hidden className="size-4 shrink-0 text-white" /> : null;
}

/** px/s of constant drift per row; rows alternate direction and also react to scroll speed. */
const SPEEDS = [46, 72, 34];
const SCROLL_PUSH = 0.9;

function Row({
  items,
  rowRef,
}: {
  items: string[];
  rowRef: (el: HTMLUListElement | null) => void;
}) {
  const loop = [...items, ...items];
  return (
    <div className="marquee-mask overflow-hidden py-2">
      <ul ref={rowRef} className="marquee-list flex w-max gap-3 will-change-transform">
        {loop.map((s, i) => (
          <li
            key={`${s}-${i}`}
            aria-hidden={i >= items.length}
            style={{ animationDelay: `${(i % items.length) * 180}ms` }}
            className="animate-bob flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-sm whitespace-nowrap transition-[transform,background-color,border-color] duration-200 hover:scale-110 hover:border-wave-light hover:bg-wave/40"
          >
            <SkillGlyph name={s} />
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Three rows of skills that drift in alternating directions. Scrolling the page shoves them
 * along (faster scroll = faster flow), and hovering a row slows it so you can read.
 */
export function SkillsMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLUListElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current!;
    if (reducedMotion()) return;

    const els = rows.current;
    const pos = els.map(() => 0);
    const half = els.map(() => 1);
    const hovered = els.map(() => false);
    let lastY = window.scrollY;
    let last = performance.now();
    let raf = 0;
    let running = false;

    const measure = () => els.forEach((el, i) => (half[i] = (el?.scrollWidth ?? 2) / 2));
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      els.forEach((el, i) => {
        if (!el) return;
        const dir = i % 2 === 0 ? -1 : 1;
        const slow = hovered[i] ? 0.15 : 1;
        pos[i]! += dir * (SPEEDS[i % SPEEDS.length]! * dt * slow + Math.abs(dy) * SCROLL_PUSH);
        const w = half[i]!;
        pos[i] = pos[i]! % w;
        if (pos[i]! > 0) pos[i]! -= w;
        el.style.transform = `translate3d(${pos[i]!.toFixed(1)}px,0,0)`;
      });
      raf = requestAnimationFrame(frame);
    };

    const enters = els.map((el, i) => {
      const on = () => (hovered[i] = true);
      const off = () => (hovered[i] = false);
      el?.addEventListener("pointerenter", on);
      el?.addEventListener("pointerleave", off);
      return [on, off] as const;
    });

    measure();
    const ro = new ResizeObserver(measure);
    els.forEach((el) => el && ro.observe(el));
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && !running) {
        running = true;
        last = performance.now();
        lastY = window.scrollY;
        raf = requestAnimationFrame(frame);
      } else if (!entry?.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      els.forEach((el, i) => {
        el?.removeEventListener("pointerenter", enters[i]![0]);
        el?.removeEventListener("pointerleave", enters[i]![1]);
      });
    };
  }, []);

  return (
    <div ref={wrapRef} className="space-y-1">
      {skillGroups.map((g, i) => (
        <div key={g.label}>
          <p className="mx-auto mb-1 max-w-5xl px-6 font-mono text-xs tracking-widest text-muted-foreground uppercase">
            {g.label}
          </p>
          <Row items={g.items} rowRef={(el) => (rows.current[i] = el)} />
        </div>
      ))}
    </div>
  );
}
