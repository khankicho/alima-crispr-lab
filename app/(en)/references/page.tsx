import type { Metadata } from "next";
import { ReferencesPage } from "@/lib/references-page";

export const metadata: Metadata = { title: "References" };

export default function Page() {
  return <ReferencesPage locale="en" />;
}
