/** Mutable scroll state shared by GSAP (writes) and the 3D loop (reads). */
export const stage = {
  hero: 0, // 0..1 while the hero scrolls away
  explode: 0, // 0..1 exploded view in Mindset
  drop: 0, // performance.now() when the CTA drop began, 0 when idle
  shake: null as null | (() => void),
};
