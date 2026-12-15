"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { intro, liveliness } from "./useActive";

/*
 * A wall of three-sided timber slats, like a trivision billboard.
 * Face 0: white planks, painted lettering and the stripe colours from Seniman's shop walls.
 * Face 1: drying beds. Face 2: the bar.
 */
export const STRIPES = ["#a5ced6", "#c9a468", "#0f5a98", "#cf4a22", "#f1f3f2", "#b0000c"];
const PX = 100; // css pixels per world unit
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

function slatCount(h: number) {
  return THREE.MathUtils.clamp(Math.round(h / 58), 8, 14);
}

function grainTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#909090";
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 900; i++) {
    const y = rnd(i) * 512;
    const a = 2 + rnd(i + 9) * 6;
    const v = rnd(i + 5) > 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${v},${v},${v},${0.04 + rnd(i + 2) * 0.16})`;
    g.lineWidth = 0.5 + rnd(i + 3) * 1.6;
    g.beginPath();
    const x0 = rnd(i + 7) * 1024 - 200;
    for (let x = 0; x <= 500 + rnd(i) * 500; x += 40) g.lineTo(x0 + x, y + Math.sin(x * 0.006 + i) * a);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** Soft palm shadow, drawn tiny so the linear upscale gives a real penumbra. */
function palmTexture() {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 200;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 320, 200);
  g.lineCap = "round";
  const frond = (x: number, y: number, ang: number, len: number, dark: number) => {
    g.strokeStyle = `rgba(0,0,0,${dark})`;
    let a = ang;
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      const nx = x + Math.cos(a) * (len / 34);
      const ny = y + Math.sin(a) * (len / 34);
      g.lineWidth = 2.4 * (1 - t) + 0.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(nx, ny);
      g.stroke();
      const l = Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)) * len * 0.34;
      for (const s of [-1, 1]) {
        const la = a + s * (1.05 - t * 0.5);
        g.lineWidth = 2.6 * (1 - t * 0.6);
        g.beginPath();
        g.moveTo(nx, ny);
        g.quadraticCurveTo(nx + Math.cos(la) * l * 0.6, ny + Math.sin(la) * l * 0.6, nx + Math.cos(la) * l, ny + Math.sin(la) * l + l * 0.22);
        g.stroke();
      }
      x = nx;
      y = ny;
      a += 0.022;
    }
  };
  frond(338, -12, 2.55, 190, 0.5);
  frond(330, 40, 2.95, 170, 0.42);
  frond(250, -20, 2.1, 150, 0.4);
  frond(345, 120, 3.3, 130, 0.36);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

function drawSeams(g: CanvasRenderingContext2D, W: number, H: number, n: number, strength: number) {
  const s = H / n;
  for (let i = 0; i < n; i++) {
    const y = i * s;
    const l = g.createLinearGradient(0, y, 0, y + s);
    l.addColorStop(0, `rgba(255,255,255,${0.35 * strength})`);
    l.addColorStop(0.05, "rgba(255,255,255,0)");
    l.addColorStop(0.86, "rgba(0,0,0,0)");
    l.addColorStop(0.97, `rgba(0,0,0,${0.22 * strength})`);
    l.addColorStop(1, `rgba(0,0,0,${0.75 * strength})`);
    g.fillStyle = l;
    g.fillRect(0, y, W, s + 1);
  }
}

function paintLettering(host: HTMLElement, W: number, H: number, w: number, h: number) {
  const n = slatCount(h);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const k = W / w;
  const s = H / n;
  const narrow = w < 760;
  for (let i = 0; i < n; i++) {
    const v = 238 + Math.round(rnd(i + 3) * 8);
    g.fillStyle = `rgb(${v},${v + 1},${v})`;
    g.fillRect(0, i * s, W, s + 1);
    if (narrow ? i >= n - 3 : true) {
      const x = narrow ? 0 : W * 0.79;
      g.fillStyle = STRIPES[(i * 1) % STRIPES.length];
      g.fillRect(x, i * s, W - x, s + 1);
    }
  }
  const box = host.getBoundingClientRect();
  const words = host.querySelectorAll<HTMLElement>("[data-word]");
  words.forEach((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    g.font = `700 ${size * k}px ${cs.fontFamily}`;
    (g as unknown as { letterSpacing: string }).letterSpacing = `${parseFloat(cs.letterSpacing) * k || 0}px`;
    g.textBaseline = "alphabetic";
    g.fillStyle = "#16120f";
    const m = g.measureText("H");
    const asc = m.fontBoundingBoxAscent;
    const desc = m.fontBoundingBoxDescent;
    const top = (r.top - box.top) * k + (r.height * k - (asc + desc)) / 2;
    g.fillText(el.textContent!.toUpperCase(), (r.left - box.left) * k, top + asc);
  });
  // paint worn off along the grain
  g.globalCompositeOperation = "source-over";
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(240,242,241,${0.12 + rnd(i) * 0.3})`;
    g.fillRect(rnd(i + 1) * W * 0.78, rnd(i + 4) * H, (6 + rnd(i + 8) * 50) * k, Math.max(0.6, rnd(i + 6) * 1.3) * k);
  }
  drawSeams(g, W, H, n, 1);
  return c;
}

function paintPhoto(img: HTMLImageElement, W: number, H: number, n: number, fx: number, fy: number) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const dw = img.naturalWidth * r;
  const dh = img.naturalHeight * r;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, (W - dw) * fx, (H - dh) * fy, dw, dh);
  drawSeams(g, W, H, n, 0.55);
  return c;
}

const tex = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

type Props = { host: RefObject<HTMLElement | null>; progress: RefObject<number>; onReady: () => void };

function Wall({ host, progress, onReady }: Props) {
  const { size, camera, gl, scene, invalidate } = useThree();
  const w = size.width;
  const h = size.height;
  const n = slatCount(h);
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ y: -10, x: 0, on: 0 });
  const tilt = useRef(new Float32Array(20));
  const born = useRef(-1);

  const shared = useMemo(() => {
    const grain = grainTexture();
    const palm = palmTexture();
    const time = { value: 0 };
    const blank = document.createElement("canvas");
    blank.width = blank.height = 1;
    const mats = [0, 1, 2].map((f) => {
      const m = new THREE.MeshStandardMaterial({ roughness: 0.62, bumpMap: grain, bumpScale: f === 0 ? 1.1 : 0.5, color: "#ffffff", map: tex(blank) });
      m.onBeforeCompile = (s) => {
        s.uniforms.uPalm = { value: palm };
        s.uniforms.uTime = time;
        s.uniforms.uAmt = { value: f === 0 ? 0.62 : 0.14 };
        s.uniforms.uView = view;
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;");
        s.fragmentShader = s.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vW;uniform sampler2D uPalm;uniform float uTime,uAmt;uniform vec2 uView;")
          .replace(
            "#include <opaque_fragment>",
            `vec2 pu=vW.xy/uView+.5; float a=max(.0,pu.x)*max(0.,pu.y);
             pu+=vec2(sin(uTime*.55+pu.y*2.4)*.012+sin(uTime*1.3+pu.x*5.)*.004,cos(uTime*.42+pu.x*2.)*.014);
             float sh=texture2D(uPalm,pu).r; outgoingLight*=mix(vec3(1.),mix(vec3(.60,.66,.76),vec3(1.),sh),uAmt*1.6*smoothstep(0.,.12,a+.06));
             #include <opaque_fragment>`,
          );
      };
      return m;
    });
    const view = { value: new THREE.Vector2(1, 1) };
    return { grain, palm, time, mats, view };
  }, []);

  useEffect(() => () => {
    shared.mats.forEach((m) => (m.map?.dispose(), m.dispose()));
    shared.grain.dispose();
    shared.palm.dispose();
  }, [shared]);

  const geo = useMemo(() => {
    const sh = h / n / PX;
    const inr = sh / (2 * Math.sqrt(3));
    const faces = [0, 1, 2].map((f) =>
      Array.from({ length: n }, (_, i) => {
        const g = new THREE.PlaneGeometry(w / PX + 0.04, sh, 1, 1);
        const uv = g.attributes.uv as THREE.BufferAttribute;
        for (let k = 0; k < 4; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / n);
        g.translate(0, 0, inr);
        g.rotateX((f * Math.PI * 2) / 3);
        return g;
      }),
    );
    return { faces, sh, inr };
  }, [w, h, n]);
  useEffect(() => () => geo.faces.flat().forEach((g) => g.dispose()), [geo]);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = 26;
    cam.aspect = w / h;
    cam.position.set(0, 0, h / PX / 2 / Math.tan((13 * Math.PI) / 180));
    cam.near = 0.5;
    cam.far = 100;
    cam.updateProjectionMatrix();
    shared.view.value.set(w / PX, h / PX);
    shared.grain.repeat.set(Math.max(1, w / 700), Math.max(1, h / 350));

    let dead = false;
    const k = Math.min(gl.getPixelRatio(), 2, 2880 / w);
    const W = Math.round(w * k);
    const H = Math.round(h * k);
    const set = (f: number, c: HTMLCanvasElement) => {
      if (dead) return;
      const m = shared.mats[f];
      m.map?.dispose();
      m.map = tex(c);
      gl.initTexture(m.map);
    };
    (async () => {
      await document.fonts.ready;
      if (dead || !host.current) return;
      set(0, paintLettering(host.current, W, H, w, h));
      // link the shader off the main thread; the HTML lettering stays up meanwhile
      await gl.compileAsync(scene, camera);
      if (dead) return;
      if (group.current) group.current.visible = true;
      if (born.current < 0) born.current = performance.now();
      invalidate();
      requestAnimationFrame(() => requestAnimationFrame(() => !dead && onReady()));
      const [a, b] = await Promise.all([load("/img/beds.webp"), load("/img/barista.webp")]);
      if (dead) return;
      const kp = Math.min(k, 1600 / w);
      set(1, paintPhoto(a, Math.round(w * kp), Math.round(h * kp), n, 0.4, 0.6));
      set(2, paintPhoto(b, Math.round(w * kp), Math.round(h * kp), n, 0.3, 0.35));
      onReady();
    })();
    return () => {
      dead = true;
    };
  }, [w, h, n, camera, gl, scene, host, invalidate, onReady, shared]);

  useEffect(() => {
    const el = host.current;
    if (!el || !matchMedia("(hover:hover)").matches) return;
    const mv = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.current = { y: (e.clientY - r.top) / r.height, x: (e.clientX - r.left) / r.width, on: 1 };
    };
    const out = () => (pointer.current.on = 0);
    el.addEventListener("pointermove", mv);
    el.addEventListener("pointerleave", out);
    return () => {
      el.removeEventListener("pointermove", mv);
      el.removeEventListener("pointerleave", out);
    };
  }, [host]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    shared.time.value += d * liveliness();
    const p = progress.current ?? 0;
    const age = born.current < 0 ? 0 : (performance.now() - Math.max(born.current, intro.open)) / 1000;
    const g = group.current;
    if (!g) return;
    for (let i = 0; i < n; i++) {
      const o = i / (n - 1);
      const t1 = THREE.MathUtils.smootherstep(p, 0.06 + o * 0.16, 0.26 + o * 0.16);
      const t2 = THREE.MathUtils.smootherstep(p, 0.54 + (1 - o) * 0.16, 0.74 + (1 - o) * 0.16);
      const ripT = THREE.MathUtils.clamp((age - 0.35 - o * 0.55) / 1.1, 0, 1);
      const ripple = Math.sin(ripT * Math.PI) * Math.exp(-ripT * 1.2) * 0.75;
      const q = pointer.current;
      const near = q.on * Math.exp(-Math.pow((q.y - (i + 0.5) / n) * 5, 2)) * (q.x - 0.5) * 0.42;
      tilt.current[i] = THREE.MathUtils.damp(tilt.current[i], near, 6, d);
      g.children[i].rotation.x = -(t1 + t2) * ((Math.PI * 2) / 3) + ripple + tilt.current[i];
    }
  });

  return (
    <group ref={group} visible={false}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, (h / PX) * (0.5 - (i + 0.5) / n), -geo.inr]}>
          {geo.faces.map((f, k) => (
            <mesh key={k} geometry={f[i]} material={shared.mats[k]} castShadow receiveShadow />
          ))}
        </group>
      ))}
    </group>
  );
}

export default function WallScene({ active, ...p }: Props & { active: boolean }) {
  return (
    <Canvas onCreated={({ gl }) => void (gl.debug.checkShaderErrors = false)} flat shadows="percentage" dpr={[1, 2]} frameloop={active ? "always" : "never"} gl={{ antialias: true, powerPreference: "high-performance" }} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <color attach="background" args={["#1b1613"]} />
      <ambientLight intensity={2.05} color="#f3f7ff" />
      <directionalLight position={[7, 9, 11]} intensity={1.75} color="#fff1da" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0006} shadow-normalBias={0.02} />
      <Wall {...p} />
    </Canvas>
  );
}
