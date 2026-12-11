import { Mail } from "lucide-react";
import { siGithub, siViber, siWhatsapp } from "simple-icons";

import { profile } from "@/data/resume";
import { cn } from "@/lib/utils";

/** LinkedIn's "in" mark (the icon set used here no longer ships it). */
const LINKEDIN_PATH =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

function Brand({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="currentColor" className="size-[1.15rem]">
      <path d={path} />
    </svg>
  );
}

const LINKS = [
  {
    label: "Email",
    href: `mailto:${profile.email}`,
    color: "#8cc4e6",
    icon: <Mail aria-hidden className="size-[1.15rem]" />,
  },
  {
    label: "WhatsApp",
    href: profile.whatsapp,
    color: `#${siWhatsapp.hex}`,
    icon: <Brand path={siWhatsapp.path} />,
  },
  {
    label: "Viber",
    href: profile.viber,
    color: `#${siViber.hex}`,
    icon: <Brand path={siViber.path} />,
  },
  {
    label: "LinkedIn",
    href: profile.linkedin,
    color: "#0a66c2",
    icon: <Brand path={LINKEDIN_PATH} />,
  },
  {
    label: "GitHub",
    href: profile.github,
    color: "#ffffff",
    icon: <Brand path={siGithub.path} />,
  },
].filter((l) => l.href);

/** Round icon buttons for every way to reach me; each lights up in its brand colour on hover. */
export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center justify-center gap-3", className)}>
      {LINKS.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            aria-label={l.label}
            title={l.label}
            target={l.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            style={{ "--c": l.color } as React.CSSProperties}
            className="grid size-11 place-items-center rounded-full border border-border bg-background/30 text-foreground/80 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-(--c) hover:bg-(--c)/15 hover:text-(--c) hover:shadow-[0_0_22px_-4px_var(--c)]"
          >
            {l.icon}
          </a>
        </li>
      ))}
    </ul>
  );
}
