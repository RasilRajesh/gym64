"use client";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, type Variants } from "motion/react";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { programs, type Program } from "@/lib/content";
import Photo from "@/components/ui/Photo";

const WIPES = { left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)", up: "inset(100% 0% 0% 0%)", down: "inset(0% 0% 100% 0%)" };

const edge = (delay: number, axis: "scaleX" | "scaleY"): Variants => {
  const on = { duration: 0.22, delay, ease: "linear" as const };
  return axis === "scaleX"
    ? { rest: { scaleX: 0, transition: { duration: 0.2 } }, hover: { scaleX: 1, transition: on } }
    : { rest: { scaleY: 0, transition: { duration: 0.2 } }, hover: { scaleY: 1, transition: on } };
};

function Card({ p, i }: { p: (typeof programs)[number]; i: number }) {
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 18 });
  const n = String(i + 1).padStart(2, "0");
  const spine = p.layout === "spine", over = p.layout === "over", side = p.layout === "side", above = p.layout === "above";
  const caption = (
    <div className={
      over ? "absolute inset-x-0 bottom-0 bg-gradient-to-t from-midnight via-midnight/80 to-transparent p-5 pt-16"
      : side ? "flex flex-col justify-end gap-3 p-5 lg:w-[42%] lg:shrink-0"
      : `flex items-start gap-4 p-5 ${above ? "border-b" : "border-t"} border-[var(--rule)]`
    }>
      <span className={`label text-ember ${side || over ? "" : "pt-2"}`}>{n}</span>
      <div>
        <h3 className={`display ${over ? "text-[clamp(2.5rem,4.6vw,5rem)]" : side ? "text-[clamp(2rem,3.4vw,3.75rem)]" : spine ? "text-[clamp(1.5rem,1.8vw,2rem)]" : "text-[clamp(1.75rem,2.4vw,2.5rem)]"}`}>{p.name}</h3>
        <p className={`mt-1 text-[0.95rem] leading-relaxed ${over ? "text-bone" : "text-mist"}`}>{p.line}</p>
      </div>
    </div>
  );
  return (
    <motion.article
      data-hot initial="rest" whileHover={reduce ? undefined : "hover"}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 7);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 5);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}
      className="relative flex h-full flex-col"
    >
      <div className={`clip relative flex h-full flex-col bg-panel ${side ? "lg:flex-row" : ""}`}>
        {above && caption}
        {side && <div className="order-2 lg:order-none lg:contents">{caption}</div>}
        <div className="media relative min-h-0 flex-1 overflow-hidden">
          <div className="wipe absolute inset-0" data-wipe={p.wipe}>
            <div className={`drift absolute ${p.drift === "x" ? "inset-y-0 -inset-x-[9%]" : "inset-x-0 -inset-y-[9%]"}`} data-drift={p.drift}>
              <motion.div className="absolute inset-0" variants={{ rest: { scale: p.crop.scale }, hover: { scale: p.crop.scale + 0.07 } }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
                <Photo src={p.image} alt={`${p.name} at GYM64`} sizes="(min-width: 1024px) 46vw, (min-width: 720px) 50vw, 100vw" className="object-cover" position={p.crop.position} />
              </motion.div>
            </div>
          </div>
          {spine && <span aria-hidden="true" className="numeral absolute right-3 top-3 !text-[clamp(3rem,5vw,5rem)] [writing-mode:vertical-rl] [-webkit-text-stroke-color:rgb(243_237_227/0.5)]">{p.name.split(" ")[0]}</span>}
          {over && caption}
        </div>
        {!over && !above && !side && caption}
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0">
        <motion.i variants={edge(0, "scaleX")} className="absolute left-0 top-0 h-px origin-left bg-ember" style={{ right: 22 }} />
        <motion.i variants={edge(0.2, "scaleX")} className="absolute right-0 top-0 h-px w-[31px] origin-left bg-ember" style={{ rotate: 45, originX: 1, right: 0, top: 22 }} />
        <motion.i variants={edge(0.24, "scaleY")} className="absolute bottom-0 right-0 w-px origin-top bg-ember" style={{ top: 22 }} />
        <motion.i variants={edge(0.44, "scaleX")} className="absolute bottom-0 left-0 right-0 h-px origin-right bg-ember" />
        <motion.i variants={edge(0.62, "scaleY")} className="absolute inset-y-0 left-0 w-px origin-bottom bg-ember" />
      </span>
    </motion.article>
  );
}

export default function Programs() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`(min-width: 1024px) and (min-height: 600px) and ${MOTION}`, () => {
      const section = root.current!, list = track.current!;
      const distance = () => Math.max(0, list.scrollWidth - document.documentElement.clientWidth);
      const size = () => { section.style.height = `${distance() + innerHeight}px`; };
      size();
      const run = gsap.to(list, {
        x: () => -distance(), ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true, onRefreshInit: size },
      });
      gsap.fromTo(".progress", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true } });
      gsap.utils.toArray<HTMLElement>("li", list).forEach((li) => {
        const wipe = li.querySelector(".wipe"), drift = li.querySelector(".drift");
        const visibleAtStart = li.offsetLeft < innerWidth * 0.95;
        gsap.fromTo(wipe, { clipPath: WIPES[wipe!.getAttribute("data-wipe") as Program["wipe"]] }, {
          clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power4.out",
          scrollTrigger: visibleAtStart
            ? { trigger: section, start: "top 55%", toggleActions: "play none none reverse" }
            : { trigger: li, containerAnimation: run, start: "left 92%", toggleActions: "play none none reverse" },
        });
        const axis = drift!.getAttribute("data-drift") === "x" ? "xPercent" : "yPercent";
        gsap.fromTo(drift, { [axis]: -6 }, { [axis]: 6, ease: "none", scrollTrigger: { trigger: li, containerAnimation: run, start: "left right", end: "right left", scrub: true } });
      });
      return () => { section.style.height = ""; };
    });
    mm.add(`(max-width: 1023px) and ${MOTION}`, () => {
      gsap.utils.toArray<HTMLElement>(".wipe").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1, ease: "power4.out", scrollTrigger: { trigger: el.closest("li"), start: "top 82%", toggleActions: "play none none reverse" } });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="programs" className="scene bg-midnight" aria-labelledby="programs-title">
      <div className="programs-frame pb-16 pt-24" data-zone>
        <div className="grid12 mb-8 items-end">
          <div data-keepclear className="col-span-9 flex items-end gap-4 md:col-span-7 md:gap-8">
            <span className="numeral !text-[clamp(4rem,9vw,9rem)]" aria-hidden="true">03</span>
            <h2 id="programs-title" className="display text-[clamp(2.25rem,5vw,5rem)]">Find your<br />strength</h2>
          </div>
          <div className="slot col-span-3 h-24 md:col-span-4 md:col-start-9 md:h-32" data-slot data-rx="0.5" data-ry="-0.5" data-rz="-0.25" data-key="#ffc58a" data-power="2.6" data-rim="2" />
        </div>
        <ul ref={track} className="programs-track" data-keepclear>
          {programs.map((p, i) => <li key={p.name} style={{ "--w": p.width, "--inset": p.inset } as React.CSSProperties}><Card p={p} i={i} /></li>)}
        </ul>
        <div className="progress-rail mx-[var(--gutter)] mt-7 h-px shrink-0 bg-[var(--rule)]" aria-hidden="true">
          <div className="progress h-px origin-left scale-x-0 bg-ember" />
        </div>
      </div>
    </section>
  );
}
