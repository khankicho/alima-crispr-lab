import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AnalysisPanel } from "@/components/analysis";

export const metadata: Metadata = { title: "Талдау" };

export default function Page() {
  return (
    <SiteShell locale="kk" path="/analysis/">
      <h1 className="text-3xl font-semibold">Талдау</h1>
      <p className="mt-4 leading-7">Редакциялаудың тиімділігі мен қауіпсіздігін бағалау әдістері. Мұндағы әрбір сан формуласымен және дереккөзімен беріледі.</p>
      <div className="mt-6">
        <AnalysisPanel locale="kk" />
      </div>
    </SiteShell>
  );
}
