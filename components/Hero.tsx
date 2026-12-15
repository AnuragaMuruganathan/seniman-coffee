"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import GLBoundary from "./GLBoundary";
import { shop } from "@/lib/content";
import { canWebGL, reduced, useActive, useAwake, whenIdle } from "./useActive";

const WallScene = dynamic(() => import("./WallScene"), { ssr: false });
const WORDS = ["Imagine", "you", "know", "what", "you’re", "doing"];
const LINES = [
  "Seniman is the original specialty coffee and design studio, with five rooms to sit in across Bali and Surabaya.",
  "It starts here: cherry from Bali, East Java and Sumatra, dried slowly and turned by hand.",
  "It ends here: a careful cup, poured by someone who enjoys the job.",
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const { active } = useActive(root);
  const [gl, setGl] = useState(false);
  const [ready, setReady] = useState(false);
  const [face, setFace] = useState(0);
  const { awake, poke } = useAwake();
  const wake = useRef(poke);
  const onReady = useCallback(() => {
    wake.current();
    setReady(true);
  }, []);

  const onFail = useCallback(() => {
    delete root.current!.dataset.live;
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    if (reduced() || !canWebGL()) return;
    root.current!.dataset.live = "";
    const cancel = whenIdle(() => setGl(true));
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => {
        progress.current = s.progress;
        setFace(s.progress < 0.28 ? 0 : s.progress < 0.74 ? 1 : 2);
      },
    });
    ScrollTrigger.refresh();
    return () => {
      cancel();
      st.kill();
    };
  }, []);

  const line = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (face === 0 && !ready) return;
    const tw = gsap.fromTo(line.current, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out" });
    return () => void tw.kill();
  }, [face, ready]);

  return (
    <section id="top" className="hero" ref={root} aria-label="Introduction">
      <div className="hero-stick">
        <div className="wall" ref={wall}>
          <h1>
            {WORDS.map((w, i) => (
              <span key={i}>
                <span data-word>{w}</span>{" "}
              </span>
            ))}
          </h1>
          <div className={`wall-gl${ready ? " on" : ""}`} aria-hidden="true">
            {gl && <GLBoundary onFail={onFail}><WallScene host={wall} progress={progress} onReady={onReady} active={active && (awake || !ready)} /></GLBoundary>}
          </div>
        </div>
        <div className="hero-foot">
          <p ref={line}>{LINES[face]}</p>
          <div className="actions">
            <a className="btn" href="#studios">Find a studio</a>
            <a className="btn ghost" href={shop.world} target="_blank" rel="noopener">Shop coffee</a>
          </div>
        </div>
      </div>
    </section>
  );
}
