import { Reveal } from "@/components/reveal";
import { Tilt } from "@/components/tilt";
import { education, mentorship, publication, research } from "@/data/resume";

export function ResearchGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {research.map((r, i) => (
        <Reveal key={r.title} delay={i * 80}>
          <Tilt className="h-full rounded-md">
            <article className="h-full rounded-md border border-border bg-card/40 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-wave-light/70">
              <h3 className="font-semibold">{r.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{r.text}</p>
            </article>
          </Tilt>
        </Reveal>
      ))}
      <Reveal delay={research.length * 80} className="sm:col-span-2 lg:col-span-3">
        <p className="rounded-md border border-dashed border-border p-5 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Publication · </span>
          {publication}
        </p>
      </Reveal>
    </div>
  );
}

export function EducationBlock() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Reveal>
        <h3 className="mb-3 font-mono text-xs tracking-widest text-muted-foreground uppercase">
          Education
        </h3>
        <p className="text-lg font-semibold">{education.school}</p>
        <p>{education.degree}</p>
        <p className="text-sm text-muted-foreground">
          {education.period} · {education.location}
        </p>
      </Reveal>
      <Reveal delay={120}>
        <h3 className="mb-3 font-mono text-xs tracking-widest text-muted-foreground uppercase">
          Mentorship · Seminars
        </h3>
        <ul className="space-y-2 text-sm text-foreground/85">
          {mentorship.map((m) => (
            <li
              key={m}
              className="relative pl-4 before:absolute before:left-0 before:text-wave-light before:content-['▪']"
            >
              {m}
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}
