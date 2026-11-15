"use client";

import { useEffect, useRef } from "react";
import { KICK_FPS, KICK_FRAMES, KICK_JOINTS, type KickJoint } from "./kickMotion";
import styles from "./stage.module.css";

// Colours from the IK Start palette: yellow ball, grey player. The far arm and
// leg sit one step darker so the two legs read apart mid-stride.
const YELLOW = "#FFD200";
const GROUND = "#2B2B2B";
// As [red, green, blue], because the player fades by moving towards the
// background colour. Fading with opacity would show every overlapping joint.
const BACKGROUND = [13, 13, 13] as const;
const GREY = [76, 76, 76] as const;
const GREY_FAR = [58, 58, 58] as const;

// All sizes below are in the motion data's unit (a tenth of a mocap unit; the
// player stands about 275 tall).
const FIGURE_HEIGHT = 275;
// Horizontal room the run-up and follow-through need, and how far right of the
// data's origin the player starts (including an outstretched arm).
const ACTION_WIDTH = 600;
const RIGHT_EXTENT = 430;
const HEAD_RADIUS = 20;
const BALL_RADIUS = 21;
// Where the ball waits. The recorded foot arrives here at IMPACT_AT.
const BALL_X = -65;

const MOTION_SECONDS = (KICK_FRAMES.length - 1) / KICK_FPS;
const IMPACT_AT = 1.07;
const BALL_FLIGHT = 0.85;
const FADE_IN = 0.25;
const FADE_OUT_AT = 1.95;
const FADE_OUT = 0.35;
const LOOP_SECONDS = 2.7;
// The frame shown when the visitor has asked for reduced motion: leg drawn back.
const STILL_AT = 0.92;

// [from, to, radius at from, radius at to]
type Limb = readonly [KickJoint, KickJoint, number, number];

const TRUNK: readonly Limb[] = [
  ["hips", "spine", 19, 20],
  ["spine", "chest", 20, 21],
  ["chest", "neck", 21, 10],
  ["neck", "head", 9, 9],
  ["nearHip", "farHip", 15, 15],
  ["nearShoulder", "farShoulder", 10, 10],
];
const NEAR_LEG: readonly Limb[] = [
  ["nearHip", "nearKnee", 15, 10.5],
  ["nearKnee", "nearAnkle", 10.5, 7],
  ["nearAnkle", "nearToe", 7, 6],
  ["nearToe", "nearToeEnd", 6, 4.5],
];
const FAR_LEG: readonly Limb[] = [
  ["farHip", "farKnee", 15, 10.5],
  ["farKnee", "farAnkle", 10.5, 7],
  ["farAnkle", "farToe", 7, 6],
  ["farToe", "farToeEnd", 6, 4.5],
];
const NEAR_ARM: readonly Limb[] = [
  ["nearShoulder", "nearElbow", 8.5, 7],
  ["nearElbow", "nearWrist", 7, 5],
  ["nearWrist", "nearHandEnd", 5.5, 4.5],
];
const FAR_ARM: readonly Limb[] = [
  ["farShoulder", "farElbow", 8.5, 7],
  ["farElbow", "farWrist", 7, 5],
  ["farWrist", "farHandEnd", 5.5, 4.5],
];

const OFFSET = Object.fromEntries(KICK_JOINTS.map((name, i) => [name, i * 2])) as Record<
  KickJoint,
  number
>;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function faded(colour: readonly number[], amount: number) {
  const channel = (i: number) => Math.round(BACKGROUND[i] + (colour[i] - BACKGROUND[i]) * amount);
  return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
}

function drawScene(ctx: CanvasRenderingContext2D, width: number, height: number, t: number) {
  ctx.clearRect(0, 0, width, height);
  if (width === 0 || height === 0) {
    return;
  }

  // Fit the player to the canvas height, but never let the action take more
  // than part of the width, so the ball has ground to cross on a phone.
  const scale = Math.min((height * 0.86) / FIGURE_HEIGHT, (width * 0.62) / ACTION_WIDTH);
  const groundY = height - 1;
  const originX = width - RIGHT_EXTENT * scale - 12;
  const toX = (x: number) => originX + x * scale;
  const toY = (y: number) => groundY - y * scale;

  ctx.fillStyle = GROUND;
  ctx.fillRect(0, groundY, width, 1);

  // Pose: the two recorded frames either side of t, blended.
  const position = clamp01(t / MOTION_SECONDS) * (KICK_FRAMES.length - 1);
  const index = Math.min(Math.floor(position), KICK_FRAMES.length - 2);
  const blend = position - index;
  const from = KICK_FRAMES[index];
  const to = KICK_FRAMES[index + 1];
  const at = (joint: KickJoint): [number, number] => {
    const o = OFFSET[joint];
    return [
      toX(from[o] + (to[o] - from[o]) * blend),
      toY(from[o + 1] + (to[o + 1] - from[o + 1]) * blend),
    ];
  };

  // A limb is two circles joined by their outer edges, so it tapers and the
  // joints stay closed whatever the angle.
  const drawLimbs = (limbs: readonly Limb[]) => {
    for (const [a, b, radiusA, radiusB] of limbs) {
      const [ax, ay] = at(a);
      const [bx, by] = at(b);
      const ra = radiusA * scale;
      const rb = radiusB * scale;
      const length = Math.hypot(bx - ax, by - ay) || 1;
      const nx = -(by - ay) / length;
      const ny = (bx - ax) / length;
      ctx.beginPath();
      ctx.moveTo(ax + nx * ra, ay + ny * ra);
      ctx.lineTo(bx + nx * rb, by + ny * rb);
      ctx.lineTo(bx - nx * rb, by - ny * rb);
      ctx.lineTo(ax - nx * ra, ay - ny * ra);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ax, ay, ra, 0, Math.PI * 2);
      ctx.arc(bx, by, rb, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const fade = clamp01(t / FADE_IN) * (1 - clamp01((t - FADE_OUT_AT) / FADE_OUT));

  ctx.fillStyle = faded(GREY_FAR, fade);
  drawLimbs(FAR_ARM);
  drawLimbs(FAR_LEG);

  ctx.fillStyle = faded(GREY, fade);
  // Fills the chest when the shoulders turn towards the viewer.
  ctx.beginPath();
  ctx.moveTo(...at("nearShoulder"));
  ctx.lineTo(...at("farShoulder"));
  ctx.lineTo(...at("farHip"));
  ctx.lineTo(...at("nearHip"));
  ctx.closePath();
  ctx.fill();
  drawLimbs(TRUNK);
  const [headX, headY] = at("headTop");
  ctx.beginPath();
  ctx.arc(headX, headY, HEAD_RADIUS * scale, 0, Math.PI * 2);
  ctx.fill();
  drawLimbs(NEAR_LEG);
  drawLimbs(NEAR_ARM);

  // Ball: waits on the ground, then leaves along it when the foot arrives.
  const radius = BALL_RADIUS * scale;
  const restX = toX(BALL_X);
  const ballY = groundY - radius;
  const flight = (t - IMPACT_AT) / BALL_FLIGHT;

  ctx.fillStyle = YELLOW;
  if (flight <= 0) {
    ctx.globalAlpha = clamp01(t / FADE_IN);
    ctx.beginPath();
    ctx.arc(restX, ballY, radius, 0, Math.PI * 2);
    ctx.fill();
  } else if (flight < 1) {
    // Starts fast and loses a little speed, like a ball along grass.
    const distance = restX + radius * 6;
    const ballX = restX - distance * flight * (1.25 - 0.25 * flight);
    const speed = (distance * (1.25 - 0.5 * flight)) / BALL_FLIGHT;
    const trail = speed * 0.09;

    const gradient = ctx.createLinearGradient(ballX, 0, ballX + trail, 0);
    gradient.addColorStop(0, "rgba(255, 210, 0, 0.45)");
    gradient.addColorStop(1, "rgba(255, 210, 0, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(ballX, ballY - radius * 0.85);
    ctx.lineTo(ballX + trail, ballY);
    ctx.lineTo(ballX, ballY + radius * 0.85);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = YELLOW;
    ctx.beginPath();
    ctx.arc(ballX, ballY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Loading animation along the bottom edge: a player strikes a ball from right
// to left. The movement is a real recorded kick (see kickMotion.ts), not
// keyframes made up here.
export function LoadingPitch() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let startedAt: number | null = null;

    const resize = () => {
      // Backing store in device pixels, drawing in CSS pixels: sharp on any screen.
      const ratio = window.devicePixelRatio || 1;
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (reduceMotion) {
        drawScene(ctx, width, height, STILL_AT);
      }
    };

    const tick = (now: number) => {
      startedAt ??= now;
      drawScene(ctx, width, height, ((now - startedAt) / 1000) % LOOP_SECONDS);
      frame = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!reduceMotion) {
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={styles.pitch} aria-hidden="true" />;
}
