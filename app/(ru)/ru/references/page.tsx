import type { Metadata } from "next";
import { ReferencesPage } from "@/lib/references-page";

export const metadata: Metadata = { title: "Литература" };

export default function Page() {
  return <ReferencesPage locale="ru" />;
}
