"use client";

import { useMemo, useState } from "react";
import type { PresentationContent } from "@/presentation/content";
import { PitchCanvas } from "./PitchCanvas";
import {
  drawBall,
  drawPitch,
  drawPlayer,
  lineUp,
  MUTED,
  type Point,
  RED,
  seeded,
  type View,
  WHITE,
  YELLOW,
} from "./pitch";
import styles from "./deck.module.css";

export type Choice = { formation: string | null; plan: string | null };

type Props = {
  content: PresentationContent["dashboard"];
  demoNote: string;
  choice: Choice;
  onChoice: (choice: Choice) => void;
  // The furthest phase the coach has opened, kept by the parent so it
  // survives moving between steps.
  reached: number;
  onReached: (phase: number) => void;
};

const LAST_PHASE = 3;

// Paths the opponent repeats: up the middle to the tens, and the fullbacks'
// runs. In pitch units, with the opponent attacking downwards.
const PATTERNS: Point[][] = [
  [
    { x: 50, y: 95 },
    { x: 38, y: 80 },
    { x: 40, y: 62 },
    { x: 32, y: 44 },
    { x: 42, y: 26 },
  ],
  [
    { x: 62, y: 80 },
    { x: 60, y: 62 },
    { x: 68, y: 44 },
    { x: 58, y: 26 },
  ],
  [
    { x: 15, y: 74 },
    { x: 9, y: 46 },
  ],
  [
    { x: 85, y: 74 },
    { x: 91, y: 46 },
  ],
];

// The space left behind the fullbacks once they have gone forward.
// Where the ball goes in each phase: their build-up through the middle, then
// your counter into the space behind their left back.
const BALL_PATHS: Point[][] = [
  [{ x: 50, y: 50 }],
  PATTERNS[0],
  [
    { x: 42, y: 26 },
    { x: 38, y: 40 },
    { x: 24, y: 62 },
    { x: 14, y: 84 },
  ],
  [{ x: 50, y: 50 }],
];
const BALL_LOOP_MS = 4200;

// Position along a path of points, 0 to 1, at even speed per leg.
function along(path: Point[], t: number): Point {
  if (path.length === 1) {
    return path[0];
  }
  const legs = path.length - 1;
  const leg = Math.min(legs - 1, Math.floor(t * legs));
  const local = t * legs - leg;
  const a = path[leg];
  const b = path[leg + 1];
  return { x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local };
}

const OPENINGS = [
  { x: 2, y: 96, width: 26, height: 30 },
  { x: 72, y: 96, width: 26, height: 30 },
];

export function Dashboard({ content, demoNote, choice, onChoice, reached, onReached }: Props) {
  const [phase, setPhase] = useState(reached);
  const formation = content.formations.find((f) => f.id === choice.formation);

  const players = useMemo(
    () => lineUp(formation ?? content.formations[0], content.opponent),
    [formation, content],
  );

  // One dot per event: scattered around the opponent's players, densest in
  // the middle where they build.
  const events = useMemo(() => {
    const random = seeded(7);
    const theirs = lineUp(content.formations[0], content.opponent).filter((p) => !p.mine);
    return Array.from({ length: 340 }, () => {
      const around = theirs[Math.floor(random() * theirs.length)];
      const spread = around.role === "fb" ? 9 : 14;
      return {
        x: around.x + (random() + random() - 1) * spread,
        y: around.y + (random() + random() - 1) * spread,
      };
    });
  }, [content]);

  const go = (next: number) => {
    setPhase(next);
    if (next > reached) {
      onReached(next);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, view: View, now: number) => {
    drawPitch(ctx, view);
    // Holds a moment at the end of each run before it starts again.
    const ball = along(
      BALL_PATHS[phase],
      Math.min(1, ((now % BALL_LOOP_MS) / BALL_LOOP_MS) * 1.25),
    );

    if (phase === 0) {
      ctx.fillStyle = MUTED;
      ctx.globalAlpha = 0.7;
      for (const event of events) {
        const [px, py] = view.toPx(event);
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawBall(ctx, view, ball);
      return;
    }

    if (phase === 2) {
      ctx.fillStyle = "rgba(255, 210, 0, 0.3)";
      ctx.strokeStyle = YELLOW;
      ctx.lineWidth = 2;
      for (const zone of OPENINGS) {
        const [x0, y0] = view.toPx({ x: zone.x, y: zone.y });
        const [x1, y1] = view.toPx({ x: zone.x + zone.width, y: zone.y - zone.height });
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      }
    }

    if (phase === 1) {
      ctx.strokeStyle = YELLOW;
      ctx.fillStyle = YELLOW;
      ctx.lineWidth = 2;
      for (const path of PATTERNS) {
        ctx.beginPath();
        path.forEach((point, i) => {
          const [px, py] = view.toPx(point);
          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        });
        ctx.stroke();
        for (const point of path) {
          const [px, py] = view.toPx(point);
          ctx.beginPath();
          ctx.arc(px, py, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    for (const player of players) {
      if (!player.mine) {
        drawPlayer(ctx, view, player, RED);
      } else if (phase === LAST_PHASE && formation) {
        drawPlayer(ctx, view, player, WHITE);
      }
    }
    drawBall(ctx, view, ball);
  };

  const current = content.phases[phase];

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>
      <p className={styles.text}>{content.brief}</p>

      <div className={styles.chips}>
        {content.phases.map((item, i) => (
          <button
            key={item.name}
            type="button"
            className={styles.chip}
            aria-pressed={phase === i}
            disabled={i > reached + 1}
            onClick={() => go(i)}
          >
            Fase {i + 1}: {item.name}
          </button>
        ))}
      </div>

      <div className={styles.split}>
        <div className={styles.stack}>
          <p className={styles.strong}>{current.text}</p>

          {phase < LAST_PHASE ? (
            <>
              <button type="button" className={styles.button} onClick={() => go(phase + 1)}>
                Fase {phase + 2}: {content.phases[phase + 1].name}
              </button>
              <p className={styles.note}>{content.lockedNote}</p>
            </>
          ) : (
            <>
              <p className={styles.compareHead}>{content.formationLabel}</p>
              <div className={styles.cards3}>
                {content.formations.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={styles.card}
                    aria-pressed={choice.formation === item.id}
                    onClick={() => onChoice({ ...choice, formation: item.id })}
                  >
                    <span className={styles.cardName}>{item.name}</span>
                    <span className={styles.cardText}>{item.summary}</span>
                  </button>
                ))}
              </div>

              <p className={styles.compareHead}>{content.planLabel}</p>
              <div className={styles.cards3}>
                {content.plans.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={styles.card}
                    aria-pressed={choice.plan === item.id}
                    onClick={() => onChoice({ ...choice, plan: item.id })}
                  >
                    <span className={styles.cardName}>{item.name}</span>
                    <span className={styles.cardText}>{item.summary}</span>
                    <span className={styles.bar}>
                      {content.gain}
                      <i className={styles.barGain} style={{ width: `${item.gainBar * 100}%` }} />
                    </span>
                    <span className={styles.bar}>
                      {content.risk}
                      <i className={styles.barRisk} style={{ width: `${item.riskBar * 100}%` }} />
                    </span>
                    <span className={styles.percent}>
                      {content.counterCounter}: <b>{item.counterCounter} %</b>
                    </span>
                  </button>
                ))}
              </div>
              <p className={`${styles.strong} ${styles.accent}`}>{content.decided}</p>
            </>
          )}
        </div>

        <div className={styles.stack}>
          <PitchCanvas draw={draw} label={`${content.opponent.name}: ${current.name}`} />
          <p className={styles.note}>{demoNote}</p>
        </div>
      </div>
    </section>
  );
}
