"use client";
import { useState } from "react";
import { chair, wa } from "@/lib/content";
import SlatImage from "./SlatImage";

export default function BarRoker() {
  const [on, set] = useState(0);
  return (
    <section id="bar-roker" className="panel roker">
      <div className="split flip">
        <SlatImage items={chair} index={on} w={1200} h={852} />
        <div className="copy-col">
          <h2>The Bar Roker</h2>
          <p className="lede">Contemporary design that makes you smile. People look twice, laugh out loud, then sit down and rock.</p>
          <ul className="specs">
            {chair.map((c, i) => (
              <li key={c.id}>
                <button type="button" aria-pressed={i === on} onClick={() => set(i)} onPointerEnter={(e) => e.pointerType === "mouse" && set(i)}>
                  <b>{c.label}</b>
                  <span>{c.text}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="actions">
            <a className="btn" href="https://www.senimanshop.com" target="_blank" rel="noopener">Shop the Bar Roker</a>
            <a className="btn ghost mail" href={wa("6281337975036")} target="_blank" rel="noopener">Discuss a cafe interior</a>
          </div>
        </div>
      </div>
    </section>
  );
}
