"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { intro } from "./useActive";

const PAINT = ["#a5ced6", "#c9a468", "#0f5a98", "#cf4a22", "", "", "", "", "#b0000c", "#a5ced6", "#c9a468", "#0f5a98"];

export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const all = el.getAnimations({ subtree: true });
    if (!all.length) return setGone(true);
    const turn = all.find((a) => (a as CSSAnimation).animationName === "board-turn");
    const left = Number(turn?.effect?.getTiming().delay ?? 0) - Number(turn?.currentTime ?? 0);
    // the hero wall waits for this moment before it ripples
    intro.open = performance.now() + Math.max(0, left);

    // any input means "let me in": finish quickly instead of making people wait
    const hurry = () => {
      stop();
      intro.open = Math.min(intro.open, performance.now() + Math.max(0, left) / 4);
      all.forEach((a) => a.updatePlaybackRate(4));
    };
    const ev = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const stop = () => ev.forEach((e) => removeEventListener(e, hurry));
    ev.forEach((e) => addEventListener(e, hurry, { passive: true }));
    let live = true;
    Promise.all(all.map((a) => a.finished)).then(() => live && setGone(true), () => {});
    return () => {
      live = false;
      stop();
    };
  }, []);

  if (gone) return null;
  return (
    <div className="intro" ref={root} aria-hidden="true">
      {PAINT.map((c, i) => (
        <div className="board" key={i} style={{ "--i": i, "--d": Math.floor(Math.abs(i - 5.5)), "--k": i - 4, "--c": c } as CSSProperties}>
          {c ? <b /> : <i />}
          <s />
        </div>
      ))}
    </div>
  );
}
