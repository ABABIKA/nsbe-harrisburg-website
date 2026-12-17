"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Pillar = { title: string; value: string; text: string; src: string; alt: string; position?: string };

export function PillarsExperience({ pillars }: { pillars: Pillar[] }) {
  const [selected, setSelected] = useState(0);
  const [orientation, setOrientation] = useState<"vertical" | "horizontal">("horizontal");

  useEffect(() => {
    const media = window.matchMedia("(max-width: 53.125rem)");
    const updateOrientation = () => setOrientation(media.matches ? "vertical" : "horizontal");
    updateOrientation();
    media.addEventListener("change", updateOrientation);
    return () => media.removeEventListener("change", updateOrientation);
  }, []);

  function selectPillar(index: number) {
    setSelected(index);
    document.getElementById(`pillar-tab-${index}`)?.focus();
  }

  return (
    <div className="pillars-experience">
      <div className="pillar-selector" role="radiogroup" aria-label="Chapter pillars" aria-orientation={orientation}>
        {pillars.map((pillar, index) => {
          const isSelected = selected === index;
          return (
            <button
              key={pillar.title}
              className="pillar-selector__item"
              id={`pillar-tab-${index}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${pillar.title}: ${pillar.value}. ${pillar.alt}`}
              aria-describedby={`pillar-description-${index}`}
              tabIndex={selected === index ? 0 : -1}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => {
                const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
                const previousKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
                if (![nextKey, previousKey, "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                const next = event.key === "Home" ? 0 : event.key === "End" ? pillars.length - 1 :
                  (selected + (event.key === nextKey ? 1 : pillars.length - 1)) % pillars.length;
                selectPillar(next);
              }}
            >
              <span className="pillar-selector__photo" aria-hidden="true">
                <Image
                  src={pillar.src}
                  alt=""
                  fill
                  sizes="(max-width: 53.125rem) 100vw, 70vw"
                  style={pillar.position ? { objectPosition: pillar.position } : undefined}
                />
              </span>
              <span className="pillar-selector__shade" aria-hidden="true" />
              <span className="pillar-selector__structure" aria-hidden="true" />
              <span className="pillar-selector__index" aria-hidden="true">0{index + 1}</span>
              <span className="pillar-selector__copy">
                <span className="pillar-selector__name">{pillar.title}</span>
                <span className="pillar-selector__value">{pillar.value}</span>
                <span id={`pillar-description-${index}`} className="pillar-selector__description">
                  {pillar.text}
                </span>
              </span>
              <span className="pillar-selector__indicator" aria-hidden="true">{isSelected ? "Selected" : "Explore pillar"}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
