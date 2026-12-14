import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, useGLTF } from '@react-three/drei';
import Studio, { Finish } from './Studio';
import { isSoftwareWebGL, useSceneVisibility } from '../lib/sceneVisibility';
import * as THREE from 'three';
import { buildComplex } from '../lib/complex';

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
  return useRef<Spin>({
    yaw: 0,
    pitch: 0,
    vYaw: 0,
    vPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    lastInput: 0,
    px: 0,
    py: 0,
    tx: 0,
    ty: 0,
  });
}

/* ------------------------------------------------------------------
   The model: KEAP1 Kelch domain (glazed stoneware) and NRF2 (copper)
   ------------------------------------------------------------------ */
function Complex({
  url,
  spin,
  reduced,
  active,
  onReady,
}: {
  url: string;
  spin: React.RefObject<Spin>;
  reduced: boolean;
  active: boolean;
  onReady: () => void;
}) {
  const gltf = useGLTF(url, false, false);
  const outer = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);

  const { object, dispose } = useMemo(() => buildComplex(gltf.scene), [gltf]);

  useEffect(() => dispose, [dispose]);
  useLayoutEffect(() => {
    onReady();
    invalidate();
  }, [object, onReady, invalidate]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, reduced, invalidate]);

  useFrame((_, delta) => {
    const s = spin.current;
    const g = outer.current;
    if (!s || !g) return;
    const dt = Math.min(delta, 1 / 20);
    const idle = performance.now() - s.lastInput > 2600;

    if (!s.dragging && !reduced) {
      const damping = Math.exp(-dt * 3.2);
      s.vYaw *= damping;
      s.vPitch *= damping;
      if (idle) s.vYaw += 0.11 * (1 - damping);
      s.yaw += s.vYaw * dt;
      s.pitch += s.vPitch * dt;
      if (idle) s.pitch += (0 - s.pitch) * (1 - Math.exp(-dt * 1.2));
    }
    s.pitch = THREE.MathUtils.clamp(s.pitch, -0.7, 0.7);

    const ease = reduced ? 1 : 1 - Math.exp(-dt * 3);
    s.tx += (s.px - s.tx) * ease;
    s.ty += (s.py - s.ty) * ease;

    const hero =
      typeof window !== 'undefined' ? Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 1.2) : 0;
    const out = reduced || window.innerWidth < 960 ? 0 : hero;

    g.rotation.set(s.pitch + s.ty * 0.14 + out * 0.35, s.yaw + s.tx * 0.22 + out * 1.1, 0, 'YXZ');
    g.position.set(0, out * 0.55, -out * 1.4);

    const moving =
      Math.abs(s.vYaw) > 0.0005 ||
      Math.abs(s.vPitch) > 0.0005 ||
      Math.abs(s.px - s.tx) > 0.002 ||
      Math.abs(s.py - s.ty) > 0.002 ||
      s.dragging;
    if (!reduced && moving && (!idle || s.dragging)) invalidate();
  });

  return (
    <group ref={outer}>
      <primitive object={object} dispose={null} />
    </group>
  );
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

function Framer() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    camera.position.z = Math.max(5.95, (5.55 * size.height) / Math.max(1, size.width));
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  return null;
}

export default function HeroScene({ modelUrl = '/models/hero.glb' }: { modelUrl?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const spin = useSpin();
  const { mounted, reduced, active, frameloop } = useSceneVisibility(host);
  const [ready, setReady] = useState(false);
  const [software, setSoftware] = useState(false);
  const [wide, setWide] = useState(true);
  const invalidateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const wd = matchMedia('(min-width: 960px)');
    const sync = () => setWide(wd.matches);
    sync();
    wd.addEventListener('change', sync);
    return () => wd.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!active || reduced) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const s = spin.current;
      s.px = (e.clientX / window.innerWidth) * 2 - 1;
      s.py = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          invalidateRef.current?.();
        });
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [spin, active, reduced]);

  // Demand-driven gentle idle drift while visible & on hardware GPU.
  useEffect(() => {
    if (!active || !ready) return;
    const paint = () => {
      if (!document.hidden) invalidateRef.current?.();
    };
    const onPulse = () => {
      if (reduced || !active) return;
      const s = spin.current;
      s.vYaw += 1.35;
      s.vPitch += 0.22;
      s.lastInput = performance.now();
      paint();
    };
    paint();
    window.addEventListener('tbt:hero-pulse', onPulse);
    if (reduced) {
      return () => {
        window.removeEventListener('tbt:hero-pulse', onPulse);
      };
    }
    window.addEventListener('scroll', paint, { passive: true });
    const timer = software ? 0 : window.setInterval(paint, 1000 / 24);
    return () => {
      if (timer) clearInterval(timer);
      window.removeEventListener('scroll', paint);
      window.removeEventListener('tbt:hero-pulse', onPulse);
    };
  }, [active, reduced, ready, software, spin]);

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
    if (reduced) s.vYaw = s.vPitch = 0;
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
    if (reduced) {
      s.yaw += s.vYaw * 0.14;
      s.pitch += s.vPitch * 0.14;
      s.vPitch = s.vYaw = 0;
    }
    e.preventDefault();
    s.lastInput = performance.now();
    kick();
  };

  return (
    <div
      ref={host}
      className="hero-canvas"
      data-ready={ready ? 'true' : 'false'}
      role="img"
      tabIndex={ready ? 0 : -1}
      aria-hidden={!ready}
      data-loop={frameloop}
      aria-label="Rotatable 3D model of the mouse Keap1 Kelch domain bound to the Nrf2 DLGex peptide, PDB 3WN7. Drag, or use the arrow keys, to turn it."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
    >
      {mounted && (
        <Canvas
          frameloop={frameloop}
          dpr={[1, 1.25]}
          camera={{ fov: 30, position: [0, 0, 6], near: 0.1, far: 50 }}
          gl={{
            antialias: false,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl, invalidate }) => {
            setSoftware(isSoftwareWebGL(gl));
            invalidateRef.current = invalidate;
            invalidate();
          }}
        >
          <color attach="background" args={['#0B0E14']} />
          <Framer />
          <Studio />
          {wide && ready && host.current && <Pins host={host.current} />}
          <Suspense fallback={null}>
            <Complex url={modelUrl} spin={spin} reduced={reduced} active={active} onReady={markReady} />
            <Finish />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
