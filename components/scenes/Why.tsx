"use client";
import { useRef } from "react";
import { ShowerHead, Toilet } from "lucide-react";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { reasons } from "@/lib/content";
import { business } from "@/lib/config";

const facilityIcons = [ShowerHead, Toilet];

const poses = [
  { rx: 0.35, ry: -0.3, rz: -0.35 },
  { rx: 0.1, ry: -0.95, rz: 0.15 },
  { rx: 0.6, ry: 0.5, rz: 0.4 },
  { rx: 0.25, ry: -0.5, rz: -0.15 },
];

/** Panel mood, in order: charcoal, near-black, charcoal, lime. */
const themes = ["panel", "midnight", "panel", "lime"] as const;

export default function Why() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const panels = gsap.utils.toArray<HTMLElement>(".panel");
      panels.slice(0, -1).forEach((p, i) => {
        gsap.to(p.querySelector(".panel-body"), {
          scale: 0.92, opacity: 0.35, ease: "none",
          scrollTrigger: { trigger: panels[i + 1], start: "top bottom", end: "top top", scrub: true },
        });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="why" className="scene bg-midnight" aria-labelledby="why-title">
      <div className="grid12 items-end gap-y-4 py-[14svh]" data-zone>
        <span className="numeral col-span-12 md:col-span-3" aria-hidden="true">05</span>
        <h2 id="why-title" data-keepclear className="display col-span-12 text-[clamp(3rem,8vw,8.5rem)] md:col-span-9">Built different.<br />Train different.</h2>
      </div>
      <div data-stack>
        {reasons.map((r, i) => {
          const theme = themes[i] ?? "panel";
          const lime = theme === "lime";
          return (
            <article
              key={r.title[0]}
              data-zone
              className={`panel h-[100svh] min-h-[560px] overflow-hidden border-t ${
                lime ? "on-lime border-midnight/25 bg-lime text-midnight"
                : theme === "panel" ? "border-[var(--rule)] bg-panel text-bone"
                : "border-[var(--rule)] bg-midnight text-bone"
              }`}
            >
              <div className="panel-body grid12 h-full origin-top grid-rows-[1fr_auto] pb-12 pt-24 lg:grid-rows-1">
                <div className="col-span-12 row-start-2 self-end lg:col-span-7 lg:row-start-1 lg:self-center">
                  <h3 data-keepclear className="display w-fit text-[clamp(2.75rem,7.4vw,8.5rem)]">
                    {r.title.map((part) => <span key={part} className="block">{part}</span>)}
                  </h3>
                  <p data-keepclear className={`mt-6 max-w-md ${lime ? "text-midnight/75" : "text-mist"}`}>{r.line}</p>
                  {i === 0 && (
                    <ul data-keepclear className="label mt-8 flex w-fit gap-6 border-t border-[var(--rule)] pt-4 text-mist">
                      {business.facilities.map((f, n) => {
                        const Icon = facilityIcons[n];
                        return <li key={f} className="flex items-center gap-2">{Icon && <Icon size={16} aria-hidden="true" />}{f}</li>;
                      })}
                    </ul>
                  )}
                </div>
                <div className="slot col-span-12 row-start-1 h-full min-h-0 lg:col-span-5 lg:col-start-8" data-slot data-rx={poses[i].rx} data-ry={poses[i].ry} data-rz={poses[i].rz} data-key="#ffffff" data-power={2 + i * 0.4} data-rim={lime ? 1.5 : 3} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
