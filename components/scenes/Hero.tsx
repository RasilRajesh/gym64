"use client";
import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { stage } from "@/lib/stage";
import { business } from "@/lib/config";
import Magnetic from "@/components/ui/Magnetic";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => { stage.hero = s.progress; } },
      });
      tl.to(".part-title", { scale: 1.35 }, 0)
        .to(".part-left", { xPercent: -55 }, 0)
        .to(".part-right", { xPercent: 70 }, 0)
        .to(".part-title", { opacity: 0.18 }, 0)
        .to(".hero-copy", { opacity: 0, y: -60, duration: 0.3 }, 0.2)
        .to(".scroll-cue", { opacity: 0, duration: 0.08 }, 0.02);
    });
  }, { scope: root });

  return (
    <section ref={root} id="top" className="scene scene-hero bg-midnight" aria-labelledby="hero-title">
      <div className="sticky-frame flex flex-col" data-zone>
        <span className="numeral absolute right-[var(--gutter)] top-20 hidden md:block" aria-hidden="true">01</span>
        <div className="glow left-1/2 top-[40%] h-[110vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 md:left-[68%] md:h-[105vmin] md:w-[95vmin]" />
        <h1 id="hero-title" className="part-title display hero-title absolute inset-x-0 top-[17svh] text-center md:top-[9svh]">
          <span className="sr-only">{business.name}</span>
          <span aria-hidden="true" className="part-left inline-block">
            {["G", "Y", "M"].map((c, i) => <span key={c} className="mask"><span className="rise" style={{ "--i": i } as React.CSSProperties}>{c}</span></span>)}
          </span>
          <span aria-hidden="true" className="part-right inline-block">
            {["6", "4"].map((c, i) => <span key={c} className="mask"><span className="rise" style={{ "--i": i + 3 } as React.CSSProperties}>{c}</span></span>)}
          </span>
        </h1>
        <div className="slot absolute left-[5%] right-[5%] top-[21svh] h-[32svh] md:left-[38%] md:right-[4%] md:top-[15svh] md:h-[52svh]" data-slot data-rx="0.3" data-ry="-0.55" data-rz="0.2" data-key="#ffcfa6" data-power="2" data-rim="2.5" data-hero />
        <div className="hero-copy grid12 mt-auto items-end gap-y-5 pb-8 md:pb-12">
          <p data-keepclear className="enter display col-span-12 text-[clamp(1.9rem,3.6vw,3.75rem)] leading-[1.02] md:col-span-6">
            Push your limits.<br />Redefine your strength.
          </p>
          <div className="col-span-12 md:col-span-5 md:col-start-8" style={{ "--i": 1 } as React.CSSProperties}>
            <p data-keepclear className="enter max-w-md text-mist" style={{ "--i": 2 } as React.CSSProperties}>A fitness community built around strength, performance, movement and consistency.</p>
            <div data-keepclear className="enter mt-5 flex w-fit flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
              <Magnetic><a href="#experience" className="btn btn-ember">Explore the gym <ArrowDown size={16} aria-hidden="true" /></a></Magnetic>
              <Magnetic><a href="#contact" className="btn btn-line">Get in touch</a></Magnetic>
            </div>
          </div>
        </div>
        <div className="scroll-cue absolute bottom-8 right-[var(--gutter)] flex flex-col items-center gap-3 md:bottom-12 md:left-[52%] md:right-auto" aria-hidden="true">
          <span className="label text-mist [writing-mode:vertical-rl]">Scroll</span>
          <span className="relative block h-12 w-px overflow-hidden bg-[var(--rule)]"><span className="cue-run absolute inset-x-0 top-0 h-1/2 bg-ember" /></span>
        </div>
      </div>
    </section>
  );
}
