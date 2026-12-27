"use client";
import { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

class Boundary extends Component<{ onFail: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Static render of the dumbbell, placed in whichever slot is on screen. */
function Still() {
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const slots = Array.from(document.querySelectorAll<HTMLElement>("[data-slot]"));
    let frame = 0;
    const place = () => {
      frame = 0;
      const mid = innerHeight / 2;
      let slot: HTMLElement | undefined;
      for (const s of slots) {
        const z = s.closest("[data-zone]")!.getBoundingClientRect();
        if (z.top <= mid && z.bottom > mid) slot = s;
      }
      const el = img.current;
      if (!el) return;
      const r = slot?.getBoundingClientRect();
      el.style.display = r ? "block" : "none";
      if (r) Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    };
    const queue = () => { frame ||= requestAnimationFrame(place); };
    place();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { removeEventListener("scroll", queue); removeEventListener("resize", queue); cancelAnimationFrame(frame); };
  }, []);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={img} src="/dumbbell-still.webp" alt="" aria-hidden="true" className="pointer-events-none fixed z-20 object-contain" />;
}

export default function StageLoader() {
  const [mode, setMode] = useState<{ low: boolean; reduce: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2");
      if (!gl) return setFailed(true);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setMode({
        low: matchMedia("(max-width: 1023px), (pointer: coarse)").matches,
        reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    };
    const visited = document.documentElement.dataset.visited;
    const events = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
    let id = 0;
    const go = () => {
      events.forEach((e) => removeEventListener(e, go));
      clearTimeout(id);
      if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 800 });
      else start();
    };
    // Phones and tablets show the still render first and start live 3D on the first
    // interaction, so the page is usable straight away. Desktop starts after the intro.
    if (matchMedia("(max-width: 1023px), (pointer: coarse)").matches) {
      setWaiting(true);
      events.forEach((e) => addEventListener(e, go, { passive: true }));
      id = window.setTimeout(go, 12000);
    } else {
      id = window.setTimeout(go, visited ? 150 : 900);
    }
    return () => { cancelled = true; clearTimeout(id); events.forEach((e) => removeEventListener(e, go)); };
  }, []);

  if (failed) return <Still />;
  return (
    <>
      {waiting && !ready && <Still />}
      {mode && (
        <Boundary onFail={() => setFailed(true)}>
          <Scene {...mode} onReady={() => { document.documentElement.dataset.stage = "ready"; setReady(true); }} onFail={() => setFailed(true)} />
        </Boundary>
      )}
    </>
  );
}
