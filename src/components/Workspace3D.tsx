import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { stage, KEYS, DEVICE_DIMS, FIT_MIX, BASE_FOV, type Key } from '../lib/stage';

/* ==========================================================================
   Helpers
   ========================================================================== */
const pointer = { x: 0, y: 0 };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ==========================================================================
   Canvas-drawn textures (real fonts, no external assets)
   ========================================================================== */
type ScreenSpec = { title: string; sub: string; w: number; h: number; lines: string[] };

const SPECS: ScreenSpec[] = [
  {
    title: 'Skills', sub: 'skills.tsx  /  keep scrolling', w: 1024, h: 640,
    lines: ['const stack = [', '  "React", "Node.js", "NestJS",', '  "TypeScript", "MySQL", "Docker",', '];'],
  },
  {
    title: 'Experience', sub: 'career.log  /  6 years', w: 1280, h: 720,
    lines: ['> TCG Digital', '> Block Stack', '> Crecientech', '> Edvantage Point'],
  },
  {
    title: 'Education', sub: 'education.json', w: 768, h: 1024,
    lines: ['{', '  "degree": "B.Tech",', '  "field": "Electronics",', '}'],
  },
];

function paintScreen(canvas: HTMLCanvasElement, s: ScreenSpec) {
  const ctx = canvas.getContext('2d')!;
  const { width: w, height: h } = canvas;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0a0d28');
  bg.addColorStop(1, '#1b1040');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.75, h * 0.25, 0, w * 0.75, h * 0.25, w * 0.65);
  glow.addColorStop(0, 'rgba(59,130,255,0.45)');
  glow.addColorStop(1, 'rgba(59,130,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

  const bar = h * 0.07;
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 0, w, bar);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.arc(bar * 0.6 + i * bar * 0.55, bar / 2, bar * 0.14, 0, Math.PI * 2); ctx.fill();
  });

  ctx.textBaseline = 'alphabetic';
  ctx.font = `500 ${Math.round(h * 0.03)}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.fillStyle = 'rgba(154,163,255,0.55)';
  s.lines.forEach((l, i) => ctx.fillText(l, w * 0.08, h * 0.66 + i * h * 0.05));

  const size = Math.round(Math.min(h * 0.2, w * 0.13));
  ctx.font = `800 ${size}px "Bricolage Grotesque", system-ui, sans-serif`;
  const tg = ctx.createLinearGradient(0, 0, w * 0.7, 0);
  tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#8fa8ff');
  ctx.fillStyle = tg; ctx.fillText(s.title, w * 0.08, h * 0.46);

  ctx.font = `500 ${Math.round(h * 0.034)}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.fillStyle = '#9aa3ff'; ctx.fillText(s.sub, w * 0.08, h * 0.54);
}

function useScreenTextures() {
  const items = useMemo(
    () =>
      SPECS.map((s) => {
        const canvas = document.createElement('canvas');
        canvas.width = s.w; canvas.height = s.h;
        paintScreen(canvas, s);
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        return { tex, canvas, spec: s };
      }),
    [],
  );
  // Repaint once the web fonts are available.
  useEffect(() => {
    const fonts = (document as any).fonts;
    if (!fonts?.load) return;
    Promise.all([fonts.load('800 100px "Bricolage Grotesque"'), fonts.load('500 20px "JetBrains Mono"')])
      .then(() => items.forEach((it) => { paintScreen(it.canvas, it.spec); it.tex.needsUpdate = true; }))
      .catch(() => {});
  }, [items]);
  return items.map((i) => i.tex);
}

function useKeyboardTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
    const g = c.getContext('2d')!;
    g.fillStyle = '#12131b'; g.fillRect(0, 0, 1024, 640);
    const rows = [14, 14, 13, 13, 9];
    let y = 40;
    rows.forEach((n, r) => {
      const kw = (944 - (n - 1) * 8) / n;
      for (let i = 0; i < n; i++) {
        const x = 40 + i * (kw + 8);
        g.fillStyle = '#1f2133'; g.strokeStyle = 'rgba(120,140,255,0.18)'; g.lineWidth = 2;
        g.beginPath(); g.roundRect(x, y, kw, 62, 8); g.fill(); g.stroke();
      }
      y += 74;
    });
    g.fillStyle = '#181a28'; g.strokeStyle = 'rgba(120,140,255,0.18)';
    g.beginPath(); g.roundRect(352, 440, 320, 170, 14); g.fill(); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, []);
}

function useCodeCardTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320;
    const g = c.getContext('2d')!;
    g.fillStyle = 'rgba(14,16,44,0.9)'; g.beginPath(); g.roundRect(2, 2, 508, 316, 22); g.fill();
    g.strokeStyle = 'rgba(120,140,255,0.55)'; g.lineWidth = 3; g.stroke();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(30 + i * 24, 28, 7, 0, 7); g.fill(); });
    const rnd = mulberry32(7);
    const cols = ['#3b82ff', '#8b5cf6', '#c4b5fd', '#e5e7ff'];
    for (let i = 0; i < 9; i++) {
      const indent = (i % 3) * 26;
      g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.globalAlpha = 0.75;
      g.beginPath(); g.roundRect(34 + indent, 62 + i * 27, 60 + rnd() * 240, 10, 5); g.fill();
    }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }, []);
}

/* ==========================================================================
   Devices
   ========================================================================== */
type Reg = (i: number, o: THREE.Object3D | null) => void;
const shell = { color: '#171923', metalness: 0.85, roughness: 0.35 };

function Laptop({ reg, tex }: { reg: Reg; tex: THREE.Texture[] }) {
  const keys = useKeyboardTexture();
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[3.2, 0.1, 2.2]} />
        <meshStandardMaterial {...shell} />
      </mesh>
      <mesh position={[0, 0.102, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.0, 1.88]} />
        <meshBasicMaterial map={keys} toneMapped={false} />
      </mesh>
      <group position={[0, 0.1, -1.1]} rotation={[-0.2, 0, 0]}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[3.2, 2.0, 0.06]} />
          <meshStandardMaterial {...shell} />
        </mesh>
        <mesh ref={(o) => reg(0, o)} position={[0, 1.0, 0.032]}>
          <planeGeometry args={[3.0, 1.875]} />
          <meshBasicMaterial map={tex[0]} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Monitor({ reg, tex }: { reg: Reg; tex: THREE.Texture[] }) {
  return (
    <group position={[-7, 0, -4.5]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 0.04, 0]}><boxGeometry args={[1.8, 0.08, 1.0]} /><meshStandardMaterial {...shell} /></mesh>
      <mesh position={[0, 0.85, -0.2]}><boxGeometry args={[0.28, 1.5, 0.12]} /><meshStandardMaterial {...shell} /></mesh>
      <mesh position={[0, 2.3, 0]}><boxGeometry args={[4.9, 2.8, 0.1]} /><meshStandardMaterial {...shell} /></mesh>
      <mesh ref={(o) => reg(1, o)} position={[0, 2.3, 0.056]}>
        <planeGeometry args={[4.7, 2.644]} />
        <meshBasicMaterial map={tex[1]} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Tablet({ reg, tex }: { reg: Reg; tex: THREE.Texture[] }) {
  return (
    <group position={[6.5, 0, -2.5]} rotation={[0, -0.5, 0]}>
      <mesh position={[0, 0.04, -0.2]}><boxGeometry args={[1.6, 0.08, 1.1]} /><meshStandardMaterial {...shell} /></mesh>
      <group position={[0, 0.15, -0.25]} rotation={[-0.15, 0, 0]}>
        <mesh position={[0, 1.65, 0]}><boxGeometry args={[2.5, 3.3, 0.08]} /><meshStandardMaterial {...shell} /></mesh>
        <mesh ref={(o) => reg(2, o)} position={[0, 1.65, 0.045]}>
          <planeGeometry args={[2.3, 3.07]} />
          <meshBasicMaterial map={tex[2]} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Desk accessories that give the laptop shot scale and depth. */
function DeskProps() {
  return (
    <group>
      {/* desk slab */}
      <mesh position={[0, -0.1, 0.2]}><boxGeometry args={[9, 0.2, 5]} /><meshStandardMaterial color="#0d0e16" metalness={0.5} roughness={0.55} /></mesh>
      {/* mug */}
      <group position={[2.7, 0, 1.3]}>
        <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.22, 0.2, 0.44, 24]} /><meshStandardMaterial color="#e8e9f5" roughness={0.4} /></mesh>
        <mesh position={[0.24, 0.22, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.1, 0.03, 8, 20]} /><meshStandardMaterial color="#e8e9f5" roughness={0.4} /></mesh>
        <mesh position={[0, 0.43, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.19, 24]} /><meshStandardMaterial color="#3b2a1f" roughness={0.2} /></mesh>
      </group>
      {/* books */}
      <group position={[-3.0, 0, 0.9]} rotation={[0, 0.3, 0]}>
        {[['#3b82ff', 0.14, 1.0], ['#8b5cf6', 0.12, 0.9], ['#1e2240', 0.16, 0.95]].map(([c, h, w], i) => {
          const y = [0.07, 0.2, 0.34][i];
          return (
            <mesh key={i} position={[(i - 1) * 0.04, y, 0]} rotation={[0, i * 0.15, 0]}>
              <boxGeometry args={[(w as number) * 1.1, h as number, 0.75]} />
              <meshStandardMaterial color={c as string} roughness={0.6} />
            </mesh>
          );
        })}
      </group>
      {/* lamp */}
      <group position={[-3.2, 0, -1.0]}>
        <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.28, 0.32, 0.08, 24]} /><meshStandardMaterial {...shell} /></mesh>
        <mesh position={[0, 0.8, 0]} rotation={[0, 0, 0.12]}><boxGeometry args={[0.05, 1.5, 0.05]} /><meshStandardMaterial {...shell} /></mesh>
        <mesh position={[0.18, 1.55, 0]} rotation={[0, 0, 0.5]}><coneGeometry args={[0.28, 0.4, 24, 1, true]} /><meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={1.4} side={THREE.DoubleSide} /></mesh>
        <pointLight position={[0.3, 1.4, 0.2]} intensity={8} color="#a78bfa" distance={9} />
      </group>
    </group>
  );
}

/* ==========================================================================
   Atmosphere: floor, floating shapes, code cards, particles
   ========================================================================== */
function Floor() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.21, 0]}>
        <circleGeometry args={[110, 64]} />
        <meshStandardMaterial color="#080911" metalness={0.6} roughness={0.55} />
      </mesh>
      <gridHelper args={[220, 110, '#2b3a8f', '#131840']} position={[0, -0.2, 0]} />
    </group>
  );
}

const AVOID: [number, number, number][] = [[0, 1.5, 3], [-5.1, 2.3, -1], [5.1, 1.8, -0.3]];

function Floaters({ count }: { count: number }) {
  const items = useMemo(() => {
    const r = mulberry32(42);
    const out: { p: [number, number, number]; s: number; k: number; c: string; solid: boolean }[] = [];
    let guard = 0;
    while (out.length < count && guard++ < 600) {
      const p: [number, number, number] = [(r() - 0.5) * 34, 0.6 + r() * 8, -16 + r() * 19];
      if (AVOID.some((a) => Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]) < 3.4)) continue;
      out.push({ p, s: 0.3 + r() * 0.7, k: out.length % 4, c: r() > 0.5 ? '#3b82ff' : '#8b5cf6', solid: r() > 0.55 });
    }
    return out;
  }, [count]);

  return (
    <group>
      {items.map((it, i) => (
        <Float key={i} speed={0.8 + (i % 5) * 0.3} rotationIntensity={1.4} floatIntensity={1.6}>
          <mesh position={it.p} scale={it.s}>
            {it.k === 0 && <octahedronGeometry args={[1, 0]} />}
            {it.k === 1 && <torusGeometry args={[1, 0.18, 12, 40]} />}
            {it.k === 2 && <boxGeometry args={[1.2, 1.2, 1.2]} />}
            {it.k === 3 && <icosahedronGeometry args={[1, 0]} />}
            {it.solid ? (
              <meshStandardMaterial color={it.c} emissive={it.c} emissiveIntensity={0.55} roughness={0.3} metalness={0.5} />
            ) : (
              <meshBasicMaterial color={it.c} wireframe transparent opacity={0.55} />
            )}
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function CodeCards({ count }: { count: number }) {
  const tex = useCodeCardTexture();
  const items = useMemo(() => {
    const r = mulberry32(9);
    const out: { p: [number, number, number]; ry: number; s: number }[] = [];
    let guard = 0;
    while (out.length < count && guard++ < 400) {
      const p: [number, number, number] = [(r() - 0.5) * 30, 1 + r() * 7, -14 + r() * 15];
      if (AVOID.some((a) => Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]) < 3.6)) continue;
      out.push({ p, ry: (r() - 0.5) * 1.1, s: 0.9 + r() * 0.9 });
    }
    return out;
  }, [count]);
  return (
    <group>
      {items.map((it, i) => (
        <Float key={i} speed={0.6 + (i % 4) * 0.25} rotationIntensity={0.15} floatIntensity={1.1}>
          <mesh position={it.p} rotation={[0, it.ry, 0]} scale={it.s}>
            <planeGeometry args={[2.4, 1.5]} />
            <meshBasicMaterial map={tex} transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const r = mulberry32(3);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (r() - 0.5) * 60;
      a[i * 3 + 1] = r() * 16;
      a[i * 3 + 2] = -24 + r() * 36;
    }
    return a;
  }, [count]);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.004; });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.05} color="#9db7ff" transparent opacity={0.7} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/* ==========================================================================
   Camera rig: flies between wide shots and "zoom into screen" shots
   ========================================================================== */
type Pose = { pos: THREE.Vector3; look: THREE.Vector3 };

function CameraRig({ screens }: { screens: React.MutableRefObject<(THREE.Object3D | null)[]> }) {
  const { camera, size } = useThree();
  const s = useMemo(() => ({
    a: { pos: new THREE.Vector3(), look: new THREE.Vector3() } as Pose,
    b: { pos: new THREE.Vector3(), look: new THREE.Vector3() } as Pose,
    pos: new THREE.Vector3(), look: new THREE.Vector3(),
    c: new THREE.Vector3(), n: new THREE.Vector3(), q: new THREE.Quaternion(),
    fit: [1, 1, 1] as number[], fov: BASE_FOV,
  }), []);

  const evalKey = (k: Key, aspect: number, wk: number, out: Pose) => {
    if (k.kind === 'wide') {
      out.pos.set(k.pos[0], k.pos[1], k.pos[2] * wk);
      out.look.set(k.look[0], k.look[1], k.look[2]);
      return;
    }
    const obj = screens.current[k.device];
    if (!obj) { out.pos.set(0, 2, 8); out.look.set(0, 1, 0); return; }
    obj.updateWorldMatrix(true, false);
    obj.getWorldPosition(s.c);
    obj.getWorldQuaternion(s.q);
    s.n.set(0, 0, 1).applyQuaternion(s.q);
    const [w, h] = DEVICE_DIMS[k.device];
    const th = Math.tan(THREE.MathUtils.degToRad(BASE_FOV) / 2);
    const dH = h / 2 / th, dW = w / 2 / (th * aspect);
    const base = THREE.MathUtils.lerp(Math.min(dH, dW), Math.max(dH, dW), FIT_MIX[k.device]);
    s.fit[k.device] = base;
    out.pos.copy(s.c).addScaledVector(s.n, base * k.scale);
    out.look.copy(s.c);
  };

  useFrame((state) => {
    const aspect = size.width / size.height;
    const wk = clamp(Math.pow(1.78 / aspect, 0.6), 1, 2.2); // back off on tall/narrow screens
    const p = stage.p;

    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const A = KEYS[i], B = KEYS[i + 1];
    const t = clamp((p - A.p) / (B.p - A.p));
    const sameHold = A.kind === 'near' && B.kind === 'near' && A.device === B.device;
    const e = sameHold ? t : easeInOut(t);

    evalKey(A, aspect, wk, s.a);
    evalKey(B, aspect, wk, s.b);
    s.pos.lerpVectors(s.a.pos, s.b.pos, e);
    s.look.lerpVectors(s.a.look, s.b.look, e);

    const time = state.clock.elapsedTime;
    s.pos.x += pointer.x * 0.25 + Math.sin(time * 0.35) * 0.05;
    s.pos.y += -pointer.y * 0.15 + Math.cos(time * 0.3) * 0.04;
    camera.position.copy(s.pos);
    camera.lookAt(s.look);

    // Subtle FOV "punch" while scrolling fast -> sense of speed.
    const cam = camera as THREE.PerspectiveCamera;
    const wantFov = BASE_FOV + Math.min(9, stage.v * 260);
    if (Math.abs(cam.fov - wantFov) > 0.05) {
      s.fov += (wantFov - s.fov) * 0.15;
      cam.fov = s.fov;
      cam.updateProjectionMatrix();
    }

    // Dim each device screen as we get close so the DOM panel on top stays readable.
    screens.current.forEach((obj, d) => {
      if (!obj) return;
      obj.getWorldPosition(s.c);
      const rel = cam.position.distanceTo(s.c) / s.fit[d];
      const bright = 0.12 + 0.88 * THREE.MathUtils.smoothstep(rel, 1.5, 4);
      ((obj as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setScalar(bright);
    });
  });
  return null;
}

/* ==========================================================================
   Scene + island
   ========================================================================== */
function Scene({ small }: { small: boolean }) {
  const screens = useRef<(THREE.Object3D | null)[]>([null, null, null]);
  const reg: Reg = (i, o) => { screens.current[i] = o; };
  const tex = useScreenTextures();

  return (
    <>
      <color attach="background" args={['#06060b']} />
      <fog attach="fog" args={['#06060b', 22, 70]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 6]} intensity={0.9} color="#cfd8ff" />
      <pointLight position={[0, 3, 4]} intensity={30} color="#4f7bff" distance={20} />
      <pointLight position={[-8, 4, -3]} intensity={40} color="#8b5cf6" distance={26} />
      <pointLight position={[8, 3, 0]} intensity={30} color="#3b82ff" distance={26} />

      <Floor />
      <Laptop reg={reg} tex={tex} />
      <DeskProps />
      <Monitor reg={reg} tex={tex} />
      <Tablet reg={reg} tex={tex} />
      <Floaters count={small ? 14 : 26} />
      <CodeCards count={small ? 5 : 9} />
      <Particles count={small ? 700 : 1800} />
      <CameraRig screens={screens} />
    </>
  );
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Workspace3D() {
  const wrap = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [small, setSmall] = useState(false);

  useEffect(() => {
    // Only run the 3D stage when the scroll experience is active (JS + motion allowed).
    setEnabled(document.documentElement.classList.contains('js'));
    setSmall(matchMedia('(max-width: 767px)').matches);
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const target = wrap.current?.closest('.stage');
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '20% 0px' });
    io.observe(target);
    return () => io.disconnect();
  }, [enabled]);

  if (!enabled) return <div ref={wrap} />;

  return (
    <div ref={wrap} style={{ position: 'absolute', inset: 0 }}>
      <Boundary>
        <Canvas
          frameloop={visible ? 'always' : 'never'}
          dpr={[1, small ? 1.5 : 1.75]}
          camera={{ position: [0, 2.4, 9.5], fov: BASE_FOV, near: 0.1, far: 200 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <Suspense fallback={null}>
            <Scene small={small} />
          </Suspense>
        </Canvas>
      </Boundary>
    </div>
  );
}
