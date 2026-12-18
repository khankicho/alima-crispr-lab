import type { Metadata } from "next";
import { SectionIndex } from "@/lib/pages";

export const metadata: Metadata = { title: "Теория" };

export default function Page() {
  return <SectionIndex section="theory" locale="kk" />;
}
