import data from "@/lib/glossary-data.json";
import type { Locale } from "@/lib/content";

export type GlossaryCitation = { id: string; doi: string };

export type GlossaryEntry = {
  id: string;
  term: Record<Locale, string>;
  source: string;
  seeAlso: string[];
  definition: Record<Locale, string>;
  citations: Record<Locale, GlossaryCitation[]>;
};

export const glossaryEntries = (data as GlossaryEntry[])
  .slice()
  .sort((a, b) => a.term.en.localeCompare(b.term.en, "en"));

export function glossaryById(id: string) {
  return glossaryEntries.find((g) => g.id === id);
}
