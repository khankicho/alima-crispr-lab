import type { Metadata } from "next";
import { PromptsPage } from "@/lib/prompts-page";

export const metadata: Metadata = { title: "Промпттар" };

export default function Page() {
  return <PromptsPage locale="kk" />;
}
