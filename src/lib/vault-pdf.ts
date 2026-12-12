import { type VaultData, expiryLabel, loadBlob } from "@/lib/vault";

const TEMPLATE = /* html */ `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{{ name }}: Requirements</title>
<style>
  @page { margin: 20mm 14mm 30mm;
    @top-left { content: "{{ name }}"; font-size: 8pt; color: #2b5a78; }
    @top-right { content: "Page " counter(page) " of " counter(pages); font-size: 8pt; color: #66788a; } }
  .foot { position: fixed; bottom: -28mm; left: 0; }
  .foot img { display: block; }
  .foot p { margin: 0; font-size: 7.5pt; color: #44576a; }
  body { font-family: 'Noto Sans'; font-size: 9pt; color: #16222c; line-height: 1.4; }
  h1 { font-size: 22pt; margin: 0; color: #0b2433; }
  .sub { color: #44576a; margin: 2pt 0 4pt; }
  .rule { height: 2pt; background: #2b5a78; margin: 6pt 0 4pt; }
  h2 { font-size: 9pt; letter-spacing: 1.5pt; text-transform: uppercase; color: #2b5a78;
       border-bottom: 0.6pt solid #b9cddb; padding-bottom: 2pt; margin: 12pt 0 4pt; }
  .row { display: flex; justify-content: space-between; border-bottom: 0.4pt solid #e1e9ef; padding: 3pt 0; }
  .label { font-weight: bold; color: #0b2433; width: 38%; }
  .val { width: 62%; }
  .exp { color: #7a4b00; }
  .note { color: #44576a; font-size: 8pt; }
  .doc { margin: 0 0 10pt; }
  .doc h3 { font-size: 10pt; margin: 0 0 4pt; color: #0b2433; }
  .doc img { margin: 0 0 6pt; }
  .cap { font-size: 7.5pt; color: #66788a; margin: 0 0 6pt; }
  .qrs { display: flex; gap: 14pt; margin: 6pt 0 2pt; }
  .qr { text-align: center; }
  .sign { margin-top: 18pt; }
  .sign p { margin: 0 0 4pt; }
</style></head><body>
  <h1>{{ name }}</h1>
  <div class="sub">{{ title }} · generated {{ date }}</div>
  <div class="rule"></div>

  {% for s in sections %}
  <h2>{{ s.title }}</h2>
  {% for it in s.items %}
  <div class="row">
    <span class="label">{{ it.label }}</span>
    <span class="val">{{ it.value }}{% if it.expiry %} <span class="exp">· expiry: {{ it.expiry }}</span>{% endif %}{% if it.note %}<br><span class="note">{{ it.note }}</span>{% endif %}</span>
  </div>
  {% endfor %}
  {% if s.qrs %}<div class="qrs">{% for q in s.qrs %}<div class="qr"><barcode value="{{ q.value }}" type="qr" width="80" /><div class="cap">{{ q.label }}</div></div>{% endfor %}</div>{% endif %}
  {% endfor %}

  <div class="sign">
    <p>I certify that the information and documents in this file are true and correct.</p>
    <p><b>{{ name }}</b><br>{{ date }}</p>
  </div>
  <div class="foot">
    <img src="signature" style="width: 70mm">
    <p>{{ name }}</p>
  </div>

  {% for im in pages %}
  <div class="doc" style="page-break-before: always">
    <h3>{{ im.title }}</h3>
    <img src="{{ im.key }}" style="width: {{ im.width }}mm">
    <div class="cap">{{ im.caption }}</div>
  </div>
  {% endfor %}
</body></html>`;

const dims = async (blob: Blob) => {
  const bmp = await createImageBitmap(blob);
  const r = bmp.width / bmp.height;
  bmp.close();
  return r;
};

/** Builds a PDF of everything on the vault page, signature included, entirely in the browser. */
export async function downloadVaultPdf(data: VaultData) {
  const images: Record<string, Blob> = {};
  // one scan per page: the engine drops images that straddle a page break
  const pages: { title: string; key: string; width: number; caption: string }[] = [];

  const jobs: Promise<void>[] = [];
  for (const s of data.sections) {
    for (const it of s.items) {
      for (const f of it.files ?? []) {
        const slot = {
          title: it.value ? `${it.label}: ${it.value}` : it.label,
          key: `img-${f.id}`,
          width: 0,
          caption: f.caption,
        };
        pages.push(slot);
        jobs.push(
          loadBlob(f).then(async (blob) => {
            images[slot.key] = blob;
            const ratio = await dims(blob);
            // fit within 170mm wide and ~215mm tall
            slot.width = Math.round(Math.min(170, 215 * ratio));
          }),
        );
      }
    }
  }
  if (data.signature) jobs.push(loadBlob(data.signature).then((b) => void (images.signature = b)));
  await Promise.all(jobs);

  const date = new Date().toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const { PDFEngine } = await import("@lands-horizon-corp/pdf-engine-wasm");
  const pdf = new PDFEngine({ compression: "small" });
  try {
    await pdf.download(
      {
        template: TEMPLATE,
        data: {
          name: data.name,
          title: data.title,
          date,
          sections: data.sections
            .filter((s) => s.items.some((i) => i.value || i.note))
            .map((s) => ({
              title: s.title,
              qrs: s.items.filter((i) => i.qr).map((i) => ({ value: i.qr!, label: i.label })),
              items: s.items
                .filter((i) => i.value || i.note)
                .map((i) => ({
                  label: i.label,
                  value: i.flag ? `(PH) ${i.value ?? ""}` : (i.value ?? ""),
                  expiry: i.expiry ? expiryLabel(i.expiry) : "",
                  note: i.note ?? "",
                })),
            })),
          pages,
        },
        images,
        onImageError: (src: string, reason: unknown) =>
          console.error("pdf image failed", src, reason),
        width: "210mm",
        height: "297mm",
        accessible: true,
      },
      "Zalven-Dayao-Requirements.pdf",
    );
  } finally {
    pdf.close();
  }
}
