"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import GLBoundary from "./GLBoundary";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { canWebGL, reduced, useActive, useAwake } from "./useActive";

const BeanScene = dynamic(() => import("./BeanScene"), { ssr: false });

const STAGES = [
  { t: "Green", d: "Cherry from Bali, East Java and Sumatra is processed by our sister company, Karana. Skilled hands sort every lot before it reaches the roast room." },
  { t: "Into the drum", d: "The beans tumble, dry out and turn from grey-green to straw yellow. The room starts to smell of bread." },
  { t: "First crack", d: "Each bean swells and pops. From here the roaster shapes the flavour by ear, by eye and by nose." },
  { t: "Cooled and cupped", d: "Weekly cupping sessions help us control quality and deliver the best flavour in every cup." },
];
const TONES = ["#b4d3d8", "#dcc48f", "#e3a55b", "#eef0ee"];

export default function Roast() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const { active, seen } = useActive(root, "90% 0px");
  const [gl, setGl] = useState(false);
  const [still, setStill] = useState(false);
  const { awake } = useAwake();

  useEffect(() => {
    if (!canWebGL()) return setStill(true);
    setGl(true);
    if (reduced()) {
      progress.current = 0.95;
      setStill(true);
      return;
    }
    root.current!.dataset.live = "";
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top 71px", end: "bottom bottom", scrub: true, onUpdate: (s) => (progress.current = s.progress) },
      });
      const items = gsap.utils.toArray<HTMLElement>(".stage");
      items.forEach((el, i) => {
        const at = i * 0.25;
        if (i) {
          tl.fromTo(el, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: "power2.out" }, at);
          tl.to(".roast-stick", { backgroundColor: TONES[i], duration: 0.12 }, at - 0.06);
        }
        if (i < items.length - 1) tl.to(el, { autoAlpha: 0, y: -46, duration: 0.05, ease: "power2.in" }, at + 0.2);
      });
      tl.fromTo(".roast-bar i", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
    }, root);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  return (
    <section id="roast" className={`roast${still ? " still" : ""}`} ref={root} aria-labelledby="roast-h">
      <div className="roast-stick">
        <div className="roast-gl" aria-hidden="true">{gl && seen && <GLBoundary onFail={() => {}}><BeanScene progress={progress} active={active && awake} /></GLBoundary>}</div>
        <div className="wrap roast-copy">
          <h2 id="roast-h">What happens to a bean</h2>
          <ol className="stages">
            {STAGES.map((s) => (
              <li className="stage" key={s.t}>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="roast-bar" aria-hidden="true"><i /></div>
        </div>
      </div>
    </section>
  );
}
