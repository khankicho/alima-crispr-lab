import type { Metadata } from "next";
import { SearchPage } from "@/lib/search-page";

export const metadata: Metadata = { title: "Search" };

export default function Page() {
  return <SearchPage locale="en" />;
}
