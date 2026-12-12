import { ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/reveal";
import { selectedWork } from "@/data/resume";

export function SelectedWork() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {selectedWork.map((w, i) => (
        <li key={w.name}>
          <Reveal delay={i * 60}>
            <a
              href={w.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block h-full rounded-md border border-border bg-card/40 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-wave-light/70 hover:bg-card/70 sm:p-5"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-mono text-base font-semibold">{w.name}</span>
                <ArrowUpRight className="size-4 text-link transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
              <span className="font-mono text-xs text-muted-foreground">{w.lang}</span>
              <span className="mt-2 block text-sm leading-relaxed text-foreground/85">
                {w.text}
              </span>
            </a>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
