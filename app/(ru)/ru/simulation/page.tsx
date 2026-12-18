import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { SimulationView } from "@/components/simulation/SimulationView";

export const metadata: Metadata = { title: "Симуляция" };

export default function Page() {
  return (
    <SiteShell locale="ru" path="/simulation/">
      <h1 className="text-3xl font-semibold">Симуляция</h1>
      <p className="mt-4 leading-7">Пошаговый иллюстративный разбор редактирования CRISPR/Cas9: от клетки и мишени в ДНК до исходов репарации.</p>
      <SimulationView locale="ru" />
    </SiteShell>
  );
}
