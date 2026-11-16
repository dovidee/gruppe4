"use client";

import { useEffect, useState } from "react";
import type { PresentationContent } from "@/presentation/content";
import { Club } from "./Club";
import { CounterQuiz } from "./CounterQuiz";
import { type Choice, Dashboard } from "./Dashboard";
import { Dortmund } from "./Dortmund";
import { Hook } from "./Hook";
import { MatchSim } from "./MatchSim";
import { System } from "./System";
import styles from "./deck.module.css";

const STEPS = ["intro", "hook", "club", "dortmund", "system", "dashboard", "sim", "quiz"] as const;
const DASHBOARD = STEPS.indexOf("dashboard");

// The whole presentation as one flow: the story first, then the three games.
// What the coach picks in the trainer panel carries into both games after it.
export function Presentation({ content }: { content: PresentationContent }) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<Choice>({ formation: null, plan: null });
  const [reached, setReached] = useState(0);
  // Bumped on restart so the quiz starts from scratch.
  const [attempt, setAttempt] = useState(0);

  const name = STEPS[step];
  const formation = content.dashboard.formations.find((f) => f.id === choice.formation);
  const plan = content.dashboard.plans.find((p) => p.id === choice.plan);
  const blocked = name === "dashboard" && !(formation && plan);
  const last = step === STEPS.length - 1;

  const go = (next: number) => {
    setStep(Math.min(STEPS.length - 1, Math.max(0, next)));
    window.scrollTo({ top: 0 });
  };

  // Arrow keys move between steps, for presenting from a laptop.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, button, a, [role='tab']")) {
        return;
      }
      if (event.key === "ArrowRight" && !blocked && !last) {
        setStep((current) => current + 1);
      } else if (event.key === "ArrowLeft") {
        setStep((current) => Math.max(0, current - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [blocked, last]);

  const { opponent, formations, plans } = content.dashboard;

  return (
    <div className={styles.deck}>
      {name === "intro" && (
        <section className={styles.step} style={{ justifyContent: "center" }}>
          <p className={styles.label}>{content.intro.label}</p>
          <h1 className={`${styles.title} ${styles.hero}`}>{content.intro.title}</h1>
          <p className={styles.text}>{content.intro.body}</p>
          <p className={styles.note}>{content.intro.people}</p>
        </section>
      )}
      {name === "hook" && <Hook content={content.hook} />}
      {name === "club" && <Club content={content.club} />}
      {name === "dortmund" && <Dortmund content={content.dortmund} />}
      {name === "system" && <System content={content.system} stepNames={content.steps} />}
      {name === "dashboard" && (
        <Dashboard
          content={content.dashboard}
          demoNote={content.demoNote}
          choice={choice}
          onChoice={setChoice}
          reached={reached}
          onReached={setReached}
        />
      )}
      {name === "sim" && (
        <MatchSim
          content={content.sim}
          demoNote={content.demoNote}
          mine={formation ?? formations[0]}
          theirs={opponent}
        />
      )}
      {name === "quiz" && (
        <CounterQuiz
          key={attempt}
          content={content.quiz}
          demoNote={content.demoNote}
          counterCounterLabel={content.dashboard.counterCounter}
          restartLabel={content.nav.restart}
          mine={formation ?? formations[0]}
          theirs={opponent}
          plan={plan ?? plans[0]}
          onRestart={() => {
            setAttempt((current) => current + 1);
            go(DASHBOARD);
          }}
        />
      )}

      <nav className={styles.nav}>
        <button
          type="button"
          className={`${styles.button} ${styles.ghost}`}
          disabled={step === 0}
          onClick={() => go(step - 1)}
        >
          {content.nav.back}
        </button>
        <span className={styles.progress}>
          {step + 1} / {STEPS.length}: {content.steps[name]}
        </span>
        <button
          type="button"
          className={styles.button}
          disabled={blocked || last}
          onClick={() => go(step + 1)}
        >
          {step === 0 ? content.nav.start : content.nav.next}
        </button>
      </nav>
    </div>
  );
}
