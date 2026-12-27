"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { business } from "@/lib/config";

export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.fromTo(".wordmark-inner", { yPercent: 100 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".wordmark", start: "top bottom", end: "bottom bottom", scrub: true } });
    });
  }, { scope: root });

  return (
    <footer ref={root} id="contact" className="scene overflow-hidden border-t border-[var(--rule)] bg-midnight" data-zone aria-labelledby="contact-title">
      <div className="grid12 gap-y-12 py-24">
        <div className="col-span-12 md:col-span-5">
          <span className="numeral !text-[clamp(5rem,9vw,9rem)] block" aria-hidden="true">08</span>
          <h2 id="contact-title" data-keepclear className="display mt-4 w-fit text-[clamp(3rem,6vw,6rem)]">Cool down.<br />Get in touch.</h2>
          <p data-keepclear className="mt-6 w-fit text-mist">{business.contactNote}</p>
          <dl data-keepclear className="mt-8 max-w-sm border-t border-[var(--rule)]">
            {[["Phone", business.phone], ["Email", business.email], ["Opening hours", business.openingHours], ["Instagram", business.instagram]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-[var(--rule)] py-4">
                <dt className="label text-mist">{k}</dt><dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="col-span-12 flex flex-col gap-6 md:col-span-6 md:col-start-7">
          <div className="slot h-36 md:h-44" data-slot data-rx="0.3" data-ry="-0.45" data-rz="0.05" data-key="#ffd2ad" data-power="1.1" data-rim="1.6" />
          <div className="location-grid clip relative aspect-[4/3] bg-panel" role="img" aria-label="Abstract location panel. Location coming soon.">
            <span className="pulse absolute left-[62%] top-[42%] size-3 rounded-full bg-ember" />
            <span className="absolute left-0 right-0 top-[calc(42%+6px)] h-px bg-ember/25" />
            <span className="absolute bottom-0 top-0 left-[calc(62%+6px)] w-px bg-ember/25" />
            <p className="label absolute bottom-4 left-4 bg-panel px-2 py-1 text-mist">{business.location}</p>
          </div>
        </div>
      </div>
      <div className="wordmark overflow-hidden" aria-hidden="true">
        <p className="wordmark-inner display text-center text-[34vw] leading-[0.9]">{business.name}</p>
      </div>
      <div className="label flex flex-col gap-2 border-t border-[var(--rule)] px-[var(--gutter)] py-6 text-mist md:flex-row md:justify-between">
        <p>{business.name}</p>
        <p>{business.imageNote}</p>
        <a href="#top" className="flex min-h-11 items-center text-bone hover:text-ember md:min-h-0">Back to top</a>
      </div>
    </footer>
  );
}
