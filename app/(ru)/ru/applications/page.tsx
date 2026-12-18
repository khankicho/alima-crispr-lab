import type { Metadata } from "next";
import { SectionIndex } from "@/lib/pages";

export const metadata: Metadata = { title: "Применение" };

export default function Page() {
  return <SectionIndex section="applications" locale="ru" />;
}
