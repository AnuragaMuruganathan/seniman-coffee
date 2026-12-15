"use client";
import { useEffect, useState } from "react";
import { studios } from "@/lib/content";
import SlatImage from "./SlatImage";

export default function Studios() {
  const [on, setOn] = useState(0);
  // the open studio is shareable: /?studio=renon#studios
  useEffect(() => {
    const i = studios.findIndex((s) => s.id === new URLSearchParams(location.search).get("studio"));
    if (i > 0) setOn(i);
  }, []);
  const set = (i: number) => {
    setOn(i);
    const u = new URL(location.href);
    u.searchParams.set("studio", studios[i].id);
    history.replaceState(history.state, "", u);
  };
  return (
    <section id="studios" className="panel studios">
      <div className="split">
      <SlatImage items={studios} index={on} w={1200} h={900} />
      <div className="copy-col">
        <h2>Five rooms to sit in</h2>
        <p className="lede">Recycled Bar Roker chairs, rustic wooden tables and people who will happily talk about your coffee.</p>
        <ul className="acc">
          {studios.map((s, i) => (
            <li key={s.id} className={i === on ? "open" : ""}>
              <h3>
                <button type="button" aria-expanded={i === on} aria-controls={`st-${s.id}`} onClick={() => set(i)}>
                  {s.name}
                </button>
              </h3>
              <div className="acc-body" id={`st-${s.id}`} inert={i !== on}>
                <div>
                  <p>{s.note}</p>
                  <p className="meta">
                    {s.address}
                    <br />
                    {s.hours}
                  </p>
                  <div className="actions">
                    <a className="btn" href={s.map} target="_blank" rel="noopener" aria-label={`Get directions to Seniman ${s.name}`}>Get directions</a>
                    <a className="btn ghost" href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}><span className="num">{s.phone}</span></a>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      </div>
    </section>
  );
}
