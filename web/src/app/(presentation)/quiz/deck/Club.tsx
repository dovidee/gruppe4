"use client";

import { useState } from "react";
import { LuActivity, LuZap } from "react-icons/lu";
import type { PresentationContent } from "@/presentation/content";
import styles from "./deck.module.css";

const MARKS = { bolt: LuZap, wave: LuActivity } as const;

// The stands around the pitch, as blocks: [x, y, width, height].
const STANDS: readonly (readonly [number, number, number, number])[] = [
  [30, 6, 140, 16],
  [30, 118, 140, 16],
  [6, 28, 16, 84],
  [178, 28, 16, 84],
];

// Sor Arena as a plan drawing in the deck's own colours.
function Arena({ name }: { name: string }) {
  return (
    <svg className={styles.arena} viewBox="0 0 200 140" role="img" aria-label={name}>
      {STANDS.map(([x, y, width, height]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={width}
          height={height}
          className={styles.stand}
        />
      ))}
      <rect x="30" y="6" width="46" height="16" className={styles.standHome} />
      <g className={styles.arenaLines}>
        <rect x="34" y="32" width="132" height="76" />
        <line x1="100" y1="32" x2="100" y2="108" />
        <circle cx="100" cy="70" r="11" />
        <rect x="34" y="50" width="20" height="40" />
        <rect x="146" y="50" width="20" height="40" />
      </g>
    </svg>
  );
}

export function Club({ content }: { content: PresentationContent["club"] }) {
  const [open, setOpen] = useState(0);

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>

      <div className={styles.grid4}>
        {content.tiles.map((tile) => (
          <div key={tile.text} className={styles.panel}>
            <p className={styles.tileValue}>{tile.value}</p>
            <p className={styles.tileText}>{tile.text}</p>
          </div>
        ))}
      </div>

      <div className={styles.split}>
        <div className={styles.stack}>
          <div className={styles.media}>
            <Arena name={content.arena.name} />
            <div>
              <p className={styles.strong}>{content.arena.name}</p>
              <p className={styles.tileText}>{content.arena.caption}</p>
            </div>
          </div>
          {content.tech.map((item) => {
            const Mark = MARKS[item.mark as keyof typeof MARKS];
            return (
              <div key={item.name} className={styles.media}>
                <p className={styles.wordmark}>
                  <Mark aria-hidden="true" />
                  {item.name}
                </p>
                <p className={styles.tileText}>{item.text}</p>
              </div>
            );
          })}
        </div>

        <div className={styles.stack}>
          <p className={styles.quote}>{content.question}</p>
          <p className={styles.note}>{content.stepsLabel}</p>
          <div className={styles.chips}>
            {content.steps.map((step, i) => (
              <button
                key={step.title}
                type="button"
                className={styles.chip}
                aria-pressed={open === i}
                onClick={() => setOpen(i)}
              >
                {i + 1}. {step.title}
              </button>
            ))}
          </div>
          <div className={styles.panel}>
            <ul className={styles.list}>
              {content.steps[open].points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
