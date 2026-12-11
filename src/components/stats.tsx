import { CountUp } from "@/components/count-up";
import { Reveal } from "@/components/reveal";
import { Tilt } from "@/components/tilt";
import { stats } from "@/data/resume";

export function Stats() {
  return (
    <dl className="mx-auto mt-10 grid w-full max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
      {stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 120}>
          <Tilt className="rounded-md" max={10}>
            <div className="rounded-md border border-border bg-card/40 p-4 text-center backdrop-blur-sm transition-colors hover:border-wave-light/60">
              <dt className="font-display text-4xl sm:text-5xl">
                <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
              </dt>
              <dd className="mt-1 text-xs font-medium tracking-wide text-foreground/90 uppercase">
                {s.label}
              </dd>
              <dd className="mt-0.5 text-xs text-muted-foreground">{s.note}</dd>
            </div>
          </Tilt>
        </Reveal>
      ))}
    </dl>
  );
}
