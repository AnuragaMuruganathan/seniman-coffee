"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { liveliness } from "./useActive";

const rnd = (n: number) => {
  const x = Math.sin(n * 91.7 + 3.1) * 43758.5453;
  return x - Math.floor(x);
};
const ss = THREE.MathUtils.smoothstep;

/** Coffee bean: domed back, flattened face, S-shaped centre cut with raised lips. */
function beanGeometry(su: number, sv: number, detail: number) {
  const pos: number[] = [], uv: number[] = [], cut: number[] = [], idx: number[] = [];
  for (let j = 0; j <= sv; j++) {
    const v = (j / sv) * Math.PI;
    for (let i = 0; i <= su; i++) {
      const s = (i / su) * 2 - 1;
      const th = Math.PI * Math.sign(s) * (0.55 * Math.pow(Math.abs(s), 1.9) + 0.45 * Math.abs(s)) - Math.PI / 2;
      const r = Math.pow(Math.sin(v), 0.86);
      let x = Math.cos(v) * 1.0;
      let y = r * Math.cos(th) * 0.7 * (1 - 0.07 * x) + 0.03 * x * x;
      let z = Math.sin(th);
      const face = z < 0;
      // rounded shoulder into a nearly flat face
      z = face ? -0.27 * Math.pow(-z, 0.6) * Math.pow(r, 0.9) : 0.5 * z * r * (1 + 0.05 * x);
      let c = 0;
      if (face) {
        const yc = 0.03 * x * x + 0.055 * Math.sin(x * 2.7) + 0.014 * Math.sin(x * 8) + 0.006 * Math.sin(x * 23);
        const edge = 1 - ss(Math.abs(x), 0.6, 0.93);
        const d = (y - yc) / (0.034 + 0.012 * Math.sin(x * 5 + 1));
        c = Math.exp(-d * d) * edge;
        const lip = Math.exp(-Math.pow((Math.abs(y - yc) - 0.13) / 0.1, 2)) * edge;
        z += c * 0.2 - lip * 0.05;
      }
      if (detail) {
        const a1 = y * 6, a2 = z * 6;
        const f = Math.sin(x * 4.2 + a1 * 0.7) * Math.cos(a2 * 0.8 + x * 2) * 0.013 + Math.sin(x * 6 + a1 * 1.9 + Math.sin(a2)) * Math.sin(a1 * 1.3 - x * 3) * 0.007 + Math.sin(a1 * 4.2 + Math.sin(x * 5) * 2.2) * Math.sin(x * 9 + a2 * 2) * 0.0036;
        const k = 1 + f * detail * (1 - c);
        x *= k; y *= k; z *= k;
      }
      pos.push(x, y, z);
      uv.push(x * 0.75 + 0.5 + z * 0.3, y * 0.9 + (face ? 0 : 0.43));
      cut.push(c);
      if (j < sv && i < su) {
        const a = j * (su + 1) + i, b = a + su + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aCut", new THREE.Float32BufferAttribute(cut, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  // weld the normals along the seam
  const n = g.attributes.normal as THREE.BufferAttribute;
  for (let j = 0; j <= sv; j++) {
    const a = j * (su + 1), b = a + su;
    const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l);
    n.setXYZ(b, x / l, y / l, z / l);
  }
  return g;
}

function skinTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8c8c8c";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = rnd(i) > 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${v},${v},${v},${0.03 + rnd(i + 1) * 0.1})`;
    g.lineWidth = 0.6 + rnd(i + 2) * 2.2;
    const x = rnd(i + 3) * 512, y = rnd(i + 4) * 512, l = 10 + rnd(i + 5) * 60;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + l / 2, y + (rnd(i + 6) - 0.5) * 16, x + l, y + (rnd(i + 7) - 0.5) * 12);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// linear roast ramp: green, yellow, cinnamon, full city
const RAMP = ["#9db08a", "#cba561", "#7f4724", "#4a2717"].map((c) => new THREE.Color(c));
const CHAFF = ["#8b8f6c", "#d9bd85", "#b98a56", "#8a5a35"].map((c) => new THREE.Color(c));
const ramp = (a: THREE.Color[], t: number, out: THREE.Color) => {
  const x = THREE.MathUtils.clamp(t, 0, 0.9999) * (a.length - 1);
  const i = Math.floor(x);
  return out.lerpColors(a[i], a[i + 1], x - i);
};

function useBeanMaterial() {
  const m = useMemo(() => {
    const skin = skinTexture();
    const chaff = { value: new THREE.Color() };
    const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.7, bumpMap: skin, bumpScale: 7, roughnessMap: skin, clearcoatRoughness: 0.42 });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uChaff = chaff;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aCut;varying float vCut;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCut=aCut;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vCut;uniform vec3 uChaff;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
           float mott=texture2D(bumpMap,vBumpMapUv*.31).r; float fine=texture2D(bumpMap,vBumpMapUv*1.7).r; diffuseColor.rgb*=.34+mott*.72+fine*.5;
           float rim=smoothstep(.05,.35,vCut)*(1.-smoothstep(.7,1.,vCut));
           diffuseColor.rgb=mix(diffuseColor.rgb,uChaff,rim*.75*fine*1.5);
           diffuseColor.rgb*=1.-smoothstep(.6,1.,vCut)*.6;`,
        );
    };
    return { mat, skin, chaff };
  }, []);
  useEffect(() => () => (m.mat.dispose(), m.skin.dispose()), [m]);
  return m;
}

function Beans({ progress }: { progress: RefObject<number> }) {
  const { size, viewport, gl, scene, camera } = useThree();
  useEffect(() => {
    let dead = false;
    // two frames so the environment map is in place before the program is linked
    requestAnimationFrame(() => requestAnimationFrame(async () => {
      await gl.compileAsync(scene, camera);
      if (!dead && root.current) root.current.visible = true;
    }));
    return () => {
      dead = true;
    };
  }, [gl, scene, camera]);
  const wide = size.width >= 900;
  const count = wide ? 460 : 260;
  const { mat, chaff } = useBeanMaterial();
  const big = useMemo(() => beanGeometry(360, 180, 1), []);
  const small = useMemo(() => beanGeometry(40, 20, 1.4), []);
  useEffect(() => () => (big.dispose(), small.dispose()), [big, small]);
  const hero = useRef<THREE.Mesh>(null);
  const inst = useRef<THREE.InstancedMesh>(null);
  const root = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const sp = useRef(0);
  const time = useRef(0);
  const tmp = useMemo(() => ({ o: new THREE.Object3D(), a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), e: new THREE.Euler(), col: new THREE.Color() }), []);

  useEffect(() => {
    for (let i = 0; i < count; i++) {
      const v = 0.84 + rnd(i + 40) * 0.32;
      inst.current!.setColorAt(i, tmp.col.setRGB(v, v * (0.97 + rnd(i) * 0.05), v * 0.98));
    }
    inst.current!.instanceColor!.needsUpdate = true;
  }, [count, tmp]);

  // Stacked layout: keep the beans inside the gap between the heading and the stage text.
  const fit = useRef({ s: 0.56, y: 0.1 });
  useEffect(() => {
    if (wide) return;
    const UP = 2.2, DOWN = 2.8; // how far the beans reach from the centre, in scene units
    const measure = () => {
      const sec = gl.domElement.closest<HTMLElement>(".roast");
      const list = sec?.querySelector(".stages")?.getBoundingClientRect();
      const head = sec?.querySelector("h2")?.getBoundingClientRect();
      if (!sec || !list || !head) return;
      const top0 = gl.domElement.getBoundingClientRect().top;
      const tallest = Math.max(...[...sec.querySelectorAll<HTMLElement>(".stage")].map((e) => e.offsetHeight));
      const from = head.bottom - top0;
      const to = (sec.dataset.live === undefined ? list.top : list.bottom - tallest) - top0;
      const unit = viewport.height / size.height;
      const s = Math.min(0.7, Math.max(0.2, ((to - from) * unit) / (UP + DOWN)));
      const mid = (size.height / 2 - (from + to) / 2) * unit;
      fit.current = { s, y: mid + ((DOWN - UP) / 2) * s };
    };
    measure();
    document.fonts.ready.then(measure);
  }, [wide, gl, size.width, size.height, viewport.height]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    sp.current = THREE.MathUtils.damp(sp.current, progress.current ?? 0, 7, d);
    const p = sp.current;
    const live = liveliness();
    const t = (time.current += d * live);
    const roast = ss(p, 0.1, 0.84);
    ramp(RAMP, roast, mat.color);
    ramp(CHAFF, roast, chaff.value);
    mat.roughness = 1.35 - roast * 0.35;
    mat.clearcoat = Math.max(0, roast - 0.55) * 0.75;
    const crack = Math.exp(-Math.pow((p - 0.6) / 0.045, 2));
    const drum = ss(p, 0.18, 0.36);
    spin.current += d * live * (0.15 + drum * 1.15 * (1 - ss(p, 0.68, 0.82)));

    const s = wide ? 1 : fit.current.s;
    root.current!.scale.setScalar(s);
    root.current!.position.set(wide ? viewport.width * 0.2 : 0, wide ? 0 : fit.current.y, 0);

    const h = hero.current!;
    const jit = crack * 0.05;
    h.position.set(Math.sin(t * 61) * jit, 0.15 + Math.sin(t * 0.8) * 0.05 + Math.sin(t * 73) * jit, ss(p, 0.72, 0.9) * 0.5);
    h.rotation.set(-0.3 + Math.sin(t * 0.5) * 0.06 - ss(p, 0.7, 0.95) * 0.25, Math.PI + 0.5 - (ss(p, 0.17, 0.33) + ss(p, 0.42, 0.58) + ss(p, 0.67, 0.85)) * Math.PI * 2 - p * 0.5, 0.6 + Math.sin(t * 0.37) * 0.05 - p * 0.35);
    h.scale.setScalar(1.18 * (0.86 + ss(p, 0.4, 0.66) * 0.17 + crack * 0.03));

    const { o, a, b, c, q, q2, e } = tmp;
    const halfW = viewport.width / 2 / s;
    for (let i = 0; i < count; i++) {
      const r1 = rnd(i + 1), r2 = rnd(i + 200), r3 = rnd(i + 400), r4 = rnd(i + 600);
      const wAB = ss(p, 0.1 + r4 * 0.12, 0.3 + r4 * 0.12);
      const wBC = ss(p, 0.66 + r4 * 0.08, 0.82 + r4 * 0.08);
      // loose pour
      const fall = (r2 * 9 + t * (0.28 + r3 * 0.3)) % 9;
      const sparse = i % 7 === 0 ? 1 : 0;
      a.set(wide ? -1.9 + r1 * 5.2 : (r1 - 0.5) * halfW * 2, 4.5 - fall, (wide ? -3.2 : -1.6) + r3 * (wide ? 3 : 1.2) - (1 - sparse) * 2.4);
      // tumbling drum
      const ang = r1 * Math.PI * 2 + spin.current * (1 + (r3 - 0.5) * 0.25);
      const rad = 1.85 + Math.pow(r2, 0.6) * 0.78 + Math.sin(ang * 3 + r4 * 6) * 0.08;
      b.set(Math.cos(ang) * rad, Math.sin(ang) * rad * (wide ? 0.94 : 0.72), (r3 - 0.5) * 2.4 - 0.5);
      // cooling tray
      const half = count / 2, under = i >= half ? 1 : 0;
      const k = (i - under * half) / half, tr = Math.sqrt(k) * 2.4 * (1 - under * 0.06), ta = i * 2.39996 + under + spin.current * 0.35;
      const tx = Math.cos(ta) * tr, tz = Math.sin(ta) * tr;
      const heap = 0.5 * (1 - tr / 2.45) + r2 * 0.16 - under * 0.2;
      c.set(tx, -1.3 + heap + tz * -0.4, tz * 0.9 - 0.3);
      o.position.copy(a).lerp(b, wAB).lerp(c, wBC);
      e.set(r1 * 6 + t * (0.3 + r2 * 0.6) * (1 - wAB) + ang * 1.6, r2 * 6 + t * 0.25 * (1 - wAB), r3 * 6 + ang);
      q.setFromEuler(e);
      e.set(1.1 + (r2 - 0.5) * 0.9 + (r4 > 0.5 ? Math.PI : 0), (r3 - 0.5) * 0.9, r1 * 6.28);
      q2.setFromEuler(e);
      o.quaternion.copy(q).slerp(q2, wBC);
      const window = wide ? 1 : ss(a.y, -2.1, -1.4) * (1 - ss(a.y, 1.6, 2.3));
      const appear = Math.max(0.0001, sparse ? window + (1 - window) * wAB : wAB);
      o.scale.setScalar(0.2 * (0.86 + roast * 0.18) * (0.9 + r2 * 0.2) * appear * (1 + wBC * 0.22));
      o.updateMatrix();
      inst.current!.setMatrixAt(i, o.matrix);
    }
    inst.current!.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={root} visible={false}>
      <mesh ref={hero} geometry={big} material={mat} castShadow />
      <instancedMesh key={count} ref={inst} args={[small, mat, count]} castShadow receiveShadow frustumCulled={false} />
    </group>
  );
}

export default function BeanScene({ progress, active }: { progress: RefObject<number>; active: boolean }) {
  return (
    <Canvas onCreated={({ gl }) => void (gl.debug.checkShaderErrors = false)} shadows="percentage" dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ position: [0, 0, 9], fov: 34 }} gl={{ alpha: true, antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <directionalLight position={[-3.5, 5, 8]} intensity={4} color="#fff0dc" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={8} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0008} shadow-normalBias={0.02} />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={["#39393a"]} />
        <Lightformer intensity={5} position={[-4, 4, 4]} scale={[5, 3, 1]} color="#fff4e2" />
        <Lightformer intensity={2.2} position={[6, 1, 2]} scale={[2, 6, 1]} color="#cfe4ee" />
        <Lightformer intensity={1.4} position={[0, -5, 2]} rotation-x={-Math.PI / 2} scale={[8, 6, 1]} color="#c99a5c" />
      </Environment>
      <Beans progress={progress} />
    </Canvas>
  );
}
