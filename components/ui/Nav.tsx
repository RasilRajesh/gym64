"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, MOTION } from "@/lib/gsap";
import { getLenis } from "@/lib/scroll";
import { nav } from "@/lib/content";
import { business } from "@/lib/config";
import Magnetic from "@/components/ui/Magnetic";

export default function Nav() {
  const bar = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    let hidden = false;
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (self) => {
        gsap.set(line.current, { scaleX: self.progress });
        bar.current?.toggleAttribute("data-solid", self.scroll() > 40);
        const s = Math.round(self.progress * 64 * 60);
        if (clock.current) clock.current.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
        const hide = self.direction === 1 && self.scroll() > 140;
        if (hide !== hidden && matchMedia(MOTION).matches) {
          hidden = hide;
          gsap.to(bar.current, { yPercent: hide ? -100 : 0, duration: 0.5, ease: "power4.out", overwrite: true });
        }
      },
    });
    return () => mm.revert();
  });

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    document.body.style.overflow = "hidden";
    const links = () => Array.from(panel.current?.querySelectorAll<HTMLElement>("a,button") ?? []);
    requestAnimationFrame(() => links()[0]?.focus());
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
      if (e.key !== "Tab") return;
      const all = links(), first = all[0], last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      document.body.style.overflow = "";
      getLenis()?.start();
    };
  }, [open]);

  return (
    <>
      <div ref={line} className="fixed inset-x-0 top-0 z-[55] h-0.5 origin-left scale-x-0 bg-ember" aria-hidden="true" />
      <header ref={bar} className="fixed inset-x-0 top-0 z-50 border-b border-transparent transition-colors duration-300 focus-within:!translate-y-0 data-solid:border-[var(--rule)] data-solid:bg-midnight/95">
        <div className="flex h-18 items-center justify-between gap-6 px-[var(--gutter)]">
          <a href="#top" className="display flex min-h-11 items-center text-3xl">{business.name}</a>
          <p className="label mr-auto hidden text-mist xl:block" aria-hidden="true">
            <span ref={clock} className="tabular-nums text-bone">00:00</span> / 64:00
          </p>
          <nav aria-label="Main" className="ml-auto hidden lg:block">
            <ul className="flex gap-8">
              {nav.map((n) => (
                <li key={n.href}><a href={n.href} className="label flex min-h-11 items-center text-bone hover:text-ember">{n.label}</a></li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto lg:ml-0">
            <Magnetic><a href="#contact" className="btn btn-ember !min-h-11 !px-4">Let&apos;s Talk</a></Magnetic>
          </div>
          <button ref={toggle} type="button" className="-ml-3 grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-label="Open menu" onClick={() => setOpen(true)}>
            <Menu aria-hidden="true" />
          </button>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel} role="dialog" aria-modal="true" aria-label="Menu"
            className="fixed inset-0 z-[70] flex flex-col bg-midnight px-[var(--gutter)] pb-8"
            initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.18, 1] }}
          >
            <div className="flex h-18 shrink-0 items-center justify-between">
              <span className="display text-3xl">{business.name}</span>
              <button type="button" className="grid size-11 place-items-center" aria-label="Close menu" onClick={() => { setOpen(false); toggle.current?.focus(); }}>
                <X aria-hidden="true" />
              </button>
            </div>
            <ul className="my-auto">
              {nav.map((n, i) => (
                <li key={n.href} className="overflow-hidden border-b border-[var(--rule)]">
                  <motion.a
                    href={n.href} className="display block py-3 text-[clamp(2.75rem,13vw,6rem)]"
                    initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }}
                    transition={{ delay: 0.25 + i * 0.07, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => { document.body.style.overflow = ""; getLenis()?.start(); setOpen(false); }}
                  >
                    {n.label}
                  </motion.a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
