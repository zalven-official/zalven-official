/**
 * Encrypts the scans in private/build/ (gitignored) into public/vault/*.bin.
 * Each file gets its own random AES-256-GCM key; the keys are written into private/vault.json,
 * which is only ever published encrypted (see vault-plugin.ts). Run: bun scripts/encrypt-files.ts
 */
import { createCipheriv, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

// item label (in vault.json) -> [file in private/build, caption]
const MAP: Record<string, [string, string][]> = {
  "National ID": [
    ["national-id.jpg", "Front"],
    ["national-id-back.jpg", "Back"],
  ],
  "School ID": [
    ["school-id-front.jpg", "Front"],
    ["school-id-back.jpg", "Back"],
    ["IMG20230303134900.jpg", "Photo"],
  ],
  "Postal ID": [["IMG20230303134851.jpg", "Photo"]],
  "NBI Clearance (2026)": [["nbi-2026.jpg", "2026"]],
  "NBI Clearance (2023)": [["IMG20230303135238.jpg", "2023"]],
  "Police Clearance (2026)": [["police-2026.jpg", "2026"]],
  "Medical (2023)": [
    ["2023-hi-precision-p1.jpg", "Hi-Precision (page 1 of 4)"],
    ["2023-hi-precision-p2.jpg", "Hi-Precision (page 2 of 4)"],
    ["2023-hi-precision-p3.jpg", "Hi-Precision (page 3 of 4)"],
    ["2023-hi-precision-p4.jpg", "Hi-Precision (page 4 of 4)"],
  ],
  "Barangay Clearance": [["IMG20230303142550.jpg", "Clearance"]],
  "Proof of residence": [["334867056_950274749306155_7482506002685334370_n.jpg", "Utility bill"]],
  "2x2": [["334635942_1150898282275963_418524415222926370_n.jpg", "2x2"]],
  "1x1": [["334635942_1150898282275963_418524415222926370_n_Cropped.jpg", "1x1"]],
  "Birth certificate": [["IMG20230303140412.jpg", "Birth certificate"]],
  SSS: [["304881648_524756162745514_1252456706855978537_n.jpg", "Member details"]],
  PhilHealth: [["IMG20230303141547.jpg", "ID"]],
  "Pag-IBIG": [
    ["pag-ibig-mdf-1.jpg", "MDF 1"],
    ["pag-ibig-mdf-2.jpg", "MDF 2"],
    ["Screenshot_2023-03-03_at_2.22.10_PM.jpg", "Verification"],
    ["image.jpg", "Validation"],
  ],
  "TIN / 1902": [["IMG20230303141630.jpg", "TIN ID"]],
  Passport: [["passport.jpg", "Passport"]],
  "Blood type": [["blood-type.jpg", "Blood type"]],
  "Payment voucher (Lands Horizon, Aug 2024)": [["payslip-lands-p1.jpg", "Payment voucher"]],
  "COE (own business, tech lead)": [["lands-coe-p1.jpg", "COE"]],
  Diplomas: [
    ["c5550442-6705-42d0-a15a-b3720b8f5736.jpg", "JHS"],
    ["ama.jpg", "AMA certificate"],
    ["shs-diploma.jpg", "SHS"],
    ["grades-shs.jpg", "SHS grades"],
  ],
  "Driver's License (non-pro)": [
    ["drivers-license-non-pro-zalven.jpg", "License"],
    ["lto-official-receipt.jpg", "OR"],
    ["0385-000000424209-p1.jpg", "OR (official copy)"],
    ["student-license.jpg", "Student license"],
  ],
  "PPSR (Personal Property Security Registry)": [["ppsr-zalven.jpg", "PPSR"]],
  Certificate: [["Zalven-Dayao_Cert-p1.jpg", "Certificate"]],
};

const vault = JSON.parse(readFileSync("private/vault.json", "utf8"));
rmSync("public/vault", { recursive: true, force: true });
mkdirSync("public/vault", { recursive: true });

const items = vault.sections.flatMap(
  (s: { items: { label: string; files?: unknown }[] }) => s.items,
);
for (const it of items) delete it.files;
const used = new Set<string>();
for (const [label, files] of Object.entries(MAP)) {
  let item = items.find((i: { label: string }) => i.label === label);
  if (!item) {
    item = { label, files: [] };
    vault.sections.find((s: { title: string }) => s.title === "Other documents").items.push(item);
  }
  item.files = files.map(([name, caption]) => {
    used.add(name);
    const id = randomBytes(9).toString("hex");
    const key = randomBytes(32);
    const iv = randomBytes(12);
    const c = createCipheriv("aes-256-gcm", key, iv);
    const ct = Buffer.concat([
      c.update(readFileSync(`private/build/${name}`)),
      c.final(),
      c.getAuthTag(),
    ]);
    writeFileSync(`public/vault/${id}.bin`, Buffer.concat([iv, ct]));
    return {
      id,
      key: key.toString("base64"),
      caption,
      mime: name.endsWith(".pdf") ? "application/pdf" : "image/jpeg",
    };
  });
}
// the signature is encrypted like any scan; it is only used to sign the downloadable PDF
{
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const id = randomBytes(9).toString("hex");
  const c = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([
    c.update(readFileSync("src/assets/signature_1.png")),
    c.final(),
    c.getAuthTag(),
  ]);
  writeFileSync(`public/vault/${id}.bin`, Buffer.concat([iv, ct]));
  vault.signature = { id, key: key.toString("base64"), caption: "Signature", mime: "image/png" };
}
writeFileSync("private/vault.json", JSON.stringify(vault, null, 2));
console.log(`encrypted ${used.size} files`);
