import type { Metadata } from "next";
import { AboutPage } from "@/lib/about-page";

export const metadata: Metadata = { title: "Жоба туралы" };

export default function Page() {
  return <AboutPage locale="kk" />;
}
