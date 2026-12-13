import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Html, useGLTF } from '@react-three/drei';
import Studio from './Studio';
import * as THREE from 'three';
import { buildComplex } from '../lib/complex';

/** Where the model sits: true puts it in the right ~46% of the frame. */
type Framing = { offset: boolean };


const PAPER = '#F5F3EE';

/** A soft painted backdrop: pale pigment washes behind the model, drawn once to a texture. */
function makeBackdrop(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const g = c.getContext('2d')!;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, c.width, c.height);
  const wash = (u: number, v: number, r: number, rgb: string, a: number) => {
    const x = u * c.width;
    const y = v * c.height;
    const grad = g.createRadialGradient(x, y, 0, x, y, r * c.width);
    grad.addColorStop(0, `rgba(${rgb},${a})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);
  };
  wash(0.69, 0.3, 0.22, '46,127,122', 0.14); // teal, upper left of the model
  wash(0.83, 0.72, 0.19, '210,166,83', 0.14); // ochre, lower right
  wash(0.75, 0.55, 0.1, '166,75,44', 0.12); // clay, behind the interface
  wash(0.2, 0.22, 0.22, '107,76,138', 0.08); // plum, faint, behind the headline
  wash(0.32, 0.85, 0.2, '86,116,58', 0.08); // sage, faint, lower left
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Backdrop() {
  const tex = useMemo(makeBackdrop, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return <primitive object={tex} attach="background" />;
}

/* ------------------------------------------------------------------
   Pointer and keyboard rotation, shared between the canvas and the model
   ------------------------------------------------------------------ */
type Spin = {
  yaw: number;
  pitch: number;
  vYaw: number;
  vPitch: number;
  dragging: boolean;
  lastX: number;
  lastY: number;
  lastInput: number;
  /** Pointer position over the window, -1..1, for a gentle look-at tilt. */
  px: number;
  py: number;
  tx: number;
  ty: number;
};

function useSpin() {
  return useRef<Spin>({ yaw: 0, pitch: 0, vYaw: 0, vPitch: 0, dragging: false, lastX: 0, lastY: 0, lastInput: 0, px: 0, py: 0, tx: 0, ty: 0 });
}

/* ------------------------------------------------------------------
   The model: KEAP1 Kelch domain (largest mesh) and the NRF2 peptide
   ------------------------------------------------------------------ */
function Complex({ url, spin, reduced, onReady }: { url: string; spin: React.RefObject<Spin>; reduced: boolean; onReady: () => void }) {
  const gltf = useGLTF(url, false, false);
  const outer = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);

  const { object, shell, peptide } = useMemo(() => buildComplex(gltf.scene), [gltf]);

  useLayoutEffect(() => {
    onReady();
    invalidate();
  }, [object, onReady, invalidate]);

  useFrame((_, delta) => {
    const s = spin.current;
    const g = outer.current;
    if (!s || !g) return;
    const dt = Math.min(delta, 1 / 20);
    const idle = performance.now() - s.lastInput > 2600;

    if (!s.dragging) {
      // Inertia, then a slow drift once nobody has touched it for a while.
      const damping = Math.exp(-dt * 3.2);
      s.vYaw *= damping;
      s.vPitch *= damping;
      if (idle && !reduced) s.vYaw += .11 * (1 - damping);
      s.yaw += s.vYaw * dt;
      s.pitch += s.vPitch * dt;
      // Ease pitch back toward level when idle.
      if (idle && !reduced) s.pitch += (0 - s.pitch) * (1 - Math.exp(-dt * 1.2));
    }
    s.pitch = THREE.MathUtils.clamp(s.pitch, -0.7, 0.7);

    // Look toward the pointer a little, even without dragging.
    const ease = 1 - Math.exp(-dt * 3);
    s.tx += (s.px - s.tx) * ease;
    s.ty += (s.py - s.ty) * ease;

    // As the hero scrolls away the model turns, rises and recedes.
    const hero = typeof window !== 'undefined' ? Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 1.2) : 0;
    const out = reduced || window.innerWidth < 960 ? 0 : hero;

    g.rotation.set(s.pitch + s.ty * 0.14 + out * 0.35, s.yaw + s.tx * 0.22 + out * 1.1, 0, 'YXZ');
    g.position.set(0, out * 0.55, -out * 1.4);

    if (!reduced) {
      const t = performance.now() / 1000;
      shell.opacity = 0.34 + 0.18 * (0.5 + 0.5 * Math.sin(t * 0.9));
      peptide.emissiveIntensity = 0.28 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.7));
    }
    const moving = Math.abs(s.vYaw) > 0.0005 || Math.abs(s.vPitch) > 0.0005 || s.dragging;
    if (moving && (!idle || s.dragging)) invalidate();
  });

  return <group ref={outer}><primitive object={object} /></group>;
}

function Pins({ host }: { host: HTMLDivElement }) {
  return (
    <Html portal={{ current: host }} zIndexRange={[4, 0]} wrapperClass="pin-wrap" style={{ pointerEvents: 'none' }}>
      <div className="protein-pins">
        <span className="pin pin-left">KEAP1 β-propeller</span>
        <span className="pin">NRF2 DLGex motif</span>
      </div>
    </Html>
  );
}

/* ------------------------------------------------------------------
   Framing: shift the projection so the model sits in the right zone
   ------------------------------------------------------------------ */
function Framer({ framing }: { framing: Framing }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    if (framing.offset) {
      const centreX = size.width * 0.755; // middle of the right 46%
      camera.setViewOffset(size.width, size.height, -(centreX - size.width / 2), 0, size.width, size.height);
      camera.position.z = Math.max(6, 9.2 * size.height / size.width);
    } else {
      camera.clearViewOffset();
      camera.position.z = 5.55;
    }
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, framing.offset, invalidate]);
  return null;
}

/* ------------------------------------------------------------------
   Canvas wrapper with drag, keys, offscreen pause and fallbacks
   ------------------------------------------------------------------ */
function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export default function HeroScene({ modelUrl = '/models/hero.glb' }: { modelUrl?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const spin = useSpin();
  const [supported, setSupported] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [wide, setWide] = useState(true);
  const invalidateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setSupported(hasWebGL());
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    const wd = matchMedia('(min-width: 960px)');
    const sync = () => {
      setReduced(rm.matches);
      setWide(wd.matches);
    };
    sync();
    rm.addEventListener('change', sync);
    wd.addEventListener('change', sync);
    return () => {
      rm.removeEventListener('change', sync);
      wd.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = spin.current;
      s.px = (e.clientX / window.innerWidth) * 2 - 1;
      s.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [spin]);

  // Use a slower clock for the very small idle rotation. Drag and scroll
  // invalidate directly, so input is independent of this clock.
  useEffect(() => {
    if (!visible || reduced || !ready) return;
    const paint = () => { if (!document.hidden) invalidateRef.current?.(); };
    const timer = window.setInterval(paint, 1000 / 24);
    window.addEventListener('scroll', paint, { passive: true });
    return () => {
      clearInterval(timer);
      window.removeEventListener('scroll', paint);
    };
  }, [visible, reduced, ready]);

  const kick = () => invalidateRef.current?.();
  const markReady = useCallback(() => setReady(true), []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const s = spin.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.vYaw = 0;
    s.vPitch = 0;
    s.lastInput = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = spin.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dt = Math.max((now - s.lastInput) / 1000, 1 / 240);
    const dx = (e.clientX - s.lastX) * 0.0075;
    const dy = (e.clientY - s.lastY) * 0.0075;
    s.yaw += dx;
    s.pitch += dy;
    s.vYaw = THREE.MathUtils.lerp(s.vYaw, dx / dt, 0.5);
    s.vPitch = THREE.MathUtils.lerp(s.vPitch, dy / dt, 0.5);
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastInput = now;
    kick();
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = spin.current;
    s.dragging = false;
    s.lastInput = performance.now();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    kick();
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const s = spin.current;
    const step = 1.6;
    if (e.key === 'ArrowLeft') s.vYaw -= step;
    else if (e.key === 'ArrowRight') s.vYaw += step;
    else if (e.key === 'ArrowUp') s.vPitch -= step;
    else if (e.key === 'ArrowDown') s.vPitch += step;
    else return;
    e.preventDefault();
    s.lastInput = performance.now();
    kick();
  };

  if (supported === false) {
    return (
      <div ref={host} className="hero-fallback">
        <p className="kicker">
          The 3D view needs WebGL. Open the KEAP1–NRF2 structure on{' '}
          <a className="text-link" href="https://www.rcsb.org/structure/3WN7" target="_blank" rel="noopener">
            RCSB PDB 3WN7
          </a>
          .
        </p>
      </div>
    );
  }

  const frameloop = visible ? 'demand' : 'never';

  return (
    <div
      ref={host}
      className="hero-canvas"
      data-ready={ready ? 'true' : 'false'}
      role="img"
      tabIndex={0}
      aria-label="Rotatable 3D model of the mouse Keap1 Kelch domain bound to the Nrf2 DLGex peptide, PDB 3WN7. Drag, or use the arrow keys, to turn it."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
    >
      {supported && (
        <Canvas
          frameloop={frameloop}
          dpr={[1, 1.25]}
          camera={{ fov: 30, position: [0, 0, 6], near: 0.1, far: 50 }}
          gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
          onCreated={({ invalidate }) => {
            invalidateRef.current = invalidate;
          }}
        >

          <Backdrop />
          <Framer framing={{ offset: wide }} />
          <Studio />
          {wide && ready && host.current && <Pins host={host.current} />}
          <Suspense fallback={null}>
            <Complex url={modelUrl} spin={spin} reduced={reduced} onReady={markReady} />
            <ContactShadows ref={(group) => {
              const plane = group?.children[0] as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> | undefined;
              if (plane && !plane.material.alphaTest) {
                plane.material.alphaTest = .002;
                plane.material.needsUpdate = true;
              }
            }} position={[0, -1.30, 0]} opacity={0.28} scale={4} blur={2.6} far={3.2} resolution={256} color="#3b342c" frames={1} />
          </Suspense>

        </Canvas>
      )}
    </div>
  );
}
