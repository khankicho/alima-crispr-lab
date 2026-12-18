import type { Metadata } from "next";
import { ReferencesPage } from "@/lib/references-page";

export const metadata: Metadata = { title: "Әдебиет" };

export default function Page() {
  return <ReferencesPage locale="kk" />;
}
