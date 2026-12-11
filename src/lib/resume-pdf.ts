import {
  education,
  mentorship,
  profile,
  publication,
  research,
  roles,
  site,
  skillGroups,
} from "@/data/resume";

/** HTML template for the résumé PDF (pdf-engine uses a Jinja-style template language, auto-escaped). */
const TEMPLATE = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{{ name }} — Résumé</title>
<style>
  @page { margin: 13mm 14mm; }
  body { font-family: 'Noto Sans'; font-size: 8.6pt; line-height: 1.42; color: #16222c; }
  h1 { font-size: 24pt; line-height: 1.05; margin: 0; color: #0b2433; }
  .headline { font-size: 11pt; color: #2b5a78; margin: 3pt 0 4pt; font-weight: bold; }
  .contact { font-size: 8pt; color: #44576a; }
  .rule { height: 2pt; background: #2b5a78; margin: 7pt 0 2pt; }
  h2 { font-size: 8.6pt; letter-spacing: 1.6pt; text-transform: uppercase; color: #2b5a78;
       border-bottom: 0.6pt solid #b9cddb; padding-bottom: 2pt; margin: 11pt 0 5pt; }
  p { margin: 0 0 3pt; }
  .skill { margin: 0 0 2pt; }
  .skill b { color: #0b2433; }
  .role { margin-bottom: 7pt; }
  .head { display: flex; justify-content: space-between; align-items: baseline; }
  .title { font-weight: bold; color: #0b2433; font-size: 9.4pt; }
  .period { color: #44576a; font-size: 8pt; }
  .company { color: #2b5a78; margin: 0 0 2pt; }
  ul { margin: 2pt 0 0; padding-left: 11pt; }
  li { margin: 0 0 1.6pt; }
  .small { font-size: 8pt; color: #33475a; }
</style>
</head>
<body>
  <h1>{{ name }}</h1>
  <div class="headline">{{ headline }}</div>
  <div class="contact">{{ email }} · {{ phone }} · {{ location }} · {{ github }}</div>
  <div class="rule"></div>

  <h2>Summary</h2>
  <p>{{ bio }}</p>

  <h2>Skills</h2>
  {% for g in skills %}<p class="skill"><b>{{ g.label }}:</b> {{ g.items }}</p>{% endfor %}

  <h2>Experience</h2>
  {% for r in roles %}
  <div class="role">
    <div class="head"><span class="title">{{ r.title }}</span><span class="period">{{ r.period }}</span></div>
    <p class="company">{{ r.company }}{% if r.location %} · {{ r.location }}{% endif %}</p>
    <ul>{% for b in r.bullets %}<li>{{ b }}</li>{% endfor %}</ul>
  </div>
  {% endfor %}

  <h2>Research</h2>
  <ul>{% for r in research %}<li><b>{{ r.title }}:</b> {{ r.text }}</li>{% endfor %}</ul>

  <h2>Education</h2>
  <div class="head"><span class="title">{{ education.school }}</span><span class="period">{{ education.period }}</span></div>
  <p>{{ education.degree }} · {{ education.location }}</p>

  <h2>Mentorship &amp; Talks</h2>
  <ul>{% for m in mentorship %}<li>{{ m }}</li>{% endfor %}</ul>

  <h2>Publication</h2>
  <p class="small">{{ publication }}</p>
</body>
</html>`;

/** Everything on the page that belongs in a résumé, flattened for the template. */
function resumeData() {
  return {
    name: profile.name,
    headline: site.headline,
    email: profile.email,
    phone: profile.phone,
    location: `${site.location.city}, ${site.location.countryName}`,
    github: profile.github.replace("https://", ""),
    bio: profile.bio,
    skills: skillGroups.map((g) => ({ label: g.label, items: g.items.join(" · ") })),
    roles,
    research,
    education,
    mentorship,
    publication,
  };
}

/** Builds the résumé from the site's own data with pdf-engine (WebAssembly, in the browser) and saves it. */
export async function downloadResume() {
  // loaded on demand: the engine is a few MB and only needed when someone clicks download
  const { PDFEngine } = await import("@lands-horizon-corp/pdf-engine-wasm");
  const pdf = new PDFEngine({ compression: "small" });
  try {
    await pdf.download(
      { template: TEMPLATE, data: resumeData(), width: "210mm", height: "297mm", accessible: true },
      "Zalven-Dayao-Resume.pdf",
    );
  } finally {
    pdf.close();
  }
}
