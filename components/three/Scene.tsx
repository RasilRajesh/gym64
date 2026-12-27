"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import Dumbbell, { type DumbbellHandle, HALF_LENGTH, RADIUS, EXPLODE } from "./Dumbbell";
import { stage } from "@/lib/stage";
import { pillars } from "@/lib/content";

type Refs = { wrap: React.RefObject<HTMLDivElement | null>; labels: React.RefObject<(HTMLDivElement | null)[]> };

/** The zone under the middle of the screen owns the dumbbell; later (stacked) zones win. */
function activeSlot(slots: HTMLElement[], vh: number) {
  let best: HTMLElement | null = null;
  let nearest: HTMLElement | null = null, dist = Infinity;
  for (const s of slots) {
    const r = s.closest<HTMLElement>("[data-zone]")!.getBoundingClientRect();
    if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) best = s;
    const d = Math.min(Math.abs(r.top - vh * 0.5), Math.abs(r.bottom - vh * 0.5));
    if (d < dist) { dist = d; nearest = s; }
  }
  return best ?? nearest;
}

function Rig({ low, reduce, wrap, labels }: { low: boolean; reduce: boolean } & Refs) {
  const holder = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Group>(null);
  const bell = useRef<DumbbellHandle>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const dust = useRef<THREE.Points>(null);
  const burst = useRef<THREE.Points>(null);
  const { camera, size } = useThree();

  const dom = useRef<{ slots: HTMLElement[]; keep: HTMLElement[] }>({ slots: [], keep: [] });
  const state = useRef({ born: 0, init: false, s: 0.01, x: 0, y: 0, rx: 0, ry: 0, rz: 0, e: 0, opacity: 0, hit: false });
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    dom.current = {
      slots: Array.from(document.querySelectorAll<HTMLElement>("[data-slot]")),
      keep: Array.from(document.querySelectorAll<HTMLElement>("[data-keepclear]")),
    };
    if (low || reduce) return;
    const move = (e: PointerEvent) => { mouse.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }; };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, [low, reduce]);

  const tmp = useMemo(() => ({ v: new THREE.Vector3(), q: new THREE.Quaternion(), e: new THREE.Euler(), c: new THREE.Color() }), []);

  /** Screen-space bounds of the dumbbell for a given pose. */
  const bounds = (x: number, y: number, s: number, q: THREE.Quaternion, e: number) => {
    const L = HALF_LENGTH + (EXPLODE + 0.25) * e;
    let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
    for (const end of [-L, L]) for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      tmp.v.set(end, Math.cos(a) * RADIUS, Math.sin(a) * RADIUS).applyQuaternion(q).multiplyScalar(s);
      tmp.v.x += x; tmp.v.y += y;
      tmp.v.project(camera);
      const px = ((tmp.v.x + 1) / 2) * size.width, py = ((1 - tmp.v.y) / 2) * size.height;
      l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); b = Math.max(b, py);
    }
    return { l, r, t, b, w: r - l, h: b - t };
  };

  const dustGeo = useMemo(() => {
    const make = (n: number, fill: (i: number, a: Float32Array) => void) => {
      const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) fill(i, a);
      g.setAttribute("position", new THREE.BufferAttribute(a, 3));
      return g;
    };
    const ambient = make(low ? 70 : 320, (i, a) => a.set([(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5 - 1], i * 3));
    const count = low ? 110 : 420;
    const vel = Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2, sp = 0.3 + Math.random() * 1.7;
      return [Math.cos(a) * sp * 2.1, Math.abs(Math.sin(a)) * sp * 0.75 + Math.random() * 0.2, (Math.random() - 0.5) * sp];
    });
    const blast = make(count, () => {});
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d")!, grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return { ambient, blast, vel, sprite: new THREE.CanvasTexture(c) };
  }, [low]);

  useFrame((three, dt) => {
    const st = state.current, t = reduce ? 0 : three.clock.elapsedTime;
    const h = size.height, w = size.width;
    const slot = activeSlot(dom.current.slots, h);
    if (!slot || !holder.current || !spin.current) return;

    // Entrance: once the preloader shutter opens, the dumbbell swings in out of the dark.
    const shutter = document.documentElement.dataset.visited ? 250 : 1200;
    st.born ||= Math.max(performance.now(), shutter);
    const atTop = scrollY < h * 0.25;
    const p = reduce || !atTop ? 1 : THREE.MathUtils.clamp((performance.now() - st.born) / 1500, 0, 1);
    const intro = 1 - Math.pow(1 - p, 4);
    // the camera drifts sideways and settles again as the hero title parts
    const sway = reduce ? 0 : Math.sin(Math.PI * stage.hero);
    // the camera drifts sideways and moves closer as the hero scrolls away
    camera.position.set(sway * 0.9, sway * 0.35, 12 - sway * 2.2);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const r = slot.getBoundingClientRect();
    const d = slot.dataset;
    const narrow = w < 1024;
    const unit = (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(15))) / h;
    const hero = "hero" in d ? stage.hero : 0;
    const explode = d.rzNarrow !== undefined ? stage.explode : 0;
    const flatten = 1 - explode * (narrow ? 0 : 0.55); // lie flatter so the exploded parts use the full width

    const tx = (r.left + r.width / 2 - w / 2) * unit;
    const ty = -(r.top + r.height / 2 - h / 2) * unit;
    const turn = THREE.MathUtils.smoothstep(hero, 0, 0.85);
    let rx = Number(d.rx) * (1 - turn * 0.8);
    let ry = THREE.MathUtils.lerp(Number(d.ry), -1.5, turn);
    let rz = Number(narrow && d.rzNarrow ? d.rzNarrow : d.rz) * (1 - turn) * flatten;
    if (!reduce) {
      rx += Math.sin(t * 0.45) * 0.09 + mouse.current.y * 0.3;
      ry += Math.sin(t * 0.3) * 0.11 + mouse.current.x * 0.35;
      rz += Math.sin(t * 0.37) * 0.03;
    }

    ry -= (1 - intro) * 3.6;
    rz += (1 - intro) * 0.5;

    // fit the pose inside the slot, leaving room for labels when exploded
    tmp.q.setFromEuler(tmp.e.set(rx, ry, rz));
    const b1 = bounds(tx, ty, 0.5, tmp.q, explode);
    const pad = 1 - explode * (narrow ? 0.1 : 0.14);
    const ts = 0.5 * Math.min(r.width / b1.w, r.height / b1.h) * pad * 0.94;

    const k = reduce || !st.init ? 1 : 1 - Math.exp(-dt * 7);
    st.x += (tx - st.x) * k; st.y += (ty - st.y) * k; st.s += (ts - st.s) * k;
    st.rx += (rx - st.rx) * k; st.ry += (ry - st.ry) * k; st.rz += (rz - st.rz) * k;
    st.e += (explode - st.e) * (reduce ? 1 : 1 - Math.exp(-dt * 10));
    st.init = true;

    // drop and impact in the call to action
    let dropY = 0, squash = 0, since = -1;
    if ("drop" in d && !reduce) {
      if (!stage.drop) { dropY = h * unit; st.hit = false; }
      else {
        const p = (performance.now() - stage.drop) / 520;
        if (p < 1) { dropY = (1 - p * p) * (r.bottom + 100) * unit; st.hit = false; }
        else {
          since = (performance.now() - stage.drop - 520) / 1000;
          if (!st.hit) { st.hit = true; if (since < 0.3) stage.shake?.(); }
          dropY = Math.abs(Math.sin(since * 14)) * Math.exp(-since * 7) * 0.45;
          squash = Math.max(0, 1 - since * 5) * 0.06;
        }
      }
    }

    const float = reduce || "drop" in d ? 0 : Math.sin(t * 0.8) * r.height * unit * 0.012;
    holder.current.position.set(st.x, st.y + float + dropY, 0);
    holder.current.scale.set(st.s * (1 + squash), st.s * (1 - squash * 1.5), st.s).multiplyScalar(0.55 + 0.45 * intro);
    spin.current.rotation.set(st.rx, st.ry, st.rz);
    bell.current?.setExplode(st.e);

    if (shadow.current) {
      shadow.current.position.set(st.x, st.y, 0);
      shadow.current.scale.setScalar(st.s);
      shadow.current.visible = Math.abs(st.rz) < 0.6 && st.e < 0.15;
    }

    // Guarantee: fade out rather than ever sit on top of text or buttons.
    tmp.q.setFromEuler(tmp.e.set(st.rx, st.ry, st.rz));
    const now = bounds(st.x, st.y + float + dropY, st.s, tmp.q, st.e);
    const zone = slot.closest("[data-zone]")!;
    let covered = false;
    for (const el of dom.current.keep) {
      // ignore text hidden beneath a panel stacked on top of it
      const z = el.closest("[data-zone]");
      if (z && z !== zone && zone.closest("[data-stack]") && z.compareDocumentPosition(zone) & Node.DOCUMENT_POSITION_FOLLOWING) continue;
      const q = el.getBoundingClientRect();
      if (q.bottom < 0 || q.top > h || q.right < 0 || q.left > w || Number(getComputedStyle(el).opacity) < 0.05) continue;
      const m = Math.min(now.w, now.h) * 0.12;
      if (now.l + m < q.right && now.r - m > q.left && now.t + m < q.bottom && now.b - m > q.top) { covered = true; break; }
    }
    st.opacity += ((covered ? 0 : 1) - st.opacity) * (reduce ? 1 : 1 - Math.exp(-dt * (covered ? 22 : 7)));
    holder.current.visible = st.opacity > 0.02 && p > 0;
    if (shadow.current && st.opacity < 0.9) shadow.current.visible = false;
    if (wrap.current) wrap.current.style.setProperty("--bell", st.opacity.toFixed(3));
    three.gl.domElement.style.opacity = since >= 0 && since < 1.4 ? "1" : st.opacity.toFixed(3);

    // lighting follows the scene
    if (key.current && rim.current) {
      key.current.color.lerp(tmp.c.set(d.key || "#ffd9b0"), k * 0.6);
      key.current.intensity += ((Number(d.power) + st.e * 2.5) * intro - key.current.intensity) * k;
      rim.current.intensity += (Number(d.rim) + (1 - intro) * 6 - rim.current.intensity) * k;
    }

    // exploded-view labels
    const parts = bell.current?.parts;
    if (parts && labels.current) {
      const which = [0, 1, 2, 4], centres = [-1.49, -0.87, 0, 1.49];
      const vertical = Math.abs(st.rz) > 1;
      which.forEach((g, i) => {
        const el = labels.current[i];
        if (!el) return;
        const shown = THREE.MathUtils.smoothstep(st.e, 0.55, 0.95) * st.opacity;
        el.style.opacity = shown.toFixed(3);
        if (!shown) return;
        tmp.v.set(centres[i], 0, 0);
        parts[g].localToWorld(tmp.v).project(camera);
        let px = ((tmp.v.x + 1) / 2) * w, py = ((1 - tmp.v.y) / 2) * h;
        const reach = st.s / unit;
        if (vertical) { px = Math.min(px + reach * 1.15, w - el.offsetWidth - 8); py -= el.offsetHeight / 2; }
        else {
          const above = i % 2 === 0;
          px -= el.offsetWidth / 2;
          py += above ? -reach * (i === 0 ? 1.25 : 0.9) - el.offsetHeight : reach * (i === 3 ? 1.25 : 0.9);
        }
        el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      });
    }

    if (dust.current && !reduce) { dust.current.rotation.y = Math.sin(t * 0.05) * 0.2; dust.current.position.y = ((t * 0.08) % 1.5) - 0.75; }
    if (burst.current) {
      const live = since >= 0 && since < 1.4;
      burst.current.visible = live;
      if (live) {
        const pos = dustGeo.blast.attributes.position as THREE.BufferAttribute;
        const ease = 1 - Math.exp(-since * 3.2);
        const floor = st.y - RADIUS * st.s;
        dustGeo.vel.forEach((v, i) => pos.setXYZ(i, st.x + v[0] * ease * st.s * 1.7, floor + v[1] * ease * st.s * 1.7 - since * since * 0.25, v[2] * ease));
        pos.needsUpdate = true;
        (burst.current.material as THREE.PointsMaterial).opacity = 0.55 * (1 - since / 1.4);
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.22} />
      {/* warm ember key light from one side, soft white top light, cobalt rim light from the other */}
      <directionalLight ref={key} position={[5, 4, 5]} intensity={2.4} color="#ff9a5a" />
      <directionalLight position={[0, 7, 2]} intensity={1.2} color="#fff7ee" />
      <directionalLight ref={rim} position={[-6, 2, -4]} intensity={2.6} color="#2f5bff" />
      <group ref={holder}>
        <group ref={spin}>
          <Dumbbell ref={bell} low={low} />
        </group>
      </group>
      {!low && (
        <group ref={shadow}>
          <ContactShadows position={[0, -1.3, 0]} scale={8} far={2.6} blur={2.6} opacity={0.7} resolution={384} color="#000000" />
        </group>
      )}
      <points ref={dust} geometry={dustGeo.ambient}>
        <pointsMaterial size={0.035} map={dustGeo.sprite} color="#f3ede3" transparent opacity={0.28} depthWrite={false} />
      </points>
      <points ref={burst} geometry={dustGeo.blast} visible={false} frustumCulled={false}>
        <pointsMaterial size={0.17} map={dustGeo.sprite} color="#f3ede3" transparent depthWrite={false} />
      </points>
      <Environment resolution={low ? 128 : 256} frames={1}>
        <color attach="background" args={["#0b1026"]} />
        <Lightformer form="rect" intensity={4} color="#ff9a5a" position={[4, 3, 4]} scale={[5, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#2f5bff" position={[-6, 1, 2]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.8} color="#ffffff" position={[0, 5, -1]} scale={[8, 1, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.7} color="#ffffff" position={[0, -1, 7]} scale={[9, 0.7, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.4} color="#ff5a1f" position={[7, -1, -2]} scale={2} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

export default function Scene({ low, reduce, onReady, onFail }: { low: boolean; reduce: boolean; onReady: () => void; onFail: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const on = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  return (
    <div ref={wrap} className="pointer-events-none fixed inset-0 z-20" aria-hidden="true">
      <div id="stage-shake" className="absolute inset-0">
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={low ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 0, 12], fov: 30 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ pointerEvents: "none" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
            requestAnimationFrame(onReady);
          }}
        >
          <Rig low={low} reduce={reduce} wrap={wrap} labels={labels} />
        </Canvas>
      </div>
      {pillars.map((p, i) => (
        <div key={p} ref={(el) => { labels.current[i] = el; }} className="label absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap bg-midnight/75 px-2 py-1 opacity-0 motion-reduce:hidden">
          <span className="size-1.5 bg-ember" />{p}
        </div>
      ))}
    </div>
  );
}
