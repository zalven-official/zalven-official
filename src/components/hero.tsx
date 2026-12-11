import { ArrowRight } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";

import { Constellation } from "@/components/constellation";
import { ResumeButton } from "@/components/resume-button";
import { SocialLinks } from "@/components/social-links";
import { Waves } from "@/components/waves";
import { reducedMotion, useMode } from "@/lib/mode";

const Hero3D = lazy(() => import("@/components/hero-3d"));

const ROLES = [
  "Backend engineer",
  "Go · Rust · distributed systems",
  "Founder of Lands Horizon",
  "AI & ML tinkerer",
];

/** Cycles through short descriptors with a rise-and-fade swap. */
function RoleRotator() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reducedMotion()) return;
    const id = setInterval(() => setI((n) => (n + 1) % ROLES.length), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <p
      aria-live="off"
      className="flex h-8 items-center justify-center font-mono text-sm tracking-wide text-wave-light brightness-150 sm:text-base"
    >
      <span aria-hidden className="mr-2 text-foreground/50">
        {">"}
      </span>
      <span key={i} className="animate-rise">
        {ROLES[i]}
      </span>
      <span aria-hidden className="animate-caret ml-1 inline-block h-5 w-[2px] bg-wave-light" />
    </p>
  );
}

const ctaClass =
  "inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-lg shadow-wave/40 transition-all hover:-translate-y-0.5 hover:bg-wave-light";

export function Hero() {
  const researcher = useMode().mode === "researcher";
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[92svh] flex-col items-center justify-center overflow-hidden px-6 pt-10 pb-[24svh] text-center"
    >
      {!researcher && (
        <>
          <Constellation className="absolute inset-0 -z-10 size-full" />
          <Suspense fallback={null}>
            <Hero3D className="pointer-events-none absolute inset-0 -z-10" />
          </Suspense>
        </>
      )}
      <Waves className="absolute inset-x-0 bottom-0 -z-10 h-[20svh] min-h-32" />

      <p className="animate-rise text-xs tracking-[0.4em] text-muted-foreground uppercase [animation-delay:100ms] sm:text-sm">
        Hello, I&apos;m
      </p>

      <h1
        aria-label="Zalven"
        className="my-2 flex font-display text-[clamp(4.25rem,15vw,10.5rem)] leading-[0.95] drop-shadow-[0_0_32px_rgba(140,196,230,0.4)]"
      >
        {"ZALVEN".split("").map((ch, i) => (
          <span
            key={i}
            aria-hidden
            className="inline-block animate-letter text-white"
            style={{ animationDelay: `${300 + i * 110}ms` }}
          >
            {ch}
          </span>
        ))}
      </h1>

      <div className="animate-rise [animation-delay:1.1s]">
        <RoleRotator />
      </div>

      <p className="mt-3 max-w-md animate-rise text-sm text-balance text-muted-foreground [animation-delay:1.3s] sm:text-base">
        Building high-concurrency backends, fintech platforms and AI tooling. Welcome, how can I
        help you?
      </p>

      <div className="mt-7 flex animate-rise flex-wrap items-center justify-center gap-3 [animation-delay:1.5s]">
        <a href="#graph" className={`${ctaClass} max-sm:hidden`}>
          Explore my work
          <ArrowRight aria-hidden className="size-4" />
        </a>
        {/* phones don't get the knowledge graph, so this goes to the next section */}
        <a href="#skills" className={`${ctaClass} sm:hidden`}>
          Explore my work
          <ArrowRight aria-hidden className="size-4" />
        </a>
        <ResumeButton className="inline-flex items-center gap-2 rounded-full border border-border bg-background/30 px-6 py-2.5 text-sm font-medium backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-wave-light hover:bg-wave/50">
          Résumé
        </ResumeButton>
      </div>

      <SocialLinks className="mt-6 animate-rise [animation-delay:1.7s]" />

      <a
        href="#graph"
        aria-label="Scroll down"
        className="absolute bottom-[15svh] left-1/2 hidden -translate-x-1/2 animate-rise flex-col items-center gap-1 text-[0.65rem] tracking-[0.3em] text-muted-foreground uppercase [animation-delay:2s] sm:flex"
      >
        Scroll
        <span aria-hidden className="relative h-8 w-px overflow-hidden bg-border">
          <span className="animate-scroll-cue absolute inset-x-0 top-0 h-3 bg-wave-light" />
        </span>
      </a>
    </section>
  );
}
