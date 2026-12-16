import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

/* --------------------------------------------------------------------------
   Pointer + motion preferences shared by the scene
   -------------------------------------------------------------------------- */
const pointer = { x: 0, y: 0 };

function usePointerTracking() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}

/* --------------------------------------------------------------------------
   Scene objects
   -------------------------------------------------------------------------- */
function Core({ reduced }: { reduced: boolean }) {
  return (
    <Float speed={reduced ? 0 : 1.4} rotationIntensity={0.4} floatIntensity={0.6}>
      <mesh>
        <icosahedronGeometry args={[1.05, 12]} />
        <MeshDistortMaterial
          color="#141a4a"
          emissive="#3b52ff"
          emissiveIntensity={0.55}
          roughness={0.22}
          metalness={0.85}
          distort={0.38}
          speed={reduced ? 0 : 1.6}
        />
      </mesh>
    </Float>
  );
}

function Cage() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.12;
    ref.current.rotation.x += dt * 0.05;
  });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[1.85, 1]} />
      <meshBasicMaterial color="#7a8bff" wireframe transparent opacity={0.28} />
    </mesh>
  );
}

function Rings() {
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.z += dt * 0.08;
  });
  const rings: [number, number, number, string][] = [
    [2.35, 0.9, 0.2, '#3b82ff'],
    [2.7, -0.6, 0.9, '#8b5cf6'],
    [3.05, 0.2, -0.7, '#c4b5fd'],
  ];
  return (
    <group ref={group}>
      {rings.map(([r, rx, ry, c], i) => (
        <mesh key={i} rotation={[rx, ry, 0]}>
          <torusGeometry args={[r, 0.006, 8, 200]} />
          <meshBasicMaterial color={c} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/** Small "modules" orbiting the core, like services around a system. */
function Modules() {
  const group = useRef<THREE.Group>(null);
  const items = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        angle: (i / 9) * Math.PI * 2,
        radius: 2.5 + (i % 3) * 0.35,
        tilt: (i % 3) * 0.5 - 0.5,
        size: 0.1 + (i % 3) * 0.04,
        color: i % 2 ? '#8b5cf6' : '#3b82ff',
      })),
    [],
  );
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.25;
  });
  return (
    <group ref={group}>
      {items.map((m, i) => (
        <mesh
          key={i}
          position={[Math.cos(m.angle) * m.radius, m.tilt, Math.sin(m.angle) * m.radius]}
          rotation={[m.angle, m.angle * 2, 0]}
        >
          <boxGeometry args={[m.size * 1.6, m.size * 1.6, m.size * 1.6]} />
          <meshStandardMaterial color={m.color} emissive={m.color} emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 3;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      a[i * 3] = r * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      a[i * 3 + 2] = r * Math.cos(ph);
    }
    return a;
  }, [count]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.025;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.028} color="#9db7ff" transparent opacity={0.75} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/** Tilts the whole scene toward the pointer and scales it to the canvas size. */
function Rig({ children, reduced }: { children: ReactNode; reduced: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const fit = Math.min(1.1, Math.max(0.55, viewport.width / 5.6));

  useFrame((state, dt) => {
    const g = ref.current;
    if (!g || reduced) return;
    const k = 1 - Math.pow(0.001, dt); // frame-rate independent smoothing
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, pointer.y * 0.28, k);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.x * 0.45 + state.clock.elapsedTime * 0.08, k);
  });

  return (
    <group ref={ref} scale={fit}>
      {children}
    </group>
  );
}

/* --------------------------------------------------------------------------
   Safety net: if WebGL is unavailable, the CSS glow behind the hero remains.
   -------------------------------------------------------------------------- */
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

/* --------------------------------------------------------------------------
   Exported island
   -------------------------------------------------------------------------- */
export default function Hero3D() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [small, setSmall] = useState(false);

  usePointerTracking();

  useEffect(() => {
    setReduced(matchMedia('(prefers-reduced-motion: reduce)').matches);
    setSmall(matchMedia('(max-width: 767px)').matches);
  }, []);

  // Stop rendering while the hero is off-screen to save battery.
  useEffect(() => {
    if (!wrap.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      style={{ position: 'absolute', inset: 0, opacity: ready ? 1 : 0, transition: 'opacity 1.2s ease' }}
      aria-hidden="true"
    >
      <Boundary>
        <Canvas
          frameloop={visible ? (reduced ? 'demand' : 'always') : 'never'}
          dpr={[1, small ? 1.5 : 2]}
          camera={{ position: [0, 0, 7.5], fov: 45 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={() => setReady(true)}
        >
          <ambientLight intensity={0.35} />
          <pointLight position={[4, 3, 4]} intensity={60} color="#4f7bff" />
          <pointLight position={[-4, -2, -3]} intensity={45} color="#8b5cf6" />
          <pointLight position={[0, 0, 3]} intensity={14} color="#ffffff" />
          <Suspense fallback={null}>
            <Rig reduced={reduced}>
              <Core reduced={reduced} />
              <Cage />
              <Rings />
              <Modules />
              <Particles count={small ? 450 : 1100} />
            </Rig>
          </Suspense>
        </Canvas>
      </Boundary>
    </div>
  );
}
