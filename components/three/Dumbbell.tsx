"use client";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";

/** Outer-to-inner sizes of the three stacked hex plates on each side. */
const PLATES = [
  { x: 1.14, r: 0.98, t: 0.3 },
  { x: 1.49, r: 0.9, t: 0.3 },
  { x: 1.84, r: 0.8, t: 0.3 },
];
export const HALF_LENGTH = 2.02;
export const RADIUS = 0.98;
export const EXPLODE = 1.75;

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat?: [number, number]) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

const noise = (base: number, spread: number) => (g: CanvasRenderingContext2D, s: number) => {
  const img = g.createImageData(s, s);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = base + (Math.random() - 0.5) * spread;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
};

/** Diamond knurl drawn as a height map. */
const knurl = (g: CanvasRenderingContext2D, s: number) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, s, s);
  const n = 8, c = s / n;
  for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) {
    for (const [ox, oy] of [[0, 0], [0.5, 0.5]]) {
      const cx = (x + ox) * c, cy = (y + oy) * c;
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, c * 0.42);
      grad.addColorStop(0, "#fff"); grad.addColorStop(1, "#111");
      g.fillStyle = grad;
      g.beginPath(); g.moveTo(cx, cy - c / 2); g.lineTo(cx + c / 2, cy); g.lineTo(cx, cy + c / 2); g.lineTo(cx - c / 2, cy); g.fill();
    }
  }
};

function hexGeometry(r: number, t: number, bevelSegments: number) {
  const bevel = 0.055;
  const R = r - bevel;
  const shape = new THREE.Shape();
  // hexagon with rounded corners
  const pts = Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos((i / 6) * Math.PI * 2) * R, Math.sin((i / 6) * Math.PI * 2) * R));
  pts.forEach((p, i) => {
    const a = p.clone().lerp(pts[(i + 5) % 6], 0.09), b = p.clone().lerp(pts[(i + 1) % 6], 0.09);
    if (i === 0) shape.moveTo(a.x, a.y); else shape.lineTo(a.x, a.y);
    shape.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  const g = new THREE.ExtrudeGeometry(shape, { depth: t - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments, curveSegments: bevelSegments * 2 });
  g.center();
  g.rotateY(Math.PI / 2); // extrude along the handle axis
  return g;
}

export type DumbbellHandle = { setExplode: (e: number) => void; parts: THREE.Group[] };

const Dumbbell = forwardRef<DumbbellHandle, { low: boolean }>(function Dumbbell({ low }, ref) {
  const groups = useRef<THREE.Group[]>([]);
  const plateRefs = useRef<THREE.Mesh[]>([]);
  const seg = low ? 24 : 72;

  const assets = useMemo(() => {
    const knurlMap = canvasTexture(low ? 128 : 256, knurl, [5, 6]);
    const brushed = canvasTexture(low ? 128 : 512, (g, s) => {
      g.fillStyle = "#777"; g.fillRect(0, 0, s, s);
      for (let i = 0; i < s * 3; i++) {
        const v = 70 + Math.random() * 110;
        g.fillStyle = `rgba(${v},${v},${v},0.5)`;
        g.fillRect(0, Math.random() * s, s, Math.random() * 1.5);
      }
    });
    const cast = canvasTexture(low ? 128 : 256, noise(150, 120), [2, 2]);
    const face = canvasTexture(512, (g, s) => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-anton") || "Impact";
      const draw = () => {
        g.clearRect(0, 0, s, s);
        g.strokeStyle = "rgba(242,239,232,0.55)"; g.lineWidth = 6;
        g.beginPath(); g.arc(s / 2, s / 2, s * 0.43, 0, Math.PI * 2); g.stroke();
        g.fillStyle = "#e9e6de";
        g.textAlign = "center"; g.textBaseline = "alphabetic";
        g.font = `${s * 0.52}px ${family}`;
        const m = g.measureText("64");
        g.fillText("64", s / 2, s / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      };
      draw();
      // load only the primary face: a missing local fallback font would reject the whole request
      document.fonts.load(`200px ${family.split(",")[0]}`).then(() => { draw(); face.needsUpdate = true; }, () => {});
    });
    face.colorSpace = THREE.SRGBColorSpace;

    return {
      steel: new THREE.MeshPhysicalMaterial({ color: "#c3c8cf", metalness: 1, roughness: 0.42, roughnessMap: brushed, anisotropy: low ? 0 : 0.6 }),
      knurled: new THREE.MeshStandardMaterial({ color: "#aab0b8", metalness: 1, roughness: 0.38, bumpMap: knurlMap, bumpScale: 3 }),
      iron: new THREE.MeshStandardMaterial({ color: "#30343b", metalness: 0.82, roughness: 0.56, envMapIntensity: 1.6, roughnessMap: cast, bumpMap: cast, bumpScale: 0.6 }),
      volt: new THREE.MeshStandardMaterial({ color: "#c5ff35", emissive: "#c5ff35", emissiveIntensity: 0.55, metalness: 0.3, roughness: 0.35 }),
      mark: new THREE.MeshStandardMaterial({ map: face, transparent: true, metalness: 0.2, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }),
      hex: PLATES.map((p) => hexGeometry(p.r, p.t, low ? 2 : 5)),
    };
  }, [low]);

  useEffect(() => () => {
    Object.values(assets).flat().forEach((a) => {
      const m = a as THREE.MeshStandardMaterial;
      m.map?.dispose(); m.bumpMap?.dispose(); m.roughnessMap?.dispose();
      a.dispose();
    });
  }, [assets]);

  useImperativeHandle(ref, () => ({
    parts: groups.current,
    setExplode: (e) => {
      // groups: left plates, left collar, handle, right collar, right plates
      const offsets = [-EXPLODE, -EXPLODE * 0.52, 0, EXPLODE * 0.52, EXPLODE];
      groups.current.forEach((g, i) => { g.position.x = offsets[i] * e; });
      plateRefs.current.forEach((m) => { m.position.x = m.userData.x + m.userData.side * m.userData.i * 0.12 * e; });
    },
  }), []);

  const group = (i: number) => (g: THREE.Group | null) => { if (g) groups.current[i] = g; };
  const cyl = (r: number, len: number, mat: THREE.Material, x = 0, open = false) => (
    <mesh position-x={x} rotation-z={Math.PI / 2} material={mat}>
      <cylinderGeometry args={[r, r, len, seg, 1, open]} />
    </mesh>
  );

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} ref={group(side < 0 ? 0 : 4)}>
          {PLATES.map((p, i) => (
            <mesh
              key={i} geometry={assets.hex[i]} material={assets.iron} position-x={p.x * side}
              ref={(m) => { if (m) { m.userData = { x: p.x * side, side, i }; plateRefs.current[(side < 0 ? 0 : 3) + i] = m; } }}
            />
          ))}
          {/* end cap: steel boss and the 64 mark */}
          <group position-x={side * (PLATES[2].x + PLATES[2].t / 2)}>
            <mesh rotation-y={(side * Math.PI) / 2} position-x={side * 0.004} material={assets.mark}>
              <planeGeometry args={[1.12, 1.12]} />
            </mesh>
            <mesh rotation-y={Math.PI / 2} position-x={side * 0.008} material={assets.steel}>
              <torusGeometry args={[0.6, 0.018, 8, seg]} />
            </mesh>
          </group>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} ref={group(side < 0 ? 1 : 3)}>
          {cyl(0.42, 0.12, assets.steel, side * 0.93)}
          {cyl(0.31, 0.16, assets.steel, side * 0.8)}
          <mesh position-x={side * 0.87} rotation-y={Math.PI / 2} material={assets.volt}>
            <torusGeometry args={[0.375, 0.024, 12, seg]} />
          </mesh>
        </group>
      ))}
      <group ref={group(2)}>
        {cyl(0.205, 1.5, assets.steel)}
        {cyl(0.222, 0.5, assets.knurled, -0.36, true)}
        {cyl(0.222, 0.5, assets.knurled, 0.36, true)}
      </group>
    </group>
  );
});

export default Dumbbell;
