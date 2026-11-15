"use client";

import Image from "next/image";
import { useState } from "react";
import type { PresentationContent } from "@/presentation/content";
import styles from "./deck.module.css";

export function Club({ content }: { content: PresentationContent["club"] }) {
  const [open, setOpen] = useState(0);
  const { arena } = content;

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
          <Image
            className={styles.arena}
            src={arena.image}
            width={arena.width}
            height={arena.height}
            sizes="(min-width: 900px) 420px, 100vw"
            alt=""
          />
          <p className={styles.note}>{arena.caption}</p>
          {content.tech.map((item) => (
            <div key={item.name} className={styles.stack}>
              <div className={styles.logoTile}>
                <Image
                  src={item.image}
                  width={item.width}
                  height={item.height}
                  sizes="240px"
                  alt={item.name}
                />
              </div>
              <p className={styles.tileText}>{item.text}</p>
            </div>
          ))}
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
                {i + 1} · {step.title}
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
