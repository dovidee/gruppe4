"use client";

import { useMemo, useRef, useState } from "react";
import type { Formation, PresentationContent } from "@/presentation/content";
import { PitchCanvas } from "./PitchCanvas";
import {
  drawPitch,
  drawPlayer,
  LINE,
  lineUp,
  metres,
  MUTED,
  type Player,
  type Point,
  positionsAt,
  RED,
  seeded,
  type View,
  WHITE,
  YELLOW,
} from "./pitch";
import styles from "./deck.module.css";

type Props = {
  content: PresentationContent["sim"];
  demoNote: string;
  mine: Formation;
  theirs: Formation;
};

const MATCH_MINUTES = 90;
const SPEEDS = [1, 2, 4, 8];
const EVENT_COUNT = 1700;
// How many teammates a player is linked to, nearest first.
const LINKS = 3;
// A link longer than this, in metres, counts as a long gap.
const LONG_GAP_M = 25;
// How far back the yellow path reaches, in match minutes.
const TRAIL_MINUTES = 6;
// How close the pointer must be to a player to pick them, in pitch units.
const PICK_RADIUS = 7;

type Insight = { nearest: number; longest: number; support: boolean; farthest: boolean };

function nearestTeammates(players: Player[], index: number, count: number) {
  const self = players[index];
  return players
    .map((other, i) => ({ i, distance: metres(self, other) }))
    .filter(({ i }) => i !== index && players[i].mine === self.mine)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, count);
}

export function MatchSim({ content, demoNote, mine, theirs }: Props) {
  const base = useMemo(() => lineUp(mine, theirs), [mine, theirs]);

  // The raw event cloud: one dot where some player stood at some minute.
  const events = useMemo(() => {
    const random = seeded(11);
    return Array.from({ length: EVENT_COUNT }, () => {
      const minute = random() * MATCH_MINUTES;
      const player = positionsAt(base, minute)[Math.floor(random() * base.length)];
      return {
        minute,
        x: player.x + (random() - 0.5) * 5,
        y: player.y + (random() - 0.5) * 5,
      };
    });
  }, [base]);

  // The clock and pointer live in refs because the canvas reads them every
  // frame; the state copies below only drive the controls and the text.
  const minute = useRef(0);
  const lastFrame = useRef<number | null>(null);
  const hovered = useRef<number | null>(null);
  const pinned = useRef<number | null>(null);
  const lastSync = useRef(0);

  const [clock, setClock] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [raw, setRaw] = useState(false);
  const [insight, setInsight] = useState<Insight | null>(null);

  const playingRef = useRef(playing);
  const speedRef = useRef(speed);
  playingRef.current = playing;
  speedRef.current = speed;

  const onPoint = (point: Point | null, kind: "move" | "tap") => {
    let found: number | null = null;
    if (point) {
      const now = positionsAt(base, minute.current);
      let best = PICK_RADIUS;
      now.forEach((player, i) => {
        const distance = Math.hypot(player.x - point.x, player.y - point.y);
        if (distance < best) {
          best = distance;
          found = i;
        }
      });
    }
    if (kind === "tap") {
      pinned.current = found;
    } else {
      hovered.current = found;
    }
  };

  const draw = (ctx: CanvasRenderingContext2D, view: View, now: number) => {
    if (playingRef.current && lastFrame.current !== null) {
      // One second of real time is one minute of the match.
      minute.current += ((now - lastFrame.current) / 1000) * speedRef.current;
      if (minute.current >= MATCH_MINUTES) {
        minute.current = MATCH_MINUTES;
        setPlaying(false);
      }
    }
    lastFrame.current = now;

    const players = positionsAt(base, minute.current);
    const selected = hovered.current ?? pinned.current;

    drawPitch(ctx, view);

    if (raw) {
      ctx.fillStyle = MUTED;
      ctx.globalAlpha = 0.55;
      for (const event of events) {
        if (event.minute <= minute.current) {
          const [px, py] = view.toPx(event);
          ctx.fillRect(px - 1, py - 1, 2, 2);
        }
      }
      ctx.globalAlpha = 1;
    } else {
      // The shape of each team: every player joined to the nearest two.
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      players.forEach((player, i) => {
        for (const link of nearestTeammates(players, i, 2)) {
          const [ax, ay] = view.toPx(player);
          const [bx, by] = view.toPx(players[link.i]);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      });
    }

    let next: Insight | null = null;
    if (selected !== null) {
      const self = players[selected];
      const links = nearestTeammates(players, selected, LINKS);

      // The path this player has walked, off the ball.
      ctx.strokeStyle = "rgba(255, 210, 0, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const from = Math.max(0, minute.current - TRAIL_MINUTES);
      for (let t = from; t <= minute.current; t += 0.1) {
        const [px, py] = view.toPx(positionsAt(base, t)[selected]);
        if (t === from) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      ctx.strokeStyle = YELLOW;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      for (const link of links) {
        const [ax, ay] = view.toPx(self);
        const [bx, by] = view.toPx(players[link.i]);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }

      const team = players.filter((player) => player.mine === self.mine && player.role !== "gk");
      const centre = {
        x: team.reduce((sum, player) => sum + player.x, 0) / team.length,
        y: team.reduce((sum, player) => sum + player.y, 0) / team.length,
      };
      const fromCentre = (player: Point) => metres(player, centre);
      const forward = self.mine ? 1 : -1;
      next = {
        nearest: links[0].distance,
        longest: links[links.length - 1].distance,
        support: links.some((link) => (self.y - players[link.i].y) * forward > 4),
        farthest:
          self.role !== "gk" && team.every((player) => fromCentre(player) <= fromCentre(self)),
      };
    }

    players.forEach((player, i) => {
      const colour = player.mine ? WHITE : RED;
      ctx.globalAlpha = raw && i !== selected ? 0.5 : 1;
      drawPlayer(ctx, view, player, i === selected ? YELLOW : colour, i === selected ? 1.9 : 1.5);
    });
    ctx.globalAlpha = 1;

    // The text beside the pitch only needs refreshing a few times a second.
    if (now - lastSync.current > 200) {
      lastSync.current = now;
      setClock(minute.current);
      setInsight(next);
    }
  };

  const finished = clock >= MATCH_MINUTES;
  const play = () => {
    if (finished) {
      minute.current = 0;
    }
    setStarted(true);
    setPlaying(true);
  };

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>
      <p className={styles.text}>{content.intro}</p>

      <div className={styles.split}>
        <div className={styles.stack}>
          <div className={styles.controls}>
            <span className={styles.clock}>{Math.floor(clock)}'</span>
            {playing ? (
              <button type="button" className={styles.button} onClick={() => setPlaying(false)}>
                {content.pause}
              </button>
            ) : (
              <button type="button" className={styles.button} onClick={play}>
                {finished ? content.again : started ? content.resume : content.start}
              </button>
            )}
          </div>

          <div className={styles.controls}>
            <span className={styles.note}>{content.speed}</span>
            {SPEEDS.map((value) => (
              <button
                key={value}
                type="button"
                className={styles.chip}
                aria-pressed={speed === value}
                onClick={() => setSpeed(value)}
              >
                ×{value}
              </button>
            ))}
            <input
              className={styles.scrub}
              type="range"
              min={0}
              max={MATCH_MINUTES}
              step={0.5}
              value={clock}
              aria-label={content.speed}
              onChange={(event) => {
                minute.current = Number(event.target.value);
                setClock(minute.current);
                setStarted(true);
              }}
            />
          </div>

          <div className={styles.chips}>
            <button
              type="button"
              className={styles.chip}
              aria-pressed={raw}
              onClick={() => setRaw(true)}
            >
              {content.modeRaw}
            </button>
            <button
              type="button"
              className={styles.chip}
              aria-pressed={!raw}
              onClick={() => setRaw(false)}
            >
              {content.modeKey}
            </button>
          </div>

          <div className={styles.panel}>
            {insight ? (
              <ul className={styles.insight}>
                <li>
                  {content.nearest}: <b>{Math.round(insight.nearest)} m</b>
                </li>
                <li>
                  {content.longest}: <b>{Math.round(insight.longest)} m</b>
                  {insight.longest > LONG_GAP_M && (
                    <span className={styles.accent}> {content.longGap}</span>
                  )}
                </li>
                <li>
                  {content.support}:{" "}
                  <b>{insight.support ? content.supportYes : content.supportNo}</b>
                </li>
                {insight.farthest && <li className={styles.accent}>{content.farthest}</li>}
                <li className={styles.note}>{content.path}</li>
              </ul>
            ) : (
              <p className={`${styles.insight} ${styles.text}`}>{content.hint}</p>
            )}
          </div>

          <div className={styles.grid2}>
            {content.stats.map((stat) => (
              <div key={stat.text}>
                <p className={styles.strong}>{stat.value}</p>
                <p className={styles.tileText}>{stat.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={`${styles.stack} ${styles.pitchFirst}`}>
          <PitchCanvas draw={draw} onPoint={onPoint} label={content.title} />
          <div className={styles.legend}>
            <span>
              <i className={styles.dot} style={{ background: WHITE }} />
              {content.you}: {mine.name}
            </span>
            <span>
              <i className={styles.dot} style={{ background: RED }} />
              {content.them}: {theirs.name}
            </span>
            <span>{demoNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
