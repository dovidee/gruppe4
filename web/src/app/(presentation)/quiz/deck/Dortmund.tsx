"use client";

import Image from "next/image";
import { useState } from "react";
import type { PresentationContent } from "@/presentation/content";
import styles from "./deck.module.css";

const MAX_RATING = 20;

export function Dortmund({ content }: { content: PresentationContent["dortmund"] }) {
  const { players, attributes, traits, compare } = content;
  const [picked, setPicked] = useState<string[]>([]);
  // The stat row whose explanation is showing, as "player:row".
  const [open, setOpen] = useState<string | null>(null);

  const toggle = (id: string) =>
    setPicked((current) =>
      current.includes(id) ? current.filter((other) => other !== id) : [...current, id],
    );

  const chosen = players.filter((player) => picked.includes(player.id));
  const shared = traits.filter((trait) => chosen.every((p) => p.traits.includes(trait.key)));
  const differing = traits.filter(
    (trait) => !shared.includes(trait) && chosen.some((p) => p.traits.includes(trait.key)),
  );

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>
      <p className={styles.text}>{content.pick}</p>

      <div className={styles.players}>
        {players.map((player) => {
          const isPicked = picked.includes(player.id);
          const note = (key: string) => `${player.id}:${key}`;
          const openNote =
            player.facts.find((fact) => open === note(fact.label))?.note ??
            attributes
              .filter((attribute) => open === note(attribute.key))
              .map((attribute) => player.ratings[attribute.key].note)[0];

          const row = (key: string, label: string, value: string, rating?: number) => (
            <button
              key={key}
              type="button"
              className={`${styles.row} ${open === note(key) ? styles.rowOpen : ""}`}
              onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(note(key))}
              onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(null)}
              onFocus={() => setOpen(note(key))}
              onClick={() => setOpen(note(key))}
            >
              <span className={styles.rowLabel}>{label}</span>
              <span className={styles.rowValue}>{value}</span>
              {rating !== undefined && (
                <span className={styles.meter} aria-hidden="true">
                  <span style={{ width: `${(rating / MAX_RATING) * 100}%` }} />
                </span>
              )}
            </button>
          );

          return (
            <article
              key={player.id}
              className={`${styles.player} ${isPicked ? styles.playerPicked : ""}`}
            >
              <div className={styles.photo}>
                <Image
                  src={player.image}
                  width={player.imageWidth}
                  height={player.imageHeight}
                  sizes="240px"
                  alt=""
                />
              </div>
              <h2 className={styles.playerName}>
                {player.name} <span>{player.years}</span>
              </h2>
              <div className={styles.rows}>
                {player.facts.map((fact) => row(fact.label, fact.label, fact.value))}
              </div>
              <p className={styles.compareHead}>{content.ratingsLabel}</p>
              <div className={styles.rows}>
                {attributes.map((attribute) =>
                  row(
                    attribute.key,
                    attribute.label,
                    String(player.ratings[attribute.key].value),
                    player.ratings[attribute.key].value,
                  ),
                )}
              </div>
              <p className={styles.rowNote} aria-live="polite">
                {openNote}
              </p>
              <button
                type="button"
                className={`${styles.button} ${isPicked ? "" : styles.ghost}`}
                aria-pressed={isPicked}
                onClick={() => toggle(player.id)}
              >
                {isPicked ? "Valgt" : "Sammenlign"}
              </button>
            </article>
          );
        })}
      </div>
      <p className={styles.note}>{content.ratingsNote}</p>

      <div className={styles.split}>
        <div className={styles.panel}>
          <p className={styles.label}>{compare.title}</p>
          <p className={styles.strong}>{compare.question}</p>
          {chosen.length < 2 ? (
            <p className={styles.text}>{chosen.length === 1 ? compare.one : content.pick}</p>
          ) : (
            <>
              <p className={styles.compareHead}>{compare.shared}</p>
              <ul className={styles.traits}>
                {shared.map((trait) => (
                  <li key={trait.key} className={styles.traitShared}>
                    {trait.label}
                  </li>
                ))}
              </ul>
              <p className={styles.strong}>
                {shared.some((trait) => trait.profile) ? compare.someProfile : compare.noProfile}
              </p>
              {differing.length > 0 && (
                <>
                  <p className={styles.compareHead}>{compare.differs}</p>
                  <ul className={styles.traits}>
                    {differing.map((trait) => (
                      <li key={trait.key} className={styles.traitOther}>
                        {trait.label}:{" "}
                        {chosen
                          .filter((p) => p.traits.includes(trait.key))
                          .map((p) => p.name)
                          .join(", ")}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>

        <div className={styles.stack}>
          {chosen.length >= 2 && (
            <>
              <div className={`${styles.panel} ${styles.panelYellow}`}>
                <p className={styles.strong}>{compare.forClub}</p>
                <ul className={styles.list}>
                  {shared.map((trait) => (
                    <li key={trait.key}>{trait.implication}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.panel}>
                {attributes.map((attribute) => {
                  const top = Math.max(...chosen.map((p) => p.ratings[attribute.key].value));
                  return (
                    <div key={attribute.key} className={styles.stack} style={{ gap: 4 }}>
                      <p className={styles.compareHead}>{attribute.label}</p>
                      {chosen.map((p) => {
                        const value = p.ratings[attribute.key].value;
                        return (
                          <div key={p.id} className={styles.compareRow}>
                            <span>{p.name}</span>
                            <span
                              className={`${styles.meter} ${value === top ? styles.meterTop : ""}`}
                            >
                              <span style={{ width: `${(value / MAX_RATING) * 100}%` }} />
                            </span>
                            <span className={styles.rowValue}>{value}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </>
          )}
          <div className={styles.panel}>
            <p className={styles.label}>{content.academy.title}</p>
            <ul className={styles.list}>
              {content.academy.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className={styles.note}>{content.money}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
