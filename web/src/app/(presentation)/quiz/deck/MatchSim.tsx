"use client";

import { useMemo, useRef, useState } from "react";
import type { Formation, PresentationContent } from "@/presentation/content";
import { PitchCanvas } from "./PitchCanvas";
import {
  ballAt,
  drawBall,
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

type Content = PresentationContent["sim"];
type Props = { content: Content; demoNote: string; mine: Formation; theirs: Formation };
type Mode = "raw" | "key" | "ai";
type OffBall = keyof Content["states"];
type Reason = keyof Content["reasons"];

const MATCH_MINUTES = 90;
const SPEEDS = [1, 2, 4, 8];
const EVENT_COUNT = 1700;
const TRAIL_MINUTES = 6;
// How close the pointer must be to a player to pick them, in pitch units.
const PICK_RADIUS = 7;
// Thresholds for what a player is doing off the ball.
const PRESSURE_M = 8;
const DRAWS_M = 10;
const OPEN_SPACE_M = 12;
const RUN_UNITS = 1.1;
// An opponent this close to the line of a pass blocks it, in pitch units.
const LANE_WIDTH = 2.6;
// How often the AI path is recomputed, in match minutes, so it does not flicker.
const CHAIN_STEP = 0.5;

// Each player's own numbers: made up, but fixed for everyone who opens the page.
type Profile = { pass: number; scan: number; speed: number; duels: number };

type Reading = {
  space: number;
  pressure: number;
  draws: number;
  teammate: number;
  lane: "open" | "blocked" | "none";
  state: OffBall;
};

type Selected = { number: number; role: Player["role"]; reading: Reading; profile: Profile };
type Link = { number: number; role: Player["role"]; reason: Reason };

function distanceToSegment(point: Point, a: Point, b: Point) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.min(
    1,
    Math.max(0, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1)),
  );
  return Math.hypot(point.x - (a.x + dx * t), point.y - (a.y + dy * t));
}

function read(
  players: Player[],
  earlier: Player[],
  index: number,
  carrier: number | null,
): Reading {
  const self = players[index];
  const forward = self.mine ? 1 : -1;
  const others = players.filter((player) => player.mine !== self.mine);
  const gaps = others.map((other) => metres(self, other));
  const space = Math.min(...gaps);
  const draws = gaps.filter((gap) => gap <= DRAWS_M).length;
  const teammate = Math.min(
    ...players.filter((p, i) => p.mine === self.mine && i !== index).map((p) => metres(self, p)),
  );
  const running = (self.y - earlier[index].y) * forward > RUN_UNITS;

  let lane: Reading["lane"] = "none";
  if (carrier !== null && carrier !== index && players[carrier].mine === self.mine) {
    const blocked = others.some((o) => distanceToSegment(o, players[carrier], self) < LANE_WIDTH);
    lane = blocked ? "blocked" : "open";
  }

  let state: OffBall = "holds";
  if (carrier === index) {
    state = "ball";
  } else if (running) {
    state = "run";
  } else if (draws >= 2) {
    state = "draws";
  } else if (space >= OPEN_SPACE_M) {
    state = "open";
  }

  return {
    space,
    pressure: gaps.filter((gap) => gap <= PRESSURE_M).length,
    draws,
    teammate,
    lane,
    state,
  };
}

// The one path the AI follows: from the keeper to the player furthest forward,
// through the teammates worth most right now. Each player is scored on space,
// their own passing and scanning, and what they are doing off the ball; a link
// costs more when it is long or when an opponent stands in the passing lane.
function findChain(
  players: Player[],
  earlier: Player[],
  profiles: Profile[],
  carrier: number | null,
) {
  const mine = players.map((player, i) => ({ player, i })).filter(({ player }) => player.mine);
  mine.sort((a, b) => a.player.y - b.player.y);
  const opponents = players.filter((player) => !player.mine);
  const readings = mine.map(({ i }) => read(players, earlier, i, carrier));

  const worth = mine.map(({ i }, k) => {
    const reading = readings[k];
    const offBall = reading.state === "run" ? 1 : reading.state === "draws" ? 0.8 : 0;
    return (
      0.35 * Math.min(1, reading.space / 15) +
      0.25 * ((profiles[i].pass - 76) / 16) +
      0.2 * ((profiles[i].scan - 2) / 4) +
      0.2 * offBall
    );
  });

  const best = mine.map(() => Number.NEGATIVE_INFINITY);
  const from = mine.map(() => -1);
  best[0] = 0;
  for (let j = 1; j < mine.length; j++) {
    for (let i = 0; i < j; i++) {
      const length = metres(mine[i].player, mine[j].player);
      const blocked = opponents.some(
        (o) => distanceToSegment(o, mine[i].player, mine[j].player) < LANE_WIDTH,
      );
      const value =
        best[i] + worth[j] - 0.45 - Math.max(0, (length - 28) / 20) - (blocked ? 0.35 : 0);
      if (value > best[j]) {
        best[j] = value;
        from[j] = i;
      }
    }
  }

  const chain: number[] = [];
  for (let k = mine.length - 1; k >= 0; k = from[k]) {
    chain.unshift(k);
    if (k === 0) {
      break;
    }
  }

  return chain.map((k, order) => {
    const { i } = mine[k];
    const reading = readings[k];
    let reason: Reason = "pass";
    if (order === 0) {
      reason = "start";
    } else if (reading.state === "run") {
      reason = "run";
    } else if (reading.state === "draws") {
      reason = "draws";
    } else if (reading.space >= OPEN_SPACE_M) {
      reason = "open";
    } else if (order === chain.length - 1) {
      reason = "end";
    } else if (profiles[i].scan >= 4.4) {
      reason = "scan";
    }
    return { index: i, reason };
  });
}

export function MatchSim({ content, demoNote, mine, theirs }: Props) {
  const base = useMemo(() => lineUp(mine, theirs), [mine, theirs]);

  const profiles = useMemo(() => {
    const random = seeded(23);
    return base.map(
      (): Profile => ({
        pass: Math.round(76 + random() * 16),
        scan: Math.round((2 + random() * 4) * 10) / 10,
        speed: Math.round((29 + random() * 6) * 10) / 10,
        duels: Math.round(42 + random() * 24),
      }),
    );
  }, [base]);

  // The raw event cloud: one dot where some player stood at some minute.
  const events = useMemo(() => {
    const random = seeded(11);
    return Array.from({ length: EVENT_COUNT }, () => {
      const minute = random() * MATCH_MINUTES;
      const player = positionsAt(base, minute)[Math.floor(random() * base.length)];
      return { minute, x: player.x + (random() - 0.5) * 5, y: player.y + (random() - 0.5) * 5 };
    });
  }, [base]);

  // The clock and pointer live in refs because the canvas reads them every
  // frame; the state copies below only drive the controls and the text.
  const minute = useRef(0);
  const lastFrame = useRef<number | null>(null);
  const hovered = useRef<number | null>(null);
  const pinned = useRef<number | null>(null);
  const lastSync = useRef(0);
  const chain = useRef<{ at: number; nodes: { index: number; reason: Reason }[] }>({
    at: -1,
    nodes: [],
  });

  const [clock, setClock] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [mode, setMode] = useState<Mode>("key");
  const [selected, setSelected] = useState<Selected | null>(null);
  const [links, setLinks] = useState<Link[]>([]);

  const playingRef = useRef(playing);
  const speedRef = useRef(speed);
  playingRef.current = playing;
  speedRef.current = speed;

  // Shirt numbers run 1-11 within each team.
  const numberOf = (index: number) => (index % 11) + 1;

  const onPoint = (point: Point | null, kind: "move" | "tap") => {
    let found: number | null = null;
    if (point) {
      let best = PICK_RADIUS;
      positionsAt(base, minute.current).forEach((player, i) => {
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
    const earlier = positionsAt(base, Math.max(0, minute.current - 0.15));
    const ball = ballAt(base, players, minute.current);
    const picked = hovered.current ?? pinned.current;

    drawPitch(ctx, view);

    const line = (a: Point, b: Point) => {
      const [ax, ay] = view.toPx(a);
      const [bx, by] = view.toPx(b);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    if (mode === "raw") {
      ctx.fillStyle = MUTED;
      ctx.globalAlpha = 0.55;
      for (const event of events) {
        if (event.minute <= minute.current) {
          const [px, py] = view.toPx(event);
          ctx.fillRect(px - 1, py - 1, 2, 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    if (mode === "key") {
      // The shape of each team: every player joined to the nearest two.
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      players.forEach((player, i) => {
        for (const { j } of players
          .map((other, j) => ({ j, gap: metres(player, other) }))
          .filter(({ j }) => j !== i && players[j].mine === player.mine)
          .sort((a, b) => a.gap - b.gap)
          .slice(0, 2)) {
          line(player, players[j]);
        }
      });
    }

    if (mode === "ai") {
      const bucket = Math.floor(minute.current / CHAIN_STEP);
      if (chain.current.at !== bucket) {
        chain.current = { at: bucket, nodes: findChain(players, earlier, profiles, ball.carrier) };
      }
      ctx.strokeStyle = YELLOW;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      chain.current.nodes.forEach(({ index }, k) => {
        const [px, py] = view.toPx(players[index]);
        if (k === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      });
      ctx.stroke();
    }

    if (picked !== null) {
      // The path this player has walked, off the ball.
      ctx.strokeStyle = "rgba(255, 210, 0, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const start = Math.max(0, minute.current - TRAIL_MINUTES);
      for (let t = start; t <= minute.current; t += 0.1) {
        const [px, py] = view.toPx(positionsAt(base, t)[picked]);
        if (t === start) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      if (mode !== "ai") {
        // Yellow links to the three nearest teammates.
        ctx.strokeStyle = YELLOW;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        const self = players[picked];
        for (const { j } of players
          .map((other, j) => ({ j, gap: metres(self, other) }))
          .filter(({ j }) => j !== picked && players[j].mine === self.mine)
          .sort((a, b) => a.gap - b.gap)
          .slice(0, 3)) {
          line(self, players[j]);
        }
      }
    }

    const onChain = new Set(mode === "ai" ? chain.current.nodes.map((node) => node.index) : []);
    players.forEach((player, i) => {
      const dimmed =
        (mode === "raw" && i !== picked) || (mode === "ai" && !onChain.has(i) && i !== picked);
      ctx.globalAlpha = dimmed ? (player.mine ? 0.55 : 0.3) : 1;
      const highlighted = i === picked || onChain.has(i);
      drawPlayer(
        ctx,
        view,
        player,
        i === picked ? YELLOW : player.mine ? WHITE : RED,
        highlighted ? 1.9 : 1.5,
      );
      if (highlighted && player.mine) {
        const [px, py] = view.toPx(player);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#0D0D0D";
        ctx.font = `700 ${Math.max(9, 2.1 * view.unit)}px Arial, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(numberOf(i)), px, py + 0.5);
      }
    });
    ctx.globalAlpha = 1;
    drawBall(ctx, view, ball.point);

    // The text beside the pitch only needs refreshing a few times a second.
    if (now - lastSync.current > 200) {
      lastSync.current = now;
      setClock(minute.current);
      setSelected(
        picked === null
          ? null
          : {
              number: numberOf(picked),
              role: players[picked].role,
              reading: read(players, earlier, picked, ball.carrier),
              profile: profiles[picked],
            },
      );
      setLinks(
        mode === "ai"
          ? chain.current.nodes.map(({ index, reason }) => ({
              number: numberOf(index),
              role: players[index].role,
              reason,
            }))
          : [],
      );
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
  const current = content.modes.find((item) => item.id === mode) ?? content.modes[0];
  const metre = (value: number) => `${Math.round(value)} m`;

  return (
    <section className={styles.step}>
      <p className={styles.label}>{content.label}</p>
      <h1 className={styles.title}>{content.title}</h1>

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
            {content.modes.map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.chip}
                aria-pressed={mode === item.id}
                onClick={() => setMode(item.id as Mode)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <p className={styles.tileText}>{current.text}</p>

          {mode === "ai" && links.length > 0 && (
            <div className={styles.panel}>
              <p className={styles.compareHead}>{content.chainTitle}</p>
              <ol className={styles.chain}>
                {links.map((link) => (
                  <li key={link.number}>
                    <b>{link.number}</b> {content.roles[link.role]}:{" "}
                    <span className={styles.accent}>{content.reasons[link.reason]}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className={styles.panel}>
            {selected ? (
              <>
                <p className={styles.strong}>
                  {selected.number} {content.roles[selected.role]}:{" "}
                  <span className={styles.accent}>{content.states[selected.reading.state]}</span>
                </p>
                <dl className={styles.facts}>
                  <dt>{content.metrics.space}</dt>
                  <dd>{metre(selected.reading.space)}</dd>
                  <dt>{content.metrics.pressure}</dt>
                  <dd>{selected.reading.pressure}</dd>
                  <dt>{content.metrics.teammate}</dt>
                  <dd>{metre(selected.reading.teammate)}</dd>
                  <dt>{content.metrics.lane}</dt>
                  <dd>
                    {selected.reading.lane === "open"
                      ? content.metrics.laneOpen
                      : selected.reading.lane === "blocked"
                        ? content.metrics.laneBlocked
                        : content.metrics.laneNone}
                  </dd>
                </dl>
                <p className={styles.compareHead}>{content.profile.title}</p>
                <dl className={styles.facts}>
                  <dt>{content.profile.pass}</dt>
                  <dd>{selected.profile.pass} %</dd>
                  <dt>{content.profile.scan}</dt>
                  <dd>
                    {selected.profile.scan.toLocaleString("nb-NO")} {content.profile.scanUnit}
                  </dd>
                  <dt>{content.profile.speed}</dt>
                  <dd>{selected.profile.speed.toLocaleString("nb-NO")} km/t</dd>
                  <dt>{content.profile.duels}</dt>
                  <dd>{selected.profile.duels} %</dd>
                </dl>
              </>
            ) : (
              <p className={styles.text}>{content.hint}</p>
            )}
          </div>
          <p className={styles.note}>{content.research}</p>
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
            <span>
              <i className={styles.dot} style={{ background: YELLOW, width: 7, height: 7 }} />
              {content.ball}
            </span>
            <span>{demoNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
