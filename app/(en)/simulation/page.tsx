import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { SimulationView } from "@/components/simulation/SimulationView";

export const metadata: Metadata = { title: "Simulation" };

export default function Page() {
  return (
    <SiteShell locale="en" path="/simulation/">
      <h1 className="text-3xl font-semibold">Simulation</h1>
      <p className="mt-4 leading-7">A step-by-step, illustrative walkthrough of CRISPR/Cas9 editing, from the cell and the DNA target to repair outcomes.</p>
      <SimulationView locale="en" />
    </SiteShell>
  );
}
