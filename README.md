# GYM64

Next.js (App Router), TypeScript, Tailwind CSS, React Three Fiber, Drei, GSAP, Lenis, Motion, Lucide.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Swapping in real content
- Business details (name, phone, email, hours, Instagram, footer note): `lib/config.ts`
- Page copy, program cards and every photo path: `lib/content.ts` (see the `images` object)
- Photos live in `public/images/` with the names listed below. If a file is missing, the page shows a
  designed placeholder with that file name. Add the file and it appears with no code change.
  - Vertical: `intro.jpg`, `crossfit.jpg`, `weights.jpg`, `personal-training.jpg`, `aerobics.jpg`,
    `zumba.jpg`, `dance.jpg`, `yoga.jpg`, `nutrition.jpg`, `youth.jpg`, `adult.jpg`
  - Horizontal: `interior-wide.jpg`, `equipment.jpg`, `crossfit-area.jpg`, `group.jpg`, `coaching.jpg`
- `public/dumbbell-still.webp` is shown on phones before live 3D starts, and wherever WebGL is unavailable.
  Re-render it if the dumbbell design changes.
