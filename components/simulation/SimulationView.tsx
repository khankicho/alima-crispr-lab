import { STEP_TITLES, UI, type SimLocale } from "./labels";
import { STEPS } from "./machine";
import { Scene } from "./scenes";
import { STEP_TEXT_SLOTS } from "./slots";
import { SimulationPlayer } from "./SimulationPlayer";
import { EXAMPLE_LOCUS, EXAMPLE_SPACER } from "./labels";
import { findPamSites } from "./pam";

/**
 * Server component. The static list of all 8 steps is prerendered into the HTML,
 * so the steps are readable without JavaScript. Once the interactive player has
 * mounted it marks itself enhanced, and CSS hides the static list.
 */
export function SimulationView({ locale }: { locale: SimLocale }) {
  const titles = STEP_TITLES[locale];
  const t = UI[locale];
  const sites = findPamSites(EXAMPLE_LOCUS, EXAMPLE_SPACER, "SpCas9");
  return (
    <div className="simulation-root">
      <style>{`
        .simulation-interactive { display: none; }
        .simulation-root.sim-enhanced .simulation-static { display: none; }
        .simulation-root.sim-enhanced .simulation-interactive { display: block; }
      `}</style>
      <div className="simulation-interactive">
        <SimulationPlayer locale={locale} />
      </div>
      <ol className="simulation-static mt-6 space-y-6">
        {STEPS.map((step) => {
          const slots = STEP_TEXT_SLOTS[step];
          return (
            <li key={step} className="rounded border border-zinc-300 p-3">
              <h2 className="text-lg font-semibold">
                {t.stepOf(step)}: {titles[step]}
              </h2>
              <Scene
                step={step}
                locale={locale}
                spacer={EXAMPLE_SPACER}
                site={sites[0] ?? null}
                locus={EXAMPLE_LOCUS}
                nuclease="SpCas9"
                repairPath={null}
                progress={0}
              />
              {slots.whatHappens[locale].map((p, i) => (
                <p key={i} className="mt-2 leading-7">{p}</p>
              ))}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
