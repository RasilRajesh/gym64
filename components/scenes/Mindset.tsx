"use client";
import { useRef } from "react";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { stage } from "@/lib/stage";
import { pillars, mindsetImage } from "@/lib/content";
import Photo from "@/components/ui/Photo";

const lines = ["Not just a gym.", "A different mindset."];

export default function Mindset() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      // the scene opens in place through the gap left by the parting hero title
      const reveal = { trigger: root.current, start: "top 55%", end: "top top", scrub: true, invalidateOnRefresh: true };
      gsap.fromTo(".sticky-frame", { y: () => -innerHeight * 0.55, clipPath: "inset(0 50% 0 50%)" }, { y: 0, clipPath: "inset(0 0% 0 0%)", ease: "none", scrollTrigger: reveal });
      gsap.fromTo("[data-keepclear]", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { ...reveal, start: "top 22%" } });
      gsap.fromTo(".photo", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", ease: "none", scrollTrigger: { trigger: root.current, start: "top 62%", end: "top top", scrub: true } });
      gsap.fromTo(".photo-img", { scale: 1.2, yPercent: 4 }, { scale: 1, yPercent: -3, ease: "none", scrollTrigger: { trigger: root.current, start: "top 62%", end: "bottom bottom", scrub: true } });
      gsap.fromTo(".word", { color: "#988e7c" }, {
        color: "#0b1026", ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: root.current, start: "top 10%", end: "42% top", scrub: true },
      });
      // separate, hold with labels, reassemble
      const state = { e: 0 };
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true },
        onUpdate: () => { stage.explode = state.e; },
      })
        .to(state, { e: 0, duration: 0.2 })
        .to(state, { e: 1, duration: 0.25 })
        .to(state, { e: 1, duration: 0.35 })
        .to(state, { e: 0, duration: 0.2 });
    });
  }, { scope: root });

  return (
    <section ref={root} id="mindset" className="scene scene-mindset on-bone bg-bone text-midnight" aria-labelledby="mindset-title" data-zone>
      <div className="sticky-frame flex flex-col bg-[radial-gradient(90%_90%_at_70%_42%,#fbf7ef,var(--color-bone))] px-[var(--gutter)] lg:grid lg:grid-cols-12 lg:content-center lg:gap-x-8">
        <span className="numeral absolute bottom-6 left-[var(--gutter)] hidden lg:block" aria-hidden="true">02</span>
        <div className="shrink-0 pt-24 lg:col-span-5 lg:self-center lg:pt-0">
          <h2 id="mindset-title" data-keepclear className="display w-fit text-[clamp(2.75rem,5.4vw,6.5rem)]">
            {lines.map((line) => (
              <span key={line} className="block">
                {line.split(" ").map((w, i) => <span key={i}><span className="word inline-block">{w}</span>{" "}</span>)}
              </span>
            ))}
          </h2>
          <p data-keepclear className="mt-6 max-w-md text-midnight/70">GYM64 is a fitness destination built around strength, movement, performance and a supportive training environment. Sixty-four minutes under load starts in your head. Four habits carry you through it.</p>
          <ul data-keepclear className="label mt-6 hidden gap-x-6 gap-y-2 text-midnight/70 motion-reduce:flex motion-reduce:flex-wrap">
            {pillars.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <p className="sr-only">The four pillars are {pillars.join(", ")}.</p>
        </div>
        <div className="relative my-4 min-h-[30svh] flex-1 lg:absolute lg:bottom-[5svh] lg:left-[46%] lg:right-[var(--gutter)] lg:top-[10svh] lg:my-0">
          <div className="photo clip absolute inset-0 overflow-hidden motion-reduce:relative motion-reduce:aspect-[4/5] lg:motion-reduce:h-full">
            <div className="photo-img absolute inset-0">
              <Photo src={mindsetImage} alt="Athlete gripping a loaded barbell, chalk on hands" sizes="(min-width: 1024px) 52vw, 100vw" className="object-cover" position="50% 35%" />
            </div>
          </div>
          <div className="slot absolute inset-[3%] motion-reduce:hidden" data-slot data-rx="0.25" data-ry="-0.35" data-rz="0.5" data-rz-narrow="1.45" data-key="#ffd6b0" data-power="1.5" data-rim="3.2" />
        </div>
      </div>
    </section>
  );
}
