import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AnalysisPanel } from "@/components/analysis";

export const metadata: Metadata = { title: "Анализ" };

export default function Page() {
  return (
    <SiteShell locale="ru" path="/analysis/">
      <h1 className="text-3xl font-semibold">Анализ</h1>
      <p className="mt-4 leading-7">Методы оценки эффективности и безопасности редактирования. Любые числа здесь будут сопровождаться формулой и источником.</p>
      <div className="mt-6">
        <AnalysisPanel locale="ru" />
      </div>
    </SiteShell>
  );
}
