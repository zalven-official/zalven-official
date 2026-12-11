import { ChevronDown } from "lucide-react";

import { faq } from "@/data/resume";

/** Visible FAQ — the same Q&A is emitted as FAQPage JSON-LD and in llms.txt at build time. */
export function Faq() {
  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-background/30 backdrop-blur-sm">
      {faq.map(({ q, a }) => (
        <details key={q} className="group px-5 py-4 sm:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
            <h3 className="text-base sm:text-lg">{q}</h3>
            <ChevronDown
              aria-hidden
              className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            />
          </summary>
          <p className="mt-3 leading-relaxed text-muted-foreground">{a}</p>
        </details>
      ))}
    </div>
  );
}
