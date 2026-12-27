"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { gallery } from "@/lib/content";

const words = ["Lift", "Move", "Sweat", "Repeat"];
const wordPos = ["top-[17svh] left-[4vw]", "top-[36svh] right-[6vw]", "top-[55svh] left-[12vw]", "top-[74svh] right-[3vw]"];
const layerPos = [
  "left-[6%] w-[44vw] md:w-[24vw] aspect-[3/4]",
  "right-[8%] w-[52vw] md:w-[30vw] aspect-[4/3]",
  "left-[34%] w-[40vw] md:w-[18vw] aspect-square",
  "right-[22%] w-[46vw] md:w-[22vw] aspect-[3/4]",
];
const speeds = [1.9, 2.5, 3.2, 2.2];

export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const narrow = innerWidth < 768;
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });
      tl.fromTo(".expand", { clipPath: narrow ? "inset(32% 18% 32% 18%)" : "inset(31% 37% 31% 37%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.34 }, 0)
        .fromTo(".expand-img", { scale: 1.3 }, { scale: 1, duration: 0.34 }, 0)
        .to(".intro", { opacity: 0, y: -40, duration: 0.1 }, 0.2)
        .to(".shade", { opacity: 0.72, duration: 0.16 }, 0.34)
        .to(".expand-img", { yPercent: -6, scale: 1.08, duration: 0.66 }, 0.34);
      gsap.utils.toArray<HTMLElement>(".layer").forEach((el, i) => {
        tl.fromTo(el, { y: () => innerHeight * (1.05 + i * 0.16) }, { y: () => innerHeight * (1.05 + i * 0.16) - innerHeight * speeds[i], duration: 0.62 }, 0.36);
      });
      gsap.utils.toArray<HTMLElement>(".drift-word").forEach((el, i) => {
        const dir = i % 2 ? -1 : 1;
        tl.fromTo(el, { xPercent: -45 * dir, opacity: 0 }, { opacity: 1, duration: 0.07 }, 0.4 + i * 0.07)
          .to(el, { xPercent: 30 * dir, duration: 0.6 - i * 0.07 }, 0.4 + i * 0.07);
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="experience" className="scene scene-experience" aria-labelledby="experience-title">
      <div className="sticky-frame flex flex-col motion-reduce:gap-4 motion-reduce:px-[var(--gutter)] motion-reduce:py-24" data-zone>
        <div className="expand absolute inset-0 motion-reduce:relative motion-reduce:aspect-video">
          <div className="expand-img absolute inset-0">
            <Image src={gallery.main} alt="Illustrative view of a training floor with a barbell under warm light" fill sizes="100vw" className="object-cover" />
          </div>
          <div className="shade absolute inset-0 bg-void opacity-0" />
        </div>
        <div className="intro absolute inset-x-0 top-20 px-[var(--gutter)] motion-reduce:static motion-reduce:order-first">
          <div data-keepclear className="flex w-fit items-end gap-4">
            <span className="numeral !text-[clamp(4rem,9vw,9rem)]" aria-hidden="true">04</span>
            <h2 id="experience-title" className="display text-[clamp(2.25rem,5vw,5rem)]">Built for your<br />next level</h2>
          </div>
        </div>
        <div className="slot absolute bottom-[4svh] right-[var(--gutter)] h-[12svh] w-[40vw] md:w-[22vw] motion-reduce:hidden" data-slot data-rx="0.2" data-ry="0.45" data-rz="-0.18" data-key="#ffb070" data-power="3" data-rim="3" />
        {gallery.layers.map((src, i) => (
          <div key={src} className={`layer clip absolute top-0 translate-y-[120svh] motion-reduce:relative motion-reduce:left-0 motion-reduce:right-0 motion-reduce:aspect-video motion-reduce:w-full motion-reduce:translate-y-0 ${layerPos[i]}`}>
            <Image src={src} alt="" fill sizes="(min-width: 768px) 30vw, 52vw" className="object-cover" />
          </div>
        ))}
        {words.map((w, i) => (
          <p key={w} data-keepclear className={`drift-word display pointer-events-none absolute text-[clamp(4.5rem,15vw,15rem)] opacity-0 mix-blend-difference motion-reduce:static motion-reduce:opacity-100 ${wordPos[i]}`}>{w}</p>
        ))}
      </div>
    </section>
  );
}
