"use client";

import { useMemo, useRef, useState } from "react";
import type { Formation, Move, Plan, PresentationContent } from "@/presentation/content";
import { PitchCanvas } from "./PitchCanvas";
import {
  applyMove,
  drawPitch,
  drawPlayer,
  lineUp,
  movers,
  type Player,
  type Point,
  RED,
  type View,
  WHITE,
  YELLOW,
} from "./pitch";
import styles from "./deck.module.css";

type Props = {
  content: PresentationContent["quiz"];
  demoNote: string;
  counterCounterLabel: string;
  restartLabel: string;
  mine: Formation;
  theirs: Formation;
  plan: Plan;
  onRestart: () => void;
};

// One leg of movement on the pitch: who moves, from where to where, and when.
type Leg = { from: Point[]; to: Point[]; moving: boolean[]; startsAt: number; ms: number };

const LEG_MS = 900;
const SETUP_MS = 600;

const ease = (t: number) => 1 - (1 - t) ** 3;

// Your structure decides how much the answers can change. A risky structure
// concedes even with good answers; a safe one cannot score with bad ones.
function decide(mine: Formation, plan: Plan, execution: number) {
  const gain = mine.gain + plan.gain;
  const risk = mine.risk + plan.risk;
  const attack = gain * (0.4 + 0.6 * execution);
  const exposure = risk * (1.15 - 0.5 * execution);
  const outcome = exposure > 0.5 ? "concede" : attack > 0.5 ? "score" : "tie";
  return { outcome, risk } as const;
}

export function CounterQuiz({
  content,
  demoNote,
  counterCounterLabel,
  restartLabel,
  mine,
  theirs,
  plan,
  onRestart,
}: Props) {
  const base = useMemo(() => lineUp(mine, theirs), [mine, theirs]);

  const standing = (you: Move, they: Move): Point[] =>
    base.map((player) => applyMove(player, player.mine ? you : they, player.mine ? 1 : -1));

  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  const first = content.rounds[0].start;
  const where = useRef<Point[]>(standing(first.you, first.they));
  const legs = useRef<Leg[]>([]);

  const queue = (steps: { to: Point[]; move: Move; side: "you" | "they" | "both"; ms: number }[]) => {
    let from = where.current;
    let startsAt = performance.now();
    legs.current = steps.map((step) => {
      const leg: Leg = {
        from,
        to: step.to,
        startsAt,
        ms: step.ms,
        moving: base.map(
          (player) =>
            (step.side === "both" || (step.side === "you") === player.mine) &&
            movers(step.move, player.role),
        ),
      };
      from = step.to;
      startsAt += step.ms;
      return leg;
    });
  };

  const answer = (index: number) => {
    const option = content.rounds[round].options[index];
    setPicked(index);
    setScores((current) => [...current, option.score]);
    // You move first, then they answer.
    const afterYou = base.map((player, i) =>
      player.mine ? applyMove({ ...player, ...where.current[i] }, option.you, 1) : where.current[i],
    );
    const afterThem = base.map((player, i) =>
      player.mine ? afterYou[i] : applyMove({ ...player, ...where.current[i] }, option.they, -1),
    );
    queue([
      { to: afterYou, move: option.you, side: "you", ms: LEG_MS },
      { to: afterThem, move: option.they, side: "they", ms: LEG_MS },
    ]);
  };

  const advance = () => {
    if (round === content.rounds.length - 1) {
      setDone(true);
      return;
    }
    const next = content.rounds[round + 1].start;
    queue([{ to: standing(next.you, next.they), move: "hold", side: "both", ms: SETUP_MS }]);
    setRound(round + 1);
    setPicked(null);
  };

  const draw = (ctx: CanvasRenderingContext2D, view: View, now: number) => {
    // Finished legs become the new standing positions.
    while (legs.current.length > 0) {
      const leg = legs.current[0];
      if (now < leg.startsAt + leg.ms) {
        break;
      }
      where.current = leg.to;
      legs.current.shift();
    }

    const leg = legs.current[0];
    const progress = leg ? ease(Math.min(1, Math.max(0, (now - leg.startsAt) / leg.ms))) : 1;

    drawPitch(ctx, view);
    base.forEach((player: Player, i) => {
      const from = leg ? leg.from[i] : where.current[i];
      const to = leg ? leg.to[i] : where.current[i];
      const point = {
        x: from.x + (to.x - from.x) * progress,
        y: from.y + (to.y - from.y) * progress,
      };
      const moving = leg?.moving[i] && now >= leg.startsAt;
      drawPlayer(ctx, view, point, moving ? YELLOW : player.mine ? WHITE : RED);
    });
  };

  const current = content.rounds[round];
  const execution = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  const result = decide(mine, plan, execution);
  const verdict = content.outcomes[result.outcome];
  const percent = (value: number) => `${Math.round(Math.min(1, Math.max(0, value)) * 100)} %`;

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>
      <p className={styles.note}>
        {content.setup}: {mine.name} · {plan.name} · {counterCounterLabel}{" "}
        {plan.counterCounter} %
      </p>

      <div className={styles.split}>
        <div className={styles.stack}>
          {done ? (
            <>
              <p className={`${styles.outcome} ${styles.accent}`}>{verdict.title}</p>
              <p className={styles.strong}>{verdict.body}</p>
              <div className={styles.figures}>
                <span>
                  <b>{percent(result.risk)}</b>
                  {content.structure}
                </span>
                <span>
                  <b>{percent(execution)}</b>
                  {content.execution}
                </span>
              </div>
              <p className={styles.note}>{content.formula}</p>
              <p className={styles.text}>{content.closing}</p>
              <button type="button" className={styles.button} onClick={onRestart}>
                {restartLabel}
              </button>
              <p className={styles.compareHead}>{content.toolsLabel}</p>
              <div className={styles.links}>
                {content.tools.map((tool) => (
                  <a key={tool.name} href={tool.href} target="_blank" rel="noreferrer">
                    {tool.name}
                  </a>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className={styles.compareHead}>{current.label}</p>
              <p className={styles.strong}>{current.situation}</p>
              {current.options.map((option, i) => (
                <button
                  key={option.label}
                  type="button"
                  className={`${styles.option} ${picked === i ? styles.optionPicked : ""}`}
                  disabled={picked !== null}
                  onClick={() => answer(i)}
                >
                  {option.label}
                </button>
              ))}
              {picked !== null && (
                <div className={styles.panel} aria-live="polite">
                  <p className={styles.strong}>{current.options[picked].feedback}</p>
                  <button type="button" className={styles.button} onClick={advance}>
                    {round === content.rounds.length - 1 ? content.finish : content.next}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className={`${styles.stack} ${styles.pitchFirst}`}>
          <PitchCanvas draw={draw} label={content.title} />
          <p className={styles.note}>
            {content.legend} {demoNote}
          </p>
        </div>
      </div>
    </section>
  );
}
