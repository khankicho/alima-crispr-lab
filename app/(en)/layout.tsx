import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "CRISPR AI Lab", template: "%s · CRISPR AI Lab" },
  description:
    "A scientific and educational resource on CRISPR/Cas9: theory, applications, and an illustrative editing simulation.",
};

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-zinc-900">{children}</body>
    </html>
  );
}
