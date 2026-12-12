import { ArrowLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { describeNode, graphLinks, graphNodes, type GraphNodeData } from "@/data/resume";
import { skillIcon } from "@/lib/skill-icons";

/** how many connections fit around the centre before paging */
const PAGE = 8;
const ORDER = { me: 0, role: 1, project: 2, skill: 3 } as const;
const byId = new Map(graphNodes.map((n) => [n.id, n]));

const connections = (id: string) =>
  graphLinks
    .flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))
    .map((other) => byId.get(other)!)
    .toSorted((a, b) => ORDER[a.type] - ORDER[b.type]);

/** Position on an ellipse around the centre, in percent, starting at the top. */
function spot(i: number, count: number) {
  const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
  return { x: 50 + Math.cos(angle) * 37, y: 50 + Math.sin(angle) * 40 };
}

function Mark({ node }: { node: GraphNodeData }) {
  const icon = node.type === "skill" ? skillIcon(node.label) : null;
  if (icon)
    return (
      <svg aria-hidden viewBox="0 0 24 24" className="size-5">
        <path d={icon.path} fill={icon.color} />
      </svg>
    );
  const shape = {
    me: "size-4 rounded-full border-[3px] border-white",
    role: "size-4 border-2 border-link",
    project: "size-3.5 bg-foreground",
    skill: "size-2.5 rounded-full bg-foreground",
  }[node.type];
  return <span aria-hidden className={shape} />;
}

/** Phone view of the knowledge graph: one node and its direct connections, tap to travel. */
export function KnowledgeFocus() {
  const [trail, setTrail] = useState(["me"]);
  const [page, setPage] = useState(0);
  const id = trail.at(-1)!;
  const node = byId.get(id)!;
  const all = connections(id);
  const pages = Math.ceil(all.length / PAGE);
  const shown = all.slice(page * PAGE, page * PAGE + PAGE);
  const info = describeNode(id);

  function go(next: string) {
    // stepping onto an earlier node goes back to it instead of growing the trail
    setTrail((t) => (t.includes(next) ? t.slice(0, t.indexOf(next) + 1) : [...t, next]));
    setPage(0);
  }

  return (
    <div className="space-y-3">
      <div className="flex h-8 items-center justify-between gap-2">
        {trail.length > 1 ? (
          <button
            type="button"
            onClick={() => go(trail.at(-2)!)}
            className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs"
          >
            <ArrowLeft aria-hidden className="size-3.5" /> {byId.get(trail.at(-2)!)!.label}
          </button>
        ) : (
          <p className="text-xs text-muted-foreground">Tap anything to explore</p>
        )}
        {pages > 1 && (
          <button
            type="button"
            onClick={() => setPage((p) => (p + 1) % pages)}
            className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs"
          >
            More {page + 1}/{pages} <ChevronRight aria-hidden className="size-3.5" />
          </button>
        )}
      </div>

      <div className="relative h-[26rem]">
        <svg aria-hidden className="absolute inset-0 size-full">
          {shown.map((n, i) => {
            const { x, y } = spot(i, shown.length);
            return (
              <line
                key={n.id}
                x1="50%"
                y1="50%"
                x2={`${x}%`}
                y2={`${y}%`}
                className="stroke-white/15"
              />
            );
          })}
        </svg>

        <div
          key={id}
          className="absolute top-1/2 left-1/2 flex size-24 -translate-1/2 flex-col items-center justify-center gap-1.5 rounded-full border-2 border-wave-light bg-card p-2 text-center shadow-[0_0_40px_rgba(140,196,230,0.25)]"
        >
          <Mark node={node} />
          <span className="text-xs leading-tight font-semibold">{node.label}</span>
        </div>

        {shown.map((n, i) => {
          const { x, y } = spot(i, shown.length);
          return (
            <button
              key={`${id}-${n.id}`}
              type="button"
              onClick={() => go(n.id)}
              style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 35}ms` }}
              className="absolute flex w-20 -translate-x-1/2 -translate-y-5 animate-rise flex-col items-center gap-1"
            >
              <span className="grid size-10 place-items-center rounded-full border border-border bg-background">
                <Mark node={n} />
              </span>
              <span className="line-clamp-2 text-[11px] leading-tight text-foreground/90">
                {n.label}
              </span>
            </button>
          );
        })}
      </div>

      {info && (
        <div aria-live="polite" className="rounded-2xl border border-border bg-card/70 p-4">
          <h3 className="font-semibold">{info.title}</h3>
          {info.subtitle && <p className="text-xs text-muted-foreground">{info.subtitle}</p>}
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-foreground/85">
            {info.bullets.slice(0, 3).map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
