import { Reveal } from "@/components/reveal";
import { Tilt } from "@/components/tilt";
import { roleOverlapNote, roles } from "@/data/resume";

export function Experience() {
  return (
    <>
      <p className="mb-6 text-sm text-muted-foreground">{roleOverlapNote}</p>
      <ol className="relative ml-1.5 border-l border-border sm:ml-2">
        {roles.map((role, i) => (
          <li key={role.id} className="relative pb-8 pl-5 last:pb-0 sm:pb-10 sm:pl-8">
            <span
              aria-hidden
              className={`absolute top-1.5 -left-[7px] size-3 border-2 border-wave-light bg-background ${role.current ? "animate-pulse-ring" : ""}`}
            />
            <Reveal delay={i * 80}>
              <Tilt className="rounded-md">
                <article className="group rounded-md border border-border bg-card/40 p-4 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-wave-light/70 hover:bg-card/70 max-[360px]:p-3 sm:p-5">
                  <header className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="text-lg font-semibold">{role.title}</h3>
                    <p className="font-mono text-xs text-muted-foreground">
                      {role.type ? `${role.type} · ` : ""}
                      {role.period}
                    </p>
                  </header>
                  <p className="text-sm text-link">{role.company}</p>
                  {role.location && (
                    <p className="text-xs text-muted-foreground">{role.location}</p>
                  )}
                  <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-foreground/85">
                    {role.bullets.map((b) => (
                      <li
                        key={b}
                        className="relative pl-4 before:absolute before:left-0 before:text-link before:content-['▪']"
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                </article>
              </Tilt>
            </Reveal>
          </li>
        ))}
      </ol>
    </>
  );
}
