"use client";

import { useRef, useState } from "react";
import { Icon } from "./icons";
import { Helix3D } from "./helix3d";
import type { Locale } from "@/lib/content";

const slides = [
  { id: "live", ru: "Живая 3D-модель: Cas9 на ДНК", en: "Live 3D model: Cas9 on DNA" },
  { id: "helix", ru: "Двойная спираль ДНК", en: "DNA double helix" },
  { id: "cell", ru: "Клетка и ядро", en: "Cell and nucleus" },
  { id: "protein", ru: "Структура белка", en: "Protein structure" },
  { id: "blood", ru: "Эритроциты", en: "Red blood cells" },
  { id: "leaf", ru: "Жилки листа", en: "Leaf veins" },
];
export function Gallery({ locale }: { locale: Locale }) {
  const [index, setIndex] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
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
      {slide.id === "live" ? (
        <div className="plate-image plate-live">
          <Helix3D label={slide[locale]} />
        </div>
      ) : (
        <picture key={slide.id} className="plate-image">
          <source media="(max-width: 640px)" srcSet={"/atlas/" + slide.id + "-sm.webp"} />
          <img
            src={"/atlas/" + slide.id + ".webp"}
            alt={slide[locale]}
            width="1536"
            height="1024"
            fetchPriority="high"
          />
        </picture>
      )}
      <div className="plate-bar">
        {actions}
        {slide.id !== "live" && (
          <button
            type="button"
            aria-label={ru ? "Увеличить иллюстрацию" : "Enlarge illustration"}
            onClick={() => modal.current?.showModal()}
          >
            <Icon name="expand" size={17} />
          </button>
        )}
      </div>
      <dialog
        className="viewer"
        ref={modal}
        aria-label={slide[locale]}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <button className="dismiss" onClick={() => modal.current?.close()} aria-label={ru ? "Закрыть" : "Close"}>
          <Icon name="close" />
        </button>
        <picture>
          <img
            loading="lazy"
            width="1536"
            height="1024"
            src={"/atlas/" + slide.id + ".webp"}
            alt={slide[locale]}
          />
        </picture>
        {actions}
      </dialog>
    </div>
  );
}
