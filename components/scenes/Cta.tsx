"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION } from "@/lib/gsap";
import { stage } from "@/lib/stage";
import Magnetic from "@/components/ui/Magnetic";

export default function Cta() {
  const root = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      stage.shake = () => {
        const targets = [body.current, document.getElementById("stage-shake")].filter(Boolean);
        gsap.fromTo(targets, { y: 14 }, { y: 0, duration: 0.45, ease: "elastic.out(1.4, 0.22)", overwrite: "auto" });
      };
      ScrollTrigger.create({
        trigger: root.current, start: "top 48%",
        onEnter: () => { stage.drop = performance.now(); },
        onLeaveBack: () => { stage.drop = 0; },
      });
      gsap.from(".cta-reveal", { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 40%", toggleActions: "play none none reverse" } });
      return () => { stage.shake = null; stage.drop = 0; };
    });
  }, { scope: root });

  return (
    <section ref={root} id="join" className="scene on-ember relative flex min-h-[100svh] flex-col overflow-hidden bg-ember text-midnight" data-zone aria-labelledby="cta-title">
      <span className="numeral absolute left-[var(--gutter)] top-24" aria-hidden="true">07</span>
      <div ref={body} className="flex flex-1 flex-col items-center px-[var(--gutter)] pb-16 pt-24 text-center">
        <div className="slot min-h-[30svh] w-[min(100%,760px)] flex-1" data-slot data-rx="0.22" data-ry="-0.4" data-rz="0" data-key="#ffffff" data-power="1.8" data-rim="2" data-drop />
        <h2 id="cta-title" data-keepclear className="display mt-6 text-[clamp(2.75rem,8.5vw,9rem)]">
          <span className="mask"><span className="cta-reveal inline-block">Your stronger</span></span><br />
          <span className="mask"><span className="cta-reveal inline-block">self starts here</span></span>
        </h2>
        <p data-keepclear className="mt-5 max-w-md text-midnight/75">Take the first step towards your fitness journey.</p>
        <div data-keepclear className="mt-8 flex flex-wrap justify-center gap-4">
          <Magnetic><a href="#contact" className="btn btn-ink !min-h-16 !px-10">Get started</a></Magnetic>
          <Magnetic><a href="#contact" className="btn btn-ghost-ink !min-h-16 !px-10">Contact us</a></Magnetic>
        </div>
      </div>
    </section>
  );
}
