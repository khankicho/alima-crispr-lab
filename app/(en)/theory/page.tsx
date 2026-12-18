import type { Metadata } from "next";
import { SectionIndex } from "@/lib/pages";

export const metadata: Metadata = { title: "Theory" };

export default function Page() {
  return <SectionIndex section="theory" locale="en" />;
}
