import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { SimulationView } from "@/components/simulation/SimulationView";

export const metadata: Metadata = { title: "Симуляция" };

export default function Page() {
  return (
    <SiteShell locale="kk" path="/simulation/">
      <h1 className="text-3xl font-semibold">Симуляция</h1>
      <p className="mt-4 leading-7">CRISPR/Cas9 редакциялауының қадамдық иллюстративтік талдауы: жасушадан және ДНҚ-дағы нысанадан репарация нәтижелеріне дейін.</p>
      <SimulationView locale="kk" />
    </SiteShell>
  );
}
