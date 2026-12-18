import type { Metadata } from "next";
import { AboutPage } from "@/lib/about-page";

export const metadata: Metadata = { title: "О проекте" };

export default function Page() {
  return <AboutPage locale="ru" />;
}
