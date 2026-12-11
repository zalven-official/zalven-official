import type { ReactNode } from "react";

import { Reveal } from "@/components/reveal";

export function Section({
  id,
  index,
  title,
  wide,
  children,
}: {
  id: string;
  index: string;
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`relative mx-auto w-full px-6 py-12 sm:py-24 ${wide ? "max-w-7xl" : "max-w-5xl"}`}
    >
      <Reveal className="mb-8 flex items-baseline gap-3 sm:mb-10 sm:gap-4">
        <span className="font-mono text-sm tracking-widest text-primary-foreground/60">
          {index}
        </span>
        <h2 className="font-display text-3xl sm:text-5xl">{title}</h2>
        <span className="mt-2 h-px flex-1 bg-gradient-to-r from-wave-light/60 to-transparent" />
      </Reveal>
      {children}
    </section>
  );
}
