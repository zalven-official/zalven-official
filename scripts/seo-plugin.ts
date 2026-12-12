import type { HtmlTagDescriptor, Plugin } from "vite";

import {
  education,
  faq,
  mentorship,
  profile,
  projects,
  publication,
  research,
  roles,
  selectedWork,
  site,
  skillGroups,
  stats,
} from "../src/data/resume";

const URL_ = (process.env.SITE_URL ?? site.url).replace(/\/?$/, "/");
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const sameAs = [profile.github, profile.linkedin].filter(Boolean);
const skills = skillGroups.flatMap((g) => g.items);
/** Every deploy is an update, so the build date is the last modification date. */
const UPDATED = new Date().toISOString().slice(0, 10);
const highlights = stats.map(
  (s) => `${s.prefix ?? ""}${s.value}${s.suffix ?? ""} ${s.label.toLowerCase()} (${s.note})`,
);

function jsonLd() {
  const person = {
    "@type": "Person",
    "@id": `${URL_}#person`,
    name: profile.name,
    url: URL_,
    jobTitle: site.headline,
    description: site.description,
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressCountry: site.location.country,
    },
    sameAs,
    knowsAbout: skills,
    alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
    worksFor: { "@type": "Organization", name: "Tata Consultancy Services" },
    hasOccupation: {
      "@type": "Occupation",
      name: site.headline,
      occupationLocation: { "@type": "Country", name: site.location.countryName },
      skills: skills.join(", "),
    },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${URL_}#website`,
        url: URL_,
        name: `${profile.name} — Portfolio`,
        inLanguage: "en",
        publisher: { "@id": `${URL_}#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${URL_}#profile`,
        url: URL_,
        name: site.title,
        description: site.description,
        dateModified: UPDATED,
        mainEntity: { "@id": `${URL_}#person` },
        isPartOf: { "@id": `${URL_}#website` },
        primaryImageOfPage: { "@type": "ImageObject", url: `${URL_}og-image.png` },
      },
      person,
      {
        "@type": "Organization",
        "@id": `${URL_}#lands-horizon`,
        name: "Lands Horizon",
        url: "https://github.com/Lands-Horizon-Corp",
        founder: { "@id": `${URL_}#person` },
      },
      ...selectedWork.map((w) => ({
        "@type": "SoftwareSourceCode",
        name: w.name,
        description: w.text,
        codeRepository: w.url,
        programmingLanguage: w.lang,
        // only claim authorship for personal repositories and pdf-engine; the rest belong to the company
        ...(w.name === "pdf-engine" || w.url.startsWith(`${profile.github}/`)
          ? { author: { "@id": `${URL_}#person` } }
          : { publisher: { "@id": `${URL_}#lands-horizon` } }),
        ...(w.name === "pdf-engine" ? { license: "https://opensource.org/licenses/MIT" } : {}),
      })),
      {
        "@type": "FAQPage",
        "@id": `${URL_}#faq`,
        mainEntity: faq.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };
}

/** Semantic, crawlable copy of the page (React replaces it on load). */
function fallbackHtml() {
  return `<div style="position:absolute;left:-9999px;top:0;width:1px;height:1px;overflow:hidden">
<main>
<h1>${esc(profile.name)} — ${esc(site.headline)}</h1>
<p>${esc(site.description)}</p>
<h2>Experience</h2>
${roles.map((r) => `<h3>${esc(r.title)}, ${esc(r.company)} (${esc(r.period)})</h3><ul>${r.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`).join("\n")}
<h2>Skills</h2>
${skillGroups.map((g) => `<p><strong>${esc(g.label)}:</strong> ${esc(g.items.join(", "))}</p>`).join("\n")}
<h2>Highlights</h2><ul>${highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
<h2>Open source</h2><ul>${selectedWork.map((w) => `<li><a href="${esc(w.url)}">${esc(w.name)}</a> (${esc(w.lang)}): ${esc(w.text)}</li>`).join("")}</ul>
<h2>Education</h2><p>${esc(education.degree)}, ${esc(education.school)} (${esc(education.period)})</p>
<h2>Mentorship and talks</h2><ul>${mentorship.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
<h2>Publication</h2><p>${esc(publication)}</p>
<h2>Research</h2><ul>${research.map((r) => `<li>${esc(r.title)} — ${esc(r.text)}</li>`).join("")}</ul>
<h2>Frequently asked questions</h2>
${faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n")}
<h2>Contact</h2>
<p><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a> · <a href="${esc(profile.github)}">GitHub</a> · <a href="${esc(profile.linkedin)}">LinkedIn</a></p>
</main>
</div>`;
}

function llmsTxt() {
  return `# ${profile.name}

> ${site.description}

Personal portfolio of ${profile.name}. All content below is first-party and factual; the full version is in llms-full.txt.

## Pages
- [Portfolio](${URL_}): experience, skills, research, mentorship, FAQ
- [Full text for LLMs](${URL_}llms-full.txt): complete résumé in Markdown

## Experience
${roles.map((r) => `- ${r.title}, ${r.company} (${r.period}): ${r.summary}`).join("\n")}

## Highlights
${highlights.map((h) => `- ${h}`).join("\n")}

## Skills
${skillGroups.map((g) => `- ${g.label}: ${g.items.join(", ")}`).join("\n")}

## Open source
${selectedWork.map((w) => `- [${w.name}](${w.url}): ${w.text}`).join("\n")}

## Education and publication
- ${education.degree}, ${education.school} (${education.period})
- ${publication}

## Links
- [GitHub](${profile.github})
${profile.linkedin ? `- [LinkedIn](${profile.linkedin})\n` : ""}- Email: ${profile.email}

## FAQ
${faq.map((f) => `- **${f.q}** ${f.a}`).join("\n")}
`;
}

function llmsFull() {
  return `# ${profile.name} — ${site.headline}

${site.description}

Last updated: ${UPDATED}
Location: ${site.location.city}, ${site.location.countryName}
Contact: ${profile.email} · ${profile.github}

## Summary
${profile.bio}

## Experience
${roles
  .map(
    (r) =>
      `### ${r.title} — ${r.company} (${r.period})\n${r.location ? `${r.location}\n` : ""}${r.bullets.map((b) => `- ${b}`).join("\n")}`,
  )
  .join("\n\n")}

## Skills
${skillGroups.map((g) => `- **${g.label}:** ${g.items.join(", ")}`).join("\n")}

## Highlights
${highlights.map((h) => `- ${h}`).join("\n")}

## Open source
${selectedWork.map((w) => `- [${w.name}](${w.url}) (${w.lang}): ${w.text}`).join("\n")}

## Other projects
${projects.map((x) => `- **${x.label}:** ${x.text}`).join("\n")}

## Research
${research.map((r) => `- **${r.title}:** ${r.text}`).join("\n")}

## Education
- ${education.degree}, ${education.school} (${education.period})

## Mentorship & talks
${mentorship.map((m) => `- ${m}`).join("\n")}

## Publication
${publication}

## FAQ
${faq.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
}

export function seo(): Plugin {
  return {
    name: "portfolio-seo",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: "meta", attrs });
        const image = `${URL_}og-image.png`;
        const tags: HtmlTagDescriptor[] = [
          meta({ name: "referrer", content: "strict-origin-when-cross-origin" }),
          meta({ name: "description", content: site.description }),
          meta({ name: "author", content: profile.name }),
          meta({
            name: "robots",
            content: "index, follow, max-image-preview:large, max-snippet:-1",
          }),
          meta({ name: "theme-color", content: "#050b1a" }),
          { tag: "link", attrs: { rel: "canonical", href: URL_ } },
          {
            tag: "link",
            attrs: {
              rel: "alternate",
              type: "text/plain",
              href: `${URL_}llms.txt`,
              title: "LLM-readable summary",
            },
          },
          ...sameAs.map((href) => ({ tag: "link", attrs: { rel: "me", href } })),
          { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
          { tag: "link", attrs: { rel: "manifest", href: "/site.webmanifest" } },
          meta({ property: "og:type", content: "profile" }),
          meta({ property: "og:site_name", content: `${profile.name} — Portfolio` }),
          meta({ property: "og:title", content: site.title }),
          meta({ property: "og:description", content: site.description }),
          meta({ property: "og:url", content: URL_ }),
          meta({ property: "og:image", content: image }),
          meta({ property: "og:image:width", content: "1200" }),
          meta({ property: "og:image:height", content: "630" }),
          meta({ property: "og:image:alt", content: `${profile.name}, ${site.headline}` }),
          meta({ property: "profile:first_name", content: "Zalven" }),
          meta({ property: "profile:last_name", content: "Dayao" }),
          meta({ name: "twitter:card", content: "summary_large_image" }),
          meta({ name: "twitter:title", content: site.title }),
          meta({ name: "twitter:description", content: site.description }),
          meta({ name: "twitter:image", content: image }),
          {
            tag: "script",
            attrs: { type: "application/ld+json" },
            children: JSON.stringify(jsonLd()),
            injectTo: "head",
          },
        ];
        return {
          html: html
            .replace(/<title>.*?<\/title>/, `<title>${esc(site.title)}</title>`)
            .replace('<div id="root"></div>', `<div id="root">${fallbackHtml()}</div>`),
          tags: tags.map((t) => ({ injectTo: "head", ...t })),
        };
      },
    },
    generateBundle() {
      const emit = (fileName: string, source: string) =>
        this.emitFile({ type: "asset", fileName, source });
      emit("llms.txt", llmsTxt());
      emit("llms-full.txt", llmsFull());
      emit("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${URL_}sitemap.xml\n`);
      emit(
        "sitemap.xml",
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${URL_}</loc><lastmod>${UPDATED}</lastmod></url></urlset>\n`,
      );
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const f = req.url?.split("?")[0];
        const body = f === "/llms.txt" ? llmsTxt() : f === "/llms-full.txt" ? llmsFull() : null;
        if (!body) return next();
        res.setHeader("content-type", "text/plain; charset=utf-8");
        res.end(body);
      });
    },
  };
}
