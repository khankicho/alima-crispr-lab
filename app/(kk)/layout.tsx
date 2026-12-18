import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "CRISPR AI Lab", template: "%s · CRISPR AI Lab" },
  description:
    "CRISPR/Cas9 туралы ғылыми-білім беру ресурсы: теория, қолданылуы және редакциялаудың иллюстративтік симуляциясы.",
};

export default function KazakhLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="kk" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-zinc-900">{children}</body>
    </html>
  );
}
