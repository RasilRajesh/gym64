# GYM64

Next.js (App Router), TypeScript, Tailwind CSS, React Three Fiber, Drei, GSAP, Lenis, Motion, Lucide.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Swapping in real content
- Business details (name, phone, email, hours, Instagram, footer note): `lib/config.ts`
- Page copy, program cards and image paths: `lib/content.ts`
- Photos: replace the files in `public/images/` (keep the names, or edit the paths). The current images are
  designed placeholders made by `scripts/placeholders.py`.
- After real photos go in, update `imageNote` in `lib/config.ts`.
- `public/dumbbell-still.webp` is shown on phones before live 3D starts, and wherever WebGL is unavailable.
  Re-render it if the dumbbell design changes.
