"use client";

/* eslint-disable react-hooks/immutability -- three.js objects are mutated every frame inside useFrame, which is the intended react-three-fiber pattern */

import { RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

export interface HoloCardItem {
  id: string;
  no: string;
  name: string;
  rarity: string;
  tagline: string;
  art: string;
}

const W = 2.5;
const H = 3.5;
const R = 0.14;
const TEX_W = 1000;
const TEX_H = 1400;

/* ---------- 2D card faces drawn on a canvas, then used as textures ---------- */

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, max: number, start: number, font: (s: number) => string) {
  let size = start;
  ctx.font = font(size);
  while (ctx.measureText(text).width > max && size > 30) {
    size -= 2;
    ctx.font = font(size);
  }
  return size;
}

function drawFront(img: HTMLImageElement, item: HoloCardItem): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0d0d0f";
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // art
  const pad = 44;
  const artS = TEX_W - pad * 2;
  ctx.save();
  roundRect(ctx, pad, pad, artS, artS, 26);
  ctx.clip();
  ctx.drawImage(img, pad, pad, artS, artS);
  const g = ctx.createLinearGradient(0, pad + artS * 0.6, 0, pad + artS);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = g;
  ctx.fillRect(pad, pad, artS, artS);
  ctx.restore();

  // top labels on art
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "500 30px 'JetBrains Mono', monospace";
  ctx.fillText(`ART. ${item.no}`, pad + 30, pad + 58);
  const rar = item.rarity.toUpperCase();
  ctx.font = "600 28px 'JetBrains Mono', monospace";
  const rw = ctx.measureText(rar).width + 36;
  ctx.fillStyle = item.rarity === "Legendary" ? "#ff3d2e" : "rgba(0,0,0,0.55)";
  roundRect(ctx, pad + artS - rw - 24, pad + 22, rw, 50, 25);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillText(rar, pad + artS - rw - 6, pad + 58);

  // name
  const nameY = pad + artS + 104;
  const name = item.name.toUpperCase();
  const font = (s: number) => `800 ${s}px 'Archivo', sans-serif`;
  fitText(ctx, name, TEX_W - pad * 2, 80, font);
  ctx.fillStyle = "#f3f0ea";
  ctx.fillText(name, pad, nameY);

  // tagline
  ctx.font = "400 36px 'Inter', sans-serif";
  ctx.fillStyle = "rgba(243,240,234,0.62)";
  ctx.fillText(item.tagline, pad, nameY + 62, TEX_W - pad * 2);

  // footer
  const footY = TEX_H - 64;
  ctx.fillStyle = "rgba(243,240,234,0.14)";
  ctx.fillRect(pad, footY - 58, TEX_W - pad * 2, 2);
  ctx.font = "500 27px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(243,240,234,0.5)";
  ctx.fillText("VERDICT · SEASON 1", pad, footY);
  ctx.textAlign = "right";
  ctx.fillStyle = "#ff3d2e";
  ctx.fillText("GUILTY", TEX_W - pad, footY);
  ctx.textAlign = "left";
  return c;
}

function drawBack(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0d0d0f";
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  // fine guilloche-style rings
  ctx.strokeStyle = "rgba(243,240,234,0.07)";
  ctx.lineWidth = 2;
  for (let r = 60; r < 900; r += 22) {
    ctx.beginPath();
    ctx.arc(TEX_W / 2, TEX_H / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // big V
  ctx.fillStyle = "#ff3d2e";
  ctx.beginPath();
  const cx = TEX_W / 2;
  const cy = TEX_H / 2 - 40;
  ctx.moveTo(cx - 210, cy - 200);
  ctx.lineTo(cx - 80, cy - 200);
  ctx.lineTo(cx, cy + 70);
  ctx.lineTo(cx + 80, cy - 200);
  ctx.lineTo(cx + 210, cy - 200);
  ctx.lineTo(cx + 60, cy + 230);
  ctx.lineTo(cx - 60, cy + 230);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f3f0ea";
  ctx.textAlign = "center";
  ctx.font = "800 88px 'Archivo', sans-serif";
  ctx.fillText("VERDICT", cx, cy + 400);
  ctx.font = "500 28px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(243,240,234,0.55)";
  ctx.fillText("EVERY WALLET HAS A RECORD", cx, cy + 460);
  return c;
}

/* ---------- holographic shader ---------- */

const vert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const frag = /* glsl */ `
  uniform sampler2D map;
  uniform float uTime;
  uniform float uFoil;
  uniform vec2 uSize;
  uniform float uRadius;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  float roundedMask(vec2 uv) {
    vec2 p = (uv - 0.5) * uSize;
    vec2 q = abs(p) - (uSize * 0.5 - uRadius);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    return 1.0 - smoothstep(-0.004, 0.004, d);
  }

  void main() {
    float m = roundedMask(vUv);
    if (m < 0.01) discard;
    vec3 base = texture2D(map, vUv).rgb;

    // viewing angle drives the rainbow, like a real holographic foil
    float facing = dot(vNormal, vView);
    vec2 tilt = vView.xy - vNormal.xy;
    float band = (vUv.x * 0.9 + vUv.y * 1.1) * 2.2 + tilt.x * 3.0 + tilt.y * 2.0 + uTime * 0.05;
    vec3 rainbow = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + band));

    // micro-pattern so the foil reads as a physical texture
    float lines = 0.5 + 0.5 * sin((vUv.x - vUv.y) * 420.0);
    float sparkle = step(0.985, fract(sin(dot(floor(vUv * vec2(240.0, 336.0)), vec2(12.9898, 78.233))) * 43758.5453));

    float lum = dot(base, vec3(0.299, 0.587, 0.114));
    float foilAmt = uFoil * (0.05 + 0.07 * lines) * (1.0 - facing * 0.6) * (0.3 + lum);
    vec3 col = base + rainbow * foilAmt + sparkle * rainbow * uFoil * 0.25 * (1.0 - facing * 0.6);

    // moving glare
    float glare = exp(-pow((vUv.x + vUv.y - 1.0 - tilt.x * 2.2 - tilt.y * 1.4) * 2.6, 2.0));
    col += glare * 0.12;

    gl_FragColor = vec4(col, m);
    #include <colorspace_fragment>
  }
`;

function makeMaterial(tex: THREE.Texture, foil: number) {
  return new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    uniforms: {
      map: { value: tex },
      uTime: { value: 0 },
      uFoil: { value: foil },
      uSize: { value: new THREE.Vector2(W, H) },
      uRadius: { value: R },
    },
  });
}

function canvasTexture(c: HTMLCanvasElement, maxAniso: number) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

/* ---------- the card ---------- */

function Card({ items, interval }: { items: HoloCardItem[]; interval: number }) {
  const group = useRef<THREE.Group>(null);
  const { gl, pointer } = useThree();
  const aniso = gl.capabilities.getMaxAnisotropy();
  const [images, setImages] = useState<HTMLImageElement[] | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      await document.fonts.ready;
      const loaded = await Promise.all(
        items.map(
          (it) =>
            new Promise<HTMLImageElement>((res) => {
              const im = new Image();
              im.onload = () => res(im);
              im.onerror = () => res(im);
              im.src = it.art;
            }),
        ),
      );
      if (alive) setImages(loaded);
    })();
    return () => {
      alive = false;
    };
  }, [items]);

  const fronts = useMemo(() => (images ? images.map((im, i) => canvasTexture(drawFront(im, items[i]), aniso)) : []), [images, items, aniso]);
  const back = useMemo(() => (typeof document === "undefined" ? null : canvasTexture(drawBack(), aniso)), [aniso]);
  const frontMat = useMemo(() => (fronts[0] ? makeMaterial(fronts[0], 1) : null), [fronts]);
  const backMat = useMemo(() => (back ? makeMaterial(back, 0.7) : null), [back]);

  const state = useRef({ index: 0, flip: 0, target: 0, last: 0 });

  useFrame(({ clock }, dt) => {
    const g = group.current;
    if (!g || !frontMat || !backMat) return;
    const t = clock.elapsedTime;
    const s = state.current;

    // every `interval` seconds: flip to the back, swap the art while it's hidden, flip forward again
    if (t - s.last > interval) {
      s.last = t;
      s.target += Math.PI * 2;
    }
    s.flip = THREE.MathUtils.damp(s.flip, s.target, 3.2, dt);
    const turn = (s.flip % (Math.PI * 2)) / (Math.PI * 2);
    if (turn > 0.3 && turn < 0.7) {
      const next = Math.floor(s.target / (Math.PI * 2)) % fronts.length;
      if (next !== s.index) {
        s.index = next;
        frontMat.uniforms.map.value = fronts[next];
      }
    }

    g.rotation.y = s.flip + THREE.MathUtils.damp(g.rotation.y - s.flip, pointer.x * 0.45, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.3 + Math.sin(t * 0.6) * 0.04, 4, dt);
    g.position.y = Math.sin(t * 0.9) * 0.06;
    frontMat.uniforms.uTime.value = t;
    backMat.uniforms.uTime.value = t;
  });

  if (!frontMat || !backMat) return null;
  return (
    <group ref={group}>
      <RoundedBox args={[W, H, 0.03]} radius={R} smoothness={6}>
        <meshStandardMaterial color="#1c1c1f" metalness={0.9} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0, 0.0155]} material={frontMat}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh position={[0, 0, -0.0155]} rotation={[0, Math.PI, 0]} material={backMat}>
        <planeGeometry args={[W, H]} />
      </mesh>
    </group>
  );
}

function Dust() {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const n = 420;
    const p = new Float32Array(n * 3);
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < n; i++) {
      p[i * 3] = (rand() - 0.5) * 14;
      p[i * 3 + 1] = (rand() - 0.5) * 9;
      p[i * 3 + 2] = (rand() - 0.5) * 6 - 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.015;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.018} color="#f3f0ea" transparent opacity={0.35} sizeAttenuation depthWrite={false} />
    </points>
  );
}

export default function HoloCardScene({ items, interval = 4.5 }: { items: HoloCardItem[]; interval?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 7.2], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <pointLight position={[-4, -2, 3]} intensity={30} color="#ff3d2e" />
        <Dust />
        <Card items={items} interval={interval} />
      </Canvas>
    </div>
  );
}
