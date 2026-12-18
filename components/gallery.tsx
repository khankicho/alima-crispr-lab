"use client";

import { useState } from "react";
import { Icon } from "./icons";
import { Helix3D } from "./helix3d";
import { Live3D, type LiveKind } from "./live3d";
import type { Locale } from "@/lib/content";

const slides: { id: "live" | LiveKind; ru: string; en: string }[] = [
  { id: "live", ru: "Живая 3D-модель: Cas9 на ДНК", en: "Live 3D model: Cas9 on DNA" },
  { id: "cell", ru: "Клетка: RNP входит в ядро", en: "Cell: RNP enters the nucleus" },
  { id: "protein", ru: "Cas9 смыкается на ДНК и режет", en: "Cas9 clamps DNA and cuts" },
  { id: "repair", ru: "Разрыв ДНК и его репарация", en: "DNA break and its repair" },
  { id: "blood", ru: "Кровоток: наночастицы и эритроциты", en: "Bloodstream: nanoparticles and red cells" },
  { id: "offtarget", ru: "Поиск мишени: on-target и off-target", en: "Target search: on-target vs off-target" },
];
export function Gallery({ locale }: { locale: Locale }) {
  const [index, setIndex] = useState(0);
  const ru = locale === "ru";
  const slide = slides[index];
  const move = (n: number) => setIndex((i) => (i + n + slides.length) % slides.length);
  const actions = (
    <div className="plate-controls">
      <span aria-live="polite" aria-atomic="true">
        <b>0{index + 1}</b> / 0{slides.length} <i />
        {slide[locale]}
      </span>
      <button
        type="button"
        onClick={() => move(-1)}
        aria-label={ru ? "Предыдущая иллюстрация" : "Previous illustration"}
      >
        <Icon name="left" size={17} />
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label={ru ? "Следующая иллюстрация" : "Next illustration"}
      >
        <Icon name="right" size={17} />
      </button>
    </div>
  );
  return (
    <div
      className="plate"
      role="group"
      aria-label={ru ? "Галерея иллюстраций" : "Illustration gallery"}
      onKeyDown={(ev) => {
        if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
          ev.preventDefault();
          move(ev.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="plate-image plate-live">
        {slide.id === "live" ? <Helix3D label={slide[locale]} /> : <Live3D key={slide.id} kind={slide.id} label={slide[locale]} />}
      </div>
      <div className="plate-bar">
        {actions}
      </div>
    </div>
  );
}
