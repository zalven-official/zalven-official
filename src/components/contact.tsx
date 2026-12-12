import { Lock, Mail } from "lucide-react";

import { Constellation } from "@/components/constellation";
import { Reveal } from "@/components/reveal";
import { ResumeButton } from "@/components/resume-button";
import { SocialLinks } from "@/components/social-links";
import { Stats } from "@/components/stats";
import { Waves } from "@/components/waves";
import { profile } from "@/data/resume";

const linkClass =
  "text-center border-border hover:border-wave-light hover:bg-wave/50 rounded-md border px-5 py-2.5 text-sm font-medium transition-colors";

/** Page footer: waves hang from the top edge, bio + stats + contact sit below. */
export function Contact() {
  return (
    <footer
      id="contact"
      className="relative isolate overflow-hidden bg-gradient-to-b from-transparent via-sky-deep/50 to-sky-top/70 px-6 pt-[22svh] pb-10 text-center sm:pt-[20svh] sm:pb-12"
    >
      <Waves flip className="absolute inset-x-0 top-0 -z-10 h-[18svh] min-h-28" />
      <Constellation className="absolute inset-0 -z-10 size-full" />

      <Reveal>
        <p className="mx-auto max-w-2xl text-lg leading-relaxed text-balance sm:text-xl">
          {profile.bio}
        </p>
      </Reveal>
      <Stats />

      <Reveal className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={`mailto:${profile.email}`}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-center text-sm font-medium break-all text-primary-foreground transition-colors hover:bg-wave-light"
        >
          <Mail aria-hidden className="size-4 shrink-0" />
          {profile.email}
        </a>
        <ResumeButton className={`${linkClass} inline-flex items-center justify-center gap-2`}>
          Download résumé
        </ResumeButton>
      </Reveal>

      <Reveal delay={150} className="mt-6">
        <SocialLinks />
      </Reveal>

      <p data-curse className="mt-8 font-display text-2xl text-white/90">
        Zalven
      </p>

      <a
        href="#/vault"
        aria-label="Private documents (password required)"
        title="Private"
        className="mx-auto mt-3 flex w-fit rounded-full p-2 text-muted-foreground transition-colors hover:bg-wave/40 hover:text-foreground"
      >
        <Lock aria-hidden className="size-4" />
      </a>
    </footer>
  );
}
