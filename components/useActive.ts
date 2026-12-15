"use client";
import { useEffect, useState, type RefObject } from "react";

/** True while the element is near the viewport, so WebGL only renders when seen. */
export function useActive(ref: RefObject<HTMLElement | null>, margin = "0px") {
  const [state, set] = useState({ active: false, seen: false });
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => set((s) => ({ active: e.isIntersecting, seen: s.seen || e.isIntersecting })), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
  return state;
}

/** Cheap check only: opening a throwaway context costs a second on some GPUs. */
export const canWebGL = () => typeof WebGL2RenderingContext !== "undefined";
export function whenIdle(fn: () => void) {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(fn, { timeout: 1200 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 200);
  return () => clearTimeout(id);
}
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** When the opening boards start to turn, on the performance.now() clock. */
export const intro = { open: 0 };

/** Ambient motion eases out a few seconds after the last input, then rendering stops entirely. */
const REST = 4600;
let last = 0;
const subs = new Set<() => void>();
export const liveliness = () => {
  const t = (performance.now() - last) / REST;
  return t >= 1 ? 0 : t <= 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
};
export function useAwake() {
  const [awake, set] = useState(true);
  useEffect(() => {
    let id = 0;
    const sleep = () => {
      const left = REST + 300 - (performance.now() - last);
      if (left > 0) id = window.setTimeout(sleep, left);
      else {
        id = 0;
        set(false);
      }
    };
    const poke = () => {
      set(true);
      if (!id) sleep();
    };
    const all = () => {
      last = performance.now();
      subs.forEach((f) => f());
    };
    subs.add(poke);
    all();
    const ev = ["scroll", "pointermove", "resize"] as const;
    ev.forEach((e) => addEventListener(e, all, { passive: true }));
    return () => {
      subs.delete(poke);
      clearTimeout(id);
      ev.forEach((e) => removeEventListener(e, all));
    };
  }, []);
  return { awake, poke: () => { last = performance.now(); subs.forEach((f) => f()); } };
}
