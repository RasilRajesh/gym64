"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { community } from "@/lib/content";
import { business } from "@/lib/config";
import Photo from "@/components/ui/Photo";

/** Start and end of each word, as a fraction of the free row width. Odd rows run the other way. */
const travel = [[0, 0.8], [1, 0.2], [0.15, 1], [0.85, 0]];

export default function Community() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.utils.toArray<HTMLElement>(".c-word").forEach((el, i) => {
        // travel the free width of the row, so each word stays fully readable
        const room = () => Math.max(0, el.parentElement!.clientWidth - el.offsetWidth);
        gsap.fromTo(el, { x: () => room() * travel[i][0] }, {
          x: () => room() * travel[i][1], ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="community" className="scene scene-community bg-midnight" aria-labelledby="community-title">
      <div className="sticky-frame flex flex-col pt-20" data-zone>
        <div className="grid12 items-end pb-4">
          <div data-keepclear className="col-span-12 flex items-end gap-4 md:col-span-8 md:gap-8">
            <span className="numeral !text-[clamp(4rem,9vw,9rem)]" aria-hidden="true">06</span>
            <h2 id="community-title" className="display text-[clamp(2.25rem,5vw,5rem)]">More than<br />a workout</h2>
          </div>
          <div className="slot col-span-12 h-[13svh] md:col-span-4 md:h-[17svh]" data-slot data-rx="0.35" data-ry="-0.6" data-rz="0.12" data-key="#ffffff" data-power="2.6" data-rim="2.5" />
        </div>
        <ul className="flex min-h-0 flex-1 flex-col">
          {business.values.map((v, i) => {
            const shot = community[i % community.length];
            return (
              <li key={v} className="relative flex min-h-[18svh] flex-1 items-center overflow-hidden border-t border-[var(--rule)]">
                <Photo src={shot.image} alt={shot.alt} sizes="(min-width: 768px) 100vw, 250vw" className="object-cover opacity-90" position={shot.position} />
                <div className="absolute inset-0 bg-midnight/45" />
                <div className="relative mx-[var(--gutter)] w-full">
                  <p data-keepclear className="c-word display w-max text-[min(14.5vw,15svh)] [text-shadow:0_2px_30px_rgb(11_16_38/0.9)]">{v}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
