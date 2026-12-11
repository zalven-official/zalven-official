import {
  Briefcase,
  CircleHelp,
  FlaskConical,
  GraduationCap,
  Mail,
  Network,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const LINKS = [
  ["graph", "Graph", Network],
  ["skills", "Skills", Sparkles],
  ["research", "Research", FlaskConical],
  ["mentorship", "Mentorship", GraduationCap],
  ["experience", "Experience", Briefcase],
  ["faq", "FAQ", CircleHelp],
  ["contact", "Contact", Mail],
] as const;

/** Scroll-progress bar plus a glass nav that slides in after the hero and highlights the current section. */
export function Nav() {
  const bar = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.current?.style.setProperty("--p", String(max > 0 ? window.scrollY / max : 0));
        setShown(window.scrollY > 160);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    LINKS.forEach(([id]) => {
      const node = document.getElementById(id);
      if (node) io.observe(node);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <>
      <div
        ref={bar}
        aria-hidden
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-[var(--p,0)] bg-gradient-to-r from-wave-light to-white"
      />
      <nav
        aria-label="Sections"
        className={`fixed top-3 left-1/2 z-40 max-w-[calc(100vw-1rem)] -translate-x-1/2 [scrollbar-width:none] overflow-x-auto rounded-full border border-border bg-background/60 px-2 py-1 shadow-lg shadow-black/30 backdrop-blur-md transition-all duration-500 [&::-webkit-scrollbar]:hidden ${
          shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-6 opacity-0"
        }`}
      >
        <ul className="flex items-center justify-between gap-0 text-[0.7rem] sm:gap-0.5 sm:text-sm">
          {LINKS.map(([id, label, Icon]) => (
            <li key={id} className={id === "graph" ? "max-sm:hidden" : undefined}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                aria-label={label}
                title={label}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-2 whitespace-nowrap transition-colors sm:px-3.5 sm:py-1 ${
                  active === id
                    ? "bg-wave text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                {/* phones: icon-only, except the active section which shows its name */}
                <span className={active === id ? undefined : "max-sm:hidden"}>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
