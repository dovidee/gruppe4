"use client";

import { useState } from "react";
import type { MatchCard, PresentationContent } from "@/presentation/content";
import styles from "./deck.module.css";

function format(value: number, unit?: string) {
  return `${value.toLocaleString("nb-NO")}${unit ? ` ${unit}` : ""}`;
}

// Two-sided bars: each row splits one line between the two teams.
function Match({ match }: { match: MatchCard }) {
  return (
    <div className={styles.panel}>
      <p className={styles.score}>
        {match.home} <span className={styles.scoreNumber}>{match.score}</span> {match.away}
      </p>
      <p className={styles.note}>{match.meta}</p>
      {match.stats.map((stat) => (
        <div key={stat.label} className={styles.statRow}>
          <div className={styles.statHead}>
            <span>{format(stat.home, stat.unit)}</span>
            <span>{stat.label}</span>
            <span>{format(stat.away, stat.unit)}</span>
          </div>
          <div className={styles.statBar} aria-hidden="true">
            <span className={styles.statHome} style={{ flex: stat.home }} />
            <span className={styles.statAway} style={{ flex: stat.away }} />
          </div>
        </div>
      ))}
      <ul className={styles.list}>
        {match.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <p className={styles.note}>{match.source}</p>
    </div>
  );
}

export function Hook({ content }: { content: PresentationContent["hook"] }) {
  const { matches, headlines, read, lesson } = content;
  const tabs = [
    matches.canadaQatar.tab,
    headlines.tab,
    matches.swissBosnia.tab,
    read.tab,
    matches.swissCanada.tab,
  ];
  const [tab, setTab] = useState(0);
  const [view, setView] = useState<"seen" | "history">("seen");

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>

      <div className={styles.chips} role="tablist">
        {tabs.map((name, i) => (
          <button
            key={name}
            type="button"
            role="tab"
            className={styles.chip}
            aria-selected={tab === i}
            onClick={() => setTab(i)}
          >
            {name}
          </button>
        ))}
      </div>

      {tab === 0 && <Match match={matches.canadaQatar} />}

      {tab === 1 && (
        <div className={styles.panel}>
          <p className={styles.text}>{headlines.intro}</p>
          {headlines.items.map((item) => (
            <blockquote key={item.source} className={styles.headline} lang="en">
              {item.text}
              <cite>{item.source}</cite>
            </blockquote>
          ))}
        </div>
      )}

      {tab === 2 && <Match match={matches.swissBosnia} />}

      {tab === 3 && (
        <div className={styles.panel}>
          <p className={styles.text}>{read.intro}</p>
          <div>
            {read.rows.map((row) => (
              <div key={row.area} className={styles.readRow}>
                <span className={styles.readArea}>{row.area}</span>
                <span className={row.edge === "swiss" ? styles.edge : undefined}>{row.swiss}</span>
                <span className={row.edge === "canada" ? styles.edge : undefined}>
                  {row.canada}
                </span>
              </div>
            ))}
          </div>
          <p className={styles.strong}>{read.verdict}</p>
        </div>
      )}

      {tab === 4 && (
        <div className={styles.split}>
          <Match match={matches.swissCanada} />
          <div className={styles.panel}>
            <div className={styles.chips}>
              {(["seen", "history"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={styles.chip}
                  aria-pressed={view === key}
                  onClick={() => setView(key)}
                >
                  {lesson[key].tab}
                </button>
              ))}
            </div>
            <ul className={styles.list}>
              {lesson[view].points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className={`${styles.strong} ${styles.accent}`}>{lesson.conclusion}</p>
          </div>
        </div>
      )}
    </section>
  );
}
