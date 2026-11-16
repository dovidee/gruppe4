"use client";

import { useMemo, useRef, useState } from "react";
import { LuCircleCheck, LuCircleMinus, LuCircleX } from "react-icons/lu";
import type { Formation, Move, Plan, PresentationContent, Threat } from "@/presentation/content";
import { PitchCanvas } from "./PitchCanvas";
import {
  drawBall,
  drawPitch,
  drawPlayer,
  lineUp,
  place,
  type Player,
  type Point,
  RED,
  type Stance,
  type View,
  WHITE,
  YELLOW,
} from "./pitch";
import styles from "./deck.module.css";

type Content = PresentationContent["quiz"];

type Props = {
  content: Content;
  demoNote: string;
  counterCounterLabel: string;
  restartLabel: string;
  mine: Formation;
  theirs: Formation;
  plan: Plan;
  onRestart: () => void;
};

// One answered situation: what they did, what you chose, how it scored.
type Answer = { round: number; threat: Threat; move: Move; score: number; next: Threat };

// A moment the pitch moves to. Index base.length is the ball.
type Snapshot = { points: Point[]; at: number; ms: number };

const ROUNDS = 3;
const LEG_MS = 900;
const GOAL_MS = 1100;

const YOUR_STANCE: Record<Move, Stance> = {
  tuck: { width: "tuck", depth: 0 },
  widen: { width: "wide", depth: 0 },
  push: { width: "base", depth: 1 },
  drop: { width: "base", depth: -1 },
};

const THEIR_STANCE: Record<Threat, Stance> = {
  middle: { width: "tuck", depth: 0 },
  wide: { width: "wide", depth: 0.4 },
  forward: { width: "base", depth: 1 },
  back: { width: "base", depth: -1 },
};

// Who has the ball in each situation: [your team?, role].
const CARRIER: Record<Threat, [boolean, Player["role"]]> = {
  middle: [false, "ten"],
  wide: [false, "fb"],
  forward: [false, "mid"],
  back: [true, "mid"],
};

const ease = (t: number) => 1 - (1 - t) ** 3;

// Your structure decides how much the answers can change. A risky structure
// concedes even with good answers; a safe one cannot score with bad ones.
function decide(mine: Formation, plan: Plan, execution: number) {
  const gain = mine.gain + plan.gain;
  const risk = mine.risk + plan.risk;
  const attack = gain * (0.4 + 0.6 * execution);
  const exposure = risk * (1.15 - 0.5 * execution);
  const outcome = exposure > 0.5 ? "concede" : attack > 0.5 ? "score" : "tie";
  return { outcome, risk, gain } as const;
}

function grade(score: number) {
  return score >= 0.8 ? "good" : score >= 0.5 ? "okay" : "bad";
}

const GRADE_ICON = { good: LuCircleCheck, okay: LuCircleMinus, bad: LuCircleX } as const;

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

  // Every position follows from the two stances and who has the ball, so
  // nobody jumps between situations: the next one starts where this one ended.
  const standing = (you: Stance, they: Stance, carrier: Threat): Point[] => {
    const points = base.map((player) =>
      player.mine ? place(player, you, 1) : place(player, they, -1),
    );
    const [mineHas, role] = CARRIER[carrier];
    const holder = base.findIndex((player) => player.mine === mineHas && player.role === role);
    const ball = points[holder];
    return [...points, { x: ball.x, y: ball.y + (mineHas ? 1.6 : -1.6) }];
  };

  const [answers, setAnswers] = useState<Answer[]>([]);
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(false);
  const yourStance = useRef<Stance>({ width: "base", depth: 0 });

  const snapshots = useRef<Snapshot[]>([
    {
      points: standing(yourStance.current, THEIR_STANCE[content.first], content.first),
      at: 0,
      ms: 0,
    },
  ]);

  const push = (points: Point[], ms: number) => {
    const last = snapshots.current[snapshots.current.length - 1];
    const at = Math.max(performance.now(), last.at) + ms;
    snapshots.current.push({ points, at, ms });
  };

  const threat: Threat = answers.length > 0 ? answers[answers.length - 1].next : content.first;
  const answered = answers.length > shown;
  const card = content.threats[answered ? answers[shown].threat : threat];

  const answer = (move: Move) => {
    const reply = card.replies[move];
    const now = snapshots.current[snapshots.current.length - 1].points;
    yourStance.current = YOUR_STANCE[move];
    // You move first, with the ball where it was; then they answer.
    const afterYou = standing(yourStance.current, THEIR_STANCE[threat], threat);
    afterYou[base.length] = now[base.length];
    push(afterYou, LEG_MS);
    push(standing(yourStance.current, THEIR_STANCE[reply.next], reply.next), LEG_MS);
    setAnswers((current) => [
      ...current,
      { round: current.length, threat, move, score: reply.score, next: reply.next },
    ]);
  };

  const execution =
    answers.length > 0 ? answers.reduce((sum, item) => sum + item.score, 0) / answers.length : 0;
  const result = decide(mine, plan, execution);

  const advance = () => {
    if (shown + 1 < ROUNDS) {
      setShown(shown + 1);
      return;
    }
    // The ball ends where the match did: in a goal, or where it last was.
    const last = snapshots.current[snapshots.current.length - 1].points;
    if (result.outcome !== "tie") {
      const final = [...last];
      final[base.length] = { x: 50, y: result.outcome === "score" ? 99.4 : 0.6 };
      push(final, GOAL_MS);
    }
    setShown(ROUNDS);
    setDone(true);
  };

  const draw = (ctx: CanvasRenderingContext2D, view: View, now: number) => {
    const list = snapshots.current;
    let reached = 0;
    while (reached + 1 < list.length && list[reached + 1].at <= now) {
      reached++;
    }
    const next = list[reached + 1];
    const progress = next ? ease(Math.max(0, 1 - (next.at - now) / next.ms)) : 1;
    const at = (i: number): Point => {
      const from = list[reached].points[i];
      if (!next) {
        return from;
      }
      const to = next.points[i];
      return { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress };
    };

    drawPitch(ctx, view);

    // Goal mouths, so a ball in the net reads as a goal.
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 2;
    for (const y of [0, 100]) {
      const [x0, py] = view.toPx({ x: 44.6, y });
      const [x1] = view.toPx({ x: 55.4, y });
      const depth = y === 0 ? 6 : -6;
      ctx.strokeRect(x0, py, x1 - x0, depth);
    }

    // Tracers: every place each player and the ball has been, in order.
    ctx.setLineDash([4, 4]);
    for (let i = 0; i <= base.length; i++) {
      const isBall = i === base.length;
      ctx.strokeStyle = isBall ? YELLOW : base[i].mine ? WHITE : RED;
      ctx.globalAlpha = isBall ? 0.8 : base[i].mine ? 0.55 : 0.4;
      ctx.lineWidth = isBall ? 1.5 : 1.25;
      ctx.beginPath();
      for (let k = 0; k <= reached; k++) {
        const [px, py] = view.toPx(list[k].points[i]);
        if (k === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      const [cx, cy] = view.toPx(at(i));
      ctx.lineTo(cx, cy);
      ctx.stroke();
      // A ring where each of your players stood before every decision.
      if (!isBall && base[i].mine) {
        ctx.setLineDash([]);
        for (let k = 0; k <= reached; k += 2) {
          const [px, py] = view.toPx(list[k].points[i]);
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([4, 4]);
      }
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    base.forEach((player, i) => drawPlayer(ctx, view, at(i), player.mine ? WHITE : RED));
    drawBall(ctx, view, at(base.length));
  };

  const moveLabel = (id: Move) => content.moves.find((move) => move.id === id)?.label ?? id;
  const verdict = content.outcomes[result.outcome];
  const percent = (value: number) => `${Math.round(Math.min(1, Math.max(0, value)) * 100)} %`;
  const cause =
    result.outcome === "concede" && result.risk > 0.7
      ? "risky"
      : result.outcome === "tie" && result.gain < 0.6
        ? "thin"
        : execution < 0.6
          ? "misread"
          : "sound";
  const verdictClass =
    result.outcome === "score"
      ? styles.resultWin
      : result.outcome === "concede"
        ? styles.resultLoss
        : styles.resultTie;

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>
      <p className={styles.note}>
        {content.setup}: {mine.name}, {plan.name}, {counterCounterLabel} {plan.counterCounter} %
      </p>

      <div className={styles.split}>
        <div className={styles.stack}>
          {done ? (
            <>
              <div className={`${styles.result} ${verdictClass}`}>
                <p className={styles.outcome}>{verdict.title}</p>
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
              </div>
              <p className={styles.strong}>{content.review.causes[cause]}</p>

              <p className={styles.compareHead}>{content.review.answers}</p>
              <ol className={styles.review}>
                {answers.map((item) => {
                  const level = grade(item.score);
                  const Icon = GRADE_ICON[level];
                  const situation = content.threats[item.threat];
                  return (
                    <li key={item.round} className={styles[`review_${level}`]}>
                      <Icon aria-hidden="true" />
                      <div>
                        <p className={styles.reviewHead}>
                          {item.round + 1}. {situation.short}: {content.review[level]}
                        </p>
                        <p className={styles.tileText}>
                          {content.review.you}: {moveLabel(item.move)}
                        </p>
                        {item.move !== situation.best && (
                          <p className={styles.tileText}>
                            <b className={styles.accent}>{content.review.better}:</b>{" "}
                            {moveLabel(situation.best)}. {situation.why}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              <p className={styles.compareHead}>{content.review.setup}</p>
              <p className={styles.tileText}>
                {mine.lesson} {plan.lesson}
              </p>
              <p className={styles.tileText}>{content.closing}</p>
              <button type="button" className={styles.button} onClick={onRestart}>
                {restartLabel}
              </button>
            </>
          ) : (
            <>
              <p className={styles.compareHead}>
                {content.roundLabel} {shown + 1} {content.of} {ROUNDS}
              </p>
              <p className={styles.strong}>{card.situation}</p>
              <p className={styles.tileText}>{content.ask}</p>
              {content.moves.map((move) => {
                const picked = answered && answers[shown].move === move.id;
                return (
                  <button
                    key={move.id}
                    type="button"
                    className={`${styles.option} ${picked ? styles.optionPicked : ""}`}
                    disabled={answered}
                    onClick={() => answer(move.id)}
                  >
                    {move.label}
                  </button>
                );
              })}
              {answered && (
                <div className={styles.panel} aria-live="polite">
                  <p className={styles.strong}>
                    {content.theyMoved}: {card.replies[answers[shown].move].feedback}
                  </p>
                  <button type="button" className={styles.button} onClick={advance}>
                    {shown + 1 === ROUNDS ? content.finish : content.next}
                  </button>
                </div>
              )}
              {shown > 0 && (
                <>
                  <p className={styles.compareHead}>{content.history}</p>
                  <ol className={styles.chain}>
                    {answers.slice(0, shown).map((item) => (
                      <li key={item.round}>
                        <b>{item.round + 1}</b> {content.threats[item.threat].short}.{" "}
                        {content.youMoved}:{" "}
                        <span className={styles.accent}>{moveLabel(item.move)}</span>
                      </li>
                    ))}
                  </ol>
                </>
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
