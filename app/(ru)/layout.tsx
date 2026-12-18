import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "CRISPR AI Lab", template: "%s · CRISPR AI Lab" },
  description:
    "Научно-образовательный ресурс о CRISPR/Cas9: теория, применение и иллюстративная симуляция редактирования.",
};

export default function RussianLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-zinc-900">{children}</body>
    </html>
  );
}
