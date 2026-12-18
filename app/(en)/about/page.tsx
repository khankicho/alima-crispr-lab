import type { Metadata } from "next";
import { AboutPage } from "@/lib/about-page";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return <AboutPage locale="en" />;
}
