import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { AnalysisPanel } from "@/components/analysis";

export const metadata: Metadata = { title: "Analysis" };

export default function Page() {
  return (
    <SiteShell locale="en" path="/analysis/">
      <h1 className="text-3xl font-semibold">Analysis</h1>
      <p className="mt-4 leading-7">Methods used to assess editing efficiency and safety. Any numbers shown here will come with the formula and the source.</p>
      <div className="mt-6">
        <AnalysisPanel locale="en" />
      </div>
    </SiteShell>
  );
}
