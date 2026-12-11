import type { HtmlTagDescriptor, Plugin } from "vite";

import {
  education,
  faq,
  mentorship,
  profile,
  publication,
  research,
  roles,
  site,
  skillGroups,
} from "../src/data/resume";

const URL_ = (process.env.SITE_URL ?? site.url).replace(/\/?$/, "/");
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const sameAs = [profile.github, profile.linkedin].filter(Boolean);
const skills = skillGroups.flatMap((g) => g.items);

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
    founder: { "@id": `${URL_}#lands-horizon` },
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
      {
        "@type": "SoftwareSourceCode",
        name: "pdf-engine",
        codeRepository: "https://github.com/Lands-Horizon-Corp/pdf-engine",
        programmingLanguage: "Rust",
        license: "https://opensource.org/licenses/MIT",
        author: { "@id": `${URL_}#person` },
      },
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
<h2>Research</h2><ul>${research.map((r) => `<li>${esc(r.title)} — ${esc(r.text)}</li>`).join("")}</ul>
<h2>Frequently asked questions</h2>
${faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n")}
<h2>Contact</h2>
<p><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a> · <a href="${esc(profile.github)}">GitHub</a></p>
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

Location: ${site.location.city}, ${site.location.countryName}
Contact: ${profile.email} · ${profile.github}

## Summary
${profile.bio}

## Experience
${roles
  .map(
    (r) =>
      `### ${r.title} — ${r.company} (${r.period})\n${r.location}\n${r.bullets.map((b) => `- ${b}`).join("\n")}`,
  )
  .join("\n\n")}

## Skills
${skillGroups.map((g) => `- **${g.label}:** ${g.items.join(", ")}`).join("\n")}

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
      handler(html, ctx) {
        const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: "meta", attrs });
        const image = `${URL_}og-image.png`;
        const tags: HtmlTagDescriptor[] = [
          // security: no inline/remote script, no plugins, no foreign embeds. (`wasm-unsafe-eval`
          // is needed by the PDF engine; styles stay inline because Tailwind/React set style attributes.)
          // Only in production: the dev server needs inline scripts for hot reload.
          ...(ctx.server
            ? []
            : [
                {
                  tag: "meta",
                  attrs: {
                    "http-equiv": "Content-Security-Policy",
                    content: [
                      "default-src 'self'",
                      "script-src 'self' 'wasm-unsafe-eval'",
                      "style-src 'self' 'unsafe-inline'",
                      "img-src 'self' data: blob:",
                      "font-src 'self' data:",
                      "connect-src 'self' blob: data:",
                      "worker-src 'self' blob:",
                      "object-src 'none'",
                      "base-uri 'self'",
                      "form-action 'self'",
                    ].join("; "),
                  },
                } satisfies HtmlTagDescriptor,
              ]),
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
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${URL_}</loc><changefreq>monthly</changefreq><priority>1.0</priority></url></urlset>\n`,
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
