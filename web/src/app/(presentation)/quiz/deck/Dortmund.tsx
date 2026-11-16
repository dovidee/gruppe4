"use client";

import Image from "next/image";
import { useState } from "react";
import type { IconType } from "react-icons";
import {
  LuChevronDown,
  LuChevronUp,
  LuDumbbell,
  LuEye,
  LuGauge,
  LuLayers,
  LuTarget,
  LuWandSparkles,
  LuZap,
} from "react-icons/lu";
import type { PresentationContent } from "@/presentation/content";
import styles from "./deck.module.css";

const MAX_RATING = 20;
// Below this gap between the strongest and weakest shared attribute, a group
// has no one thing in common and counts as all-round.
const BALANCED_SPREAD = 2.5;

const ICONS: Record<string, IconType> = {
  target: LuTarget,
  zap: LuZap,
  wand: LuWandSparkles,
  dumbbell: LuDumbbell,
  eye: LuEye,
  gauge: LuGauge,
  layers: LuLayers,
};

export function Dortmund({ content }: { content: PresentationContent["dortmund"] }) {
  const { players, attributes, traits, compare, ui } = content;
  const [picked, setPicked] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const toggle = (id: string) =>
    setPicked((current) =>
      current.includes(id) ? current.filter((other) => other !== id) : [...current, id],
    );

  const chosen = players.filter((player) => picked.includes(player.id));
  const open = players.find((player) => player.id === openId);
  const shared = traits.filter((trait) => chosen.every((p) => p.traits.includes(trait.key)));

  // The archetype is the attribute the chosen players are strongest in together.
  const averages = attributes.map((attribute) => ({
    key: attribute.key,
    value:
      chosen.reduce((sum, p) => sum + p.ratings[attribute.key].value, 0) / (chosen.length || 1),
  }));
  const top = averages.reduce((best, item) => (item.value > best.value ? item : best), averages[0]);
  const spread = top.value - Math.min(...averages.map((item) => item.value));
  const archetypeKey = chosen.length > 1 && spread < BALANCED_SPREAD ? "balanced" : top.key;
  const archetype = content.archetypes.find((item) => item.key === archetypeKey);
  const ArchetypeIcon = archetype ? ICONS[archetype.icon] : LuLayers;

  const noteProps = (text: string) => ({
    onPointerEnter: () => setNote(text),
    onPointerLeave: () => setNote(null),
    onFocus: () => setNote(text),
    onClick: () => setNote(text),
  });

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>

      <div className={styles.split}>
        <div className={styles.stack}>
          <div className={styles.squad}>
            {players.map((player) => {
              const isPicked = picked.includes(player.id);
              const isOpen = openId === player.id;
              return (
                <div
                  key={player.id}
                  className={`${styles.squadCard} ${isPicked ? styles.playerPicked : ""}`}
                >
                  <button
                    type="button"
                    className={styles.photoButton}
                    aria-pressed={isPicked}
                    aria-label={`${player.name}: ${isPicked ? ui.selected : ui.select}`}
                    onClick={() => toggle(player.id)}
                  >
                    <Image
                      src={player.image}
                      width={player.imageWidth}
                      height={player.imageHeight}
                      sizes="200px"
                      alt=""
                    />
                  </button>
                  <p className={styles.playerName}>
                    {player.name} <span>{player.years}</span>
                  </p>
                  <button
                    type="button"
                    className={styles.expand}
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : player.id)}
                  >
                    {isOpen ? ui.hideStats : ui.showStats}
                    {isOpen ? (
                      <LuChevronUp aria-hidden="true" />
                    ) : (
                      <LuChevronDown aria-hidden="true" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
          <p className={styles.note}>{content.pick}</p>

          {open ? (
            <div className={styles.panel}>
              <div className={styles.grid2}>
                <div className={styles.rows}>
                  {open.facts.map((fact) => (
                    <button
                      key={fact.label}
                      type="button"
                      className={styles.row}
                      {...noteProps(fact.note)}
                    >
                      <span className={styles.rowLabel}>{fact.label}</span>
                      <span className={styles.rowValue}>{fact.value}</span>
                    </button>
                  ))}
                </div>
                <div className={styles.rows}>
                  {attributes.map((attribute) => {
                    const rating = open.ratings[attribute.key];
                    return (
                      <button
                        key={attribute.key}
                        type="button"
                        className={styles.row}
                        {...noteProps(rating.note)}
                      >
                        <span className={styles.rowLabel}>{attribute.label}</span>
                        <span className={styles.rowValue}>{rating.value}</span>
                        <span className={styles.meter} aria-hidden="true">
                          <span style={{ width: `${(rating.value / MAX_RATING) * 100}%` }} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className={styles.rowNote} aria-live="polite">
                {note ?? content.ratingsNote}
              </p>
            </div>
          ) : (
            <div className={styles.panel}>
              <p className={styles.label}>{content.academy.title}</p>
              <ul className={styles.list}>
                {content.academy.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className={styles.note}>{content.money}</p>
            </div>
          )}
        </div>

        <div className={styles.stack}>
          <div className={styles.panel}>
            <p className={styles.strong}>{compare.question}</p>
            {chosen.length === 0 || !archetype ? (
              <p className={styles.text}>{content.pick}</p>
            ) : (
              <>
                <div className={styles.archetype}>
                  <ArchetypeIcon aria-hidden="true" />
                  <div>
                    <p className={styles.compareHead}>{content.archetypeLabel}</p>
                    <p className={styles.archetypeName}>{archetype.name}</p>
                    <p className={styles.tileText}>{archetype.text}</p>
                  </div>
                </div>
                {chosen.length === 1 ? (
                  <p className={styles.note}>{compare.one}</p>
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
                  </>
                )}
              </>
            )}
          </div>

          {chosen.length > 0 && archetype && (
            <>
              <div className={`${styles.panel} ${styles.panelYellow}`}>
                <p className={styles.strong}>{compare.forClub}</p>
                <ul className={styles.list}>
                  <li>{archetype.forClub}</li>
                  {chosen.length > 1 &&
                    shared
                      .filter((trait) => !trait.profile)
                      .slice(0, 2)
                      .map((trait) => <li key={trait.key}>{trait.implication}</li>)}
                </ul>
              </div>
              <div className={styles.panel} style={{ gap: 6 }}>
                {attributes.map((attribute) => {
                  const best = Math.max(...chosen.map((p) => p.ratings[attribute.key].value));
                  return (
                    <div key={attribute.key} className={styles.versus}>
                      <span className={styles.rowLabel}>{attribute.label}</span>
                      {chosen.map((p) => {
                        const value = p.ratings[attribute.key].value;
                        return (
                          <span key={p.id} className={styles.versusCell} title={p.name}>
                            <span
                              className={`${styles.meter} ${value === best ? styles.meterTop : ""}`}
                            >
                              <span style={{ width: `${(value / MAX_RATING) * 100}%` }} />
                            </span>
                            <small>
                              {p.name.slice(0, 3)} {value}
                            </small>
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
