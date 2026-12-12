import { useMediaQuery } from "@/hooks/use-media-query";
import { Contact } from "@/components/contact";
import { Curse } from "@/components/curse";
import { Faq } from "@/components/faq";
import { Experience } from "@/components/experience";
import { Hero } from "@/components/hero";
import { KnowledgeFocus } from "@/components/knowledge-focus";
import { KnowledgeGraph } from "@/components/knowledge-graph";
import { Nav } from "@/components/nav";
import { ModeToggle } from "@/lib/mode";
import { EducationBlock, ResearchGrid } from "@/components/more-sections";
import { Reveal } from "@/components/reveal";
import { Section } from "@/components/section";
import { SelectedWork } from "@/components/selected-work";
import { SkillsMarquee } from "@/components/skills-marquee";
import { Starfield } from "@/components/starfield";

export function App() {
  // the full graph needs room: phones get the one-node-at-a-time view
  const showGraph = useMediaQuery("(min-width: 640px)");

  return (
    <>
      <Starfield />
      <Nav />
      <ModeToggle />
      <Curse />
      <Hero />

      {/* Soft landing: the hero's black hill fades into the page so there is no hard seam */}
      <div
        aria-hidden
        className="pointer-events-none -mb-56 h-56 bg-gradient-to-b from-black via-black/60 to-transparent"
      />

      <section id="graph" className="relative mx-auto w-full max-w-7xl px-6 py-12 sm:py-20">
        <Reveal>{showGraph ? <KnowledgeGraph /> : <KnowledgeFocus />}</Reveal>
      </section>

      <section id="skills" className="py-10">
        <SkillsMarquee />
      </section>

      <Section id="research" index="01" title="Research">
        <ResearchGrid />
      </Section>

      <Section id="mentorship" index="02" title="Mentorship & education">
        <EducationBlock />
      </Section>

      <Section id="experience" index="03" title="Experience">
        <Experience />
      </Section>

      <Section id="work" index="04" title="Selected work">
        <SelectedWork />
      </Section>

      <Section id="faq" index="05" title="FAQ">
        <Faq />
      </Section>

      <Contact />
    </>
  );
}
