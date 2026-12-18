import fs from "node:fs";
import path from "node:path";

export type Reference = {
  id: string;
  doi: string;
  title: string;
  authors: string[];
  authors_detail?: { family: string; given?: string }[];
  journal?: string;
  year: number;
  volume?: string;
  issue?: string;
  pages?: string;
  url?: string;
  topics: string[];
  type?: string;
  verified: boolean;
  nct?: string;
};

export function verifiedReferences(): Reference[] {
  const file = path.join(process.cwd(), "data", "references.json");
  if (!fs.existsSync(file)) return [];
  const all = JSON.parse(fs.readFileSync(file, "utf8")) as Reference[];
  return all
    .filter((r) => r.verified === true)
    .sort((a, b) => b.year - a.year || a.id.localeCompare(b.id));
}

export function referenceTopics(refs: Reference[]) {
  return [...new Set(refs.flatMap((r) => r.topics))].sort();
}

export function referenceYears(refs: Reference[]) {
  return [...new Set(refs.map((r) => r.year))].sort((a, b) => b - a);
}

function bibEscape(s: string) {
  return s.replace(/([{}])/g, "\\$1");
}

export function toBibtex(refs: Reference[]) {
  return (
    refs
      .map((r) => {
        const authors = (r.authors_detail?.length
          ? r.authors_detail.map((a) => (a.given ? `${a.family}, ${a.given}` : a.family))
          : r.authors
        ).join(" and ");
        const fields: [string, string | number | undefined][] = [
          ["author", authors],
          ["title", r.title],
          ["journal", r.journal],
          ["year", r.year],
          ["volume", r.volume],
          ["number", r.issue],
          ["pages", r.pages?.replace(/-/g, "--")],
          ["doi", r.doi],
          ["url", `https://doi.org/${r.doi}`],
        ];
        const body = fields
          .filter(([, v]) => v !== undefined && v !== null && v !== "")
          .map(([k, v]) => `  ${k} = {${bibEscape(String(v))}}`)
          .join(",\n");
        return `@article{${r.id},\n${body}\n}`;
      })
      .join("\n\n") + "\n"
  );
}

export function toRis(refs: Reference[]) {
  return (
    refs
      .map((r) => {
        const lines = ["TY  - JOUR"];
        const authors = r.authors_detail?.length
          ? r.authors_detail.map((a) => (a.given ? `${a.family}, ${a.given}` : a.family))
          : r.authors;
        for (const a of authors) lines.push(`AU  - ${a}`);
        lines.push(`TI  - ${r.title}`);
        if (r.journal) lines.push(`JO  - ${r.journal}`);
        lines.push(`PY  - ${r.year}`);
        if (r.volume) lines.push(`VL  - ${r.volume}`);
        if (r.issue) lines.push(`IS  - ${r.issue}`);
        if (r.pages) {
          const [sp, ep] = r.pages.split(/[-–]/);
          lines.push(`SP  - ${sp}`);
          if (ep) lines.push(`EP  - ${ep}`);
        }
        lines.push(`DO  - ${r.doi}`);
        lines.push(`UR  - https://doi.org/${r.doi}`);
        lines.push(`ID  - ${r.id}`);
        lines.push("ER  - ");
        return lines.join("\n");
      })
      .join("\n\n") + "\n"
  );
}
