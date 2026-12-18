import type { Metadata } from "next";
import { PromptsPage } from "@/lib/prompts-page";

export const metadata: Metadata = { title: "Промпты" };

export default function Page() {
  return <PromptsPage locale="ru" />;
}
