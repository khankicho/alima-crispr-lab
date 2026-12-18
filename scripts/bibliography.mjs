// Writes public/references.bib and public/references.ris from verified records in data/references.json.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const file = path.join(root, "data", "references.json");
if (!fs.existsSync(file)) process.exit(0);
const refs = JSON.parse(fs.readFileSync(file, "utf8"))
  .filter((r) => r.verified === true)
  .sort((a, b) => b.year - a.year || a.id.localeCompare(b.id));

const esc = (s) => String(s).replace(/([{}])/g, "\\$1");
const authorsOf = (r) =>
  (r.authors_detail?.length ? r.authors_detail.map((a) => (a.given ? `${a.family}, ${a.given}` : a.family)) : r.authors);

const bib =
  refs
    .map((r) => {
      const fields = [
        ["author", authorsOf(r).join(" and ")],
        ["title", r.title],
        ["journal", r.journal],
        ["year", r.year],
        ["volume", r.volume],
        ["number", r.issue],
        ["pages", r.pages?.replace(/-/g, "--")],
        ["doi", r.doi],
        ["url", `https://doi.org/${r.doi}`],
      ].filter(([, v]) => v !== undefined && v !== null && v !== "");
      return `@article{${r.id},\n${fields.map(([k, v]) => `  ${k} = {${esc(v)}}`).join(",\n")}\n}`;
    })
    .join("\n\n") + "\n";

const ris =
  refs
    .map((r) => {
      const lines = ["TY  - JOUR", ...authorsOf(r).map((a) => `AU  - ${a}`), `TI  - ${r.title}`];
      if (r.journal) lines.push(`JO  - ${r.journal}`);
      lines.push(`PY  - ${r.year}`);
      if (r.volume) lines.push(`VL  - ${r.volume}`);
      if (r.issue) lines.push(`IS  - ${r.issue}`);
      if (r.pages) {
        const [sp, ep] = String(r.pages).split(/[-–]/);
        lines.push(`SP  - ${sp}`);
        if (ep) lines.push(`EP  - ${ep}`);
      }
      lines.push(`DO  - ${r.doi}`, `UR  - https://doi.org/${r.doi}`, `ID  - ${r.id}`, "ER  - ");
      return lines.join("\n");
    })
    .join("\n\n") + "\n";

fs.mkdirSync(path.join(root, "public"), { recursive: true });
fs.writeFileSync(path.join(root, "public", "references.bib"), bib);
fs.writeFileSync(path.join(root, "public", "references.ris"), ris);
console.log(`bibliography: ${refs.length} verified records -> public/references.bib, public/references.ris`);
