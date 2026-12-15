"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { reduced } from "./useActive";

const N = 9;
type Img = { img: string; alt: string };

/** DOM version of the slat wall: strips turn over to reveal the next photograph. */
export default function SlatImage({ items, index, w, h, className = "" }: { items: Img[]; index: number; w: number; h: number; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef(index);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (shown.current === index) return;
    const el = root.current!;
    const base = el.querySelector<HTMLImageElement>(".base")!;
    const strips = el.querySelector<HTMLElement>(".strips")!;
    const from = items[shown.current].img;
    const to = items[index].img;
    shown.current = index;
    tl.current?.progress(1).kill();
    if (reduced()) return void (base.src = to);
    let dead = false;
    const pre = new Image();
    pre.src = to;
    pre.decode().catch(() => {}).then(() => {
      if (dead) return;
      el.querySelectorAll<HTMLImageElement>(".f img").forEach((i) => (i.src = from));
      el.querySelectorAll<HTMLImageElement>(".b img").forEach((i) => (i.src = to));
      tl.current = gsap
        .timeline({ onComplete: () => void (strips.style.visibility = "hidden") })
        .set(strips, { visibility: "visible" })
        .fromTo(strips.children, { rotateX: 0 }, { rotateX: 180, duration: 0.72, ease: "power3.inOut", stagger: 0.035 })
        .call(() => void (base.src = to), undefined, 0.36)
        .fromTo(base, { opacity: 0 }, { opacity: 1, duration: 0.01 }, ">");
    });
    return () => {
      dead = true;
    };
  }, [index, items]);

  return (
    <div className={`slat ${className}`} ref={root}>
      <img className="base" src={items[0].img} alt={items[index].alt} width={w} height={h} loading="lazy" decoding="async" />
      <div className="strips" aria-hidden="true">
        {Array.from({ length: N }, (_, i) => (
          <div className="strip" key={i} style={{ top: `${(i * 100) / N}%`, height: `${100 / N + 0.1}%` }}>
            {["f", "b"].map((f) => (
              <span className={f} key={f}>
                <img alt="" style={{ height: `${N * 100}%`, top: `${-i * 100}%` }} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
