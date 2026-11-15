"use client";

import { useEffect, useRef } from "react";
import { createView, type Point, type View } from "./pitch";
import styles from "./deck.module.css";

type Props = {
  // Called every frame. `now` is the time in milliseconds.
  draw: (ctx: CanvasRenderingContext2D, view: View, now: number) => void;
  // Pointer position in pitch units, or null when the pointer leaves.
  onPoint?: (point: Point | null, kind: "move" | "tap") => void;
  label: string;
};

// A canvas sized to its box, sharp on any screen, redrawn every frame. The
// caller keeps its own state and only supplies what to draw.
export function PitchCanvas({ draw, onPoint, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const pointRef = useRef(onPoint);
  drawRef.current = draw;
  pointRef.current = onPoint;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }

    let width = 0;
    let height = 0;
    let view = createView(1, 1);
    let frame = 0;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      view = createView(width, height);
    };

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      if (width > 0 && height > 0) {
        drawRef.current(ctx, view, now);
      }
      frame = requestAnimationFrame(tick);
    };

    const point = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return view.fromPx(event.clientX - box.left, event.clientY - box.top);
    };
    const onMove = (event: PointerEvent) => {
      // A finger has no hover: touch selects on tap instead.
      if (event.pointerType === "mouse") {
        pointRef.current?.(point(event), "move");
      }
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        pointRef.current?.(null, "move");
      }
    };
    const onDown = (event: PointerEvent) => pointRef.current?.(point(event), "tap");

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = requestAnimationFrame(tick);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={ref} className={styles.pitch} role="img" aria-label={label} />;
}
