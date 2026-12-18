import type { Metadata } from "next";
import { PromptsPage } from "@/lib/prompts-page";

export const metadata: Metadata = { title: "AI prompts" };

export default function Page() {
  return <PromptsPage locale="en" />;
}
