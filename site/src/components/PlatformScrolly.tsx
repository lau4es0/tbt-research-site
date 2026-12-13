import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { chapters } from '../data/platform';
import { buildComplex } from '../lib/complex';
import { openInspector, readyForTranslation, scrollToHash } from '../lib/events';
import { isSoftwareWebGL, useSceneVisibility } from '../lib/sceneVisibility';
import Studio, { Finish } from './Studio';
import PlatformStages from './PlatformStages';

const { clamp, smoothstep, lerp, damp } = THREE.MathUtils;

type View3D = 'overview' | 'slice' | 'isolate';

const VIEW_PROGRESS: Record<View3D, number> = {
  overview: 0.14,
  slice: 0.68,
  isolate: 0.92,
};

const VIEW_LABELS: Record<View3D, string> = {
  overview: 'Overview',
  slice: 'Cross-section',
  isolate: 'Isolate NRF2',
};

const STAGE_TABS = [
  { short: '01 3WN7', id: 'target' },
  { short: '02 In silico', id: 'design' },
  { short: '03 Mechanism', id: 'mechanism' },
  { short: '04 3D Spheroid', id: 'validation' },
] as const;

const CAPTION_META = [
  'PDB 3WN7 · KEAP1–NRF2',
  'In silico · PDB 4UND',
  'Pathways · 3 axes',
  '3D Spheroid · PDB 1PIN',
] as const;

type SceneProps = {
  modelUrl: string;
  targetProgress: RefObject<number>;
  view3d: View3D;
  active: boolean;
  reduced: boolean;
  softwareRef: RefObject<boolean>;
  coordinate: RefObject<HTMLSpanElement | null>;
  onReady: () => void;
};

function Interface({ modelUrl, targetProgress, view3d, active, reduced, softwareRef, coordinate, onReady }: SceneProps) {
  const { scene } = useGLTF(modelUrl, false, false);
  const { object, stoneware, pocket, dispose } = useMemo(() => buildComplex(scene), [scene]);
  const model = useRef<THREE.Group>(null);
  const current = useRef(targetProgress.current);
  const invalidate = useThree((s) => s.invalidate);
  const target = useMemo(() => new THREE.Vector3(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0.35).normalize(), 2), []);

  useLayoutEffect(() => {
    // Only the KEAP1 stoneware shell receives the clipping plane; copper NRF2 stays intact.
    stoneware.clippingPlanes = [plane];
    onReady();
    invalidate();
    return dispose;
  }, [stoneware, plane, onReady, dispose, invalidate]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, reduced, view3d, invalidate]);

  useFrame(({ camera, size }, dt) => {
    if (!model.current) return;
    const goal = targetProgress.current;
    let p = reduced
      ? VIEW_PROGRESS[view3d]
      : softwareRef.current
        ? goal
        : damp(current.current, goal, 5.2, Math.min(dt, 0.1));

    if (!reduced && !softwareRef.current && Math.abs(p - goal) < 0.002) {
      p = goal;
    }
    current.current = p;

    const present = smoothstep(p, 0, 0.24);
    const focus = smoothstep(p, 0.22, 0.48);
    const cut = smoothstep(p, 0.5, 0.72);
    const isolate = smoothstep(p, 0.78, 0.94);
    const retract = smoothstep(p, 0.78, 0.88);

    const g = model.current;
    g.rotation.set(
      -0.08 + 0.25 * present + 0.14 * focus - 0.19 * cut,
      -0.44 + 0.5 * present - 0.3 * focus + 0.32 * isolate,
      -0.1 + 0.25 * present - 0.32 * cut + 0.26 * isolate,
      'YXZ',
    );
    target.copy(pocket).applyEuler(g.rotation).multiplyScalar(focus * (0.84 - 0.42 * isolate));
    target.x -= 0.19 * focus * (1 - cut);

    const distance = (6.1 - 2.52 * focus + 1.57 * isolate) * Math.max(1, size.height / Math.max(1, size.width));
    const orbit = 0.34 * focus - 0.36 * cut - 0.14 * isolate;
    camera.position.set(distance * Math.sin(orbit), 0.13 * focus, distance * Math.cos(orbit)).add(target);
    camera.lookAt(target);

    plane.constant = lerp(1.35, -0.24, cut * (1 - retract));
    if (coordinate.current) {
      const label = plane.constant.toFixed(2);
      if (coordinate.current.dataset.value !== label) coordinate.current.dataset.value = label;
    }

    if (stoneware.transparent !== (isolate > 0)) {
      stoneware.transparent = isolate > 0;
      stoneware.depthWrite = !stoneware.transparent;
      stoneware.needsUpdate = true;
    }
    stoneware.opacity = lerp(1, 0.22, isolate);

    if (!reduced && !softwareRef.current && Math.abs(current.current - goal) >= 0.002) {
      invalidate();
    }
  });

  return (
    <group ref={model}>
      <primitive object={object} dispose={null} />
    </group>
  );
}

type Props = {
  modelUrl?: string;
};

export default function PlatformScrolly({ modelUrl = '/models/hero.glb' }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const rule = useRef<HTMLSpanElement>(null);
  const coordinate = useRef<HTMLSpanElement>(null);
  const invalidateRef = useRef<(() => void) | null>(null);
  const softwareRef = useRef(false);
  const targetProgress = useRef(VIEW_PROGRESS.overview);

  const [stage, setStage] = useState(0);
  const [view3d, setView3d] = useState<View3D>('overview');
  const [ready, setReady] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const markReady = useCallback(() => setReady(true), []);
  const { active, mounted, reduced, frameloop } = useSceneVisibility(viewport);
  const showWebGL = stage === 0;
  const loop = showWebGL ? frameloop : 'never';

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    targetProgress.current = VIEW_PROGRESS[view3d];
    if (showWebGL && active && ready) invalidateRef.current?.();
  }, [view3d, showWebGL, active, ready]);

  useLayoutEffect(() => {
    const el = root.current!;
    const items = Array.from(el.querySelectorAll<HTMLElement>('article'));
    let stops: number[] = [];
    let last = -1;

    const update = () => {
      const offset = -el.getBoundingClientRect().top;
      let index = 0;
      while (index < items.length - 1 && offset >= stops[index + 1]) index++;
      const totalFrac = clamp(offset / Math.max(1, stops[stops.length - 1]), 0, 1);

      if (last !== index) {
        last = index;
        setStage(index);
        if (index === 0) invalidateRef.current?.();
      }
      if (rule.current) {
        rule.current.style.transform = `scaleY(${Math.max(0.08, totalFrac)})`;
      }
    };

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const readingLine = innerHeight * (innerWidth < 960 ? 0.73 : 0.5);
      stops = items.map((item, i) => (i === 0 ? 0 : item.getBoundingClientRect().top - rect.top - readingLine));
      stops.push(rect.height - innerHeight);
      update();
    };

    const observer = new ResizeObserver(measure);
    items.forEach((item) => observer.observe(item));
    measure();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
    };
  }, [reduced]);

  useLayoutEffect(() => {
    if (location.hash.startsWith('#chapter-')) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  return (
    <div ref={readyForTranslation} data-wait-tr={hydrated ? undefined : ''}>
      <div className="platform-story wrap" ref={root} data-stage={stage}>
        <div className="platform-copy">
          {chapters.map((c, i) => (
            <article id={`chapter-${c.id}`} key={c.id} aria-current={stage === i ? 'step' : undefined}>
              <span className="mono chapter-index">{String(i + 1).padStart(2, '0')}</span>
              <h2>{c.title}</h2>
              <p>{c.body}</p>
              <div className="chapter-links">
                <a href={`#grant-${c.grant.id}`}>{c.grant.programme}</a>
                {c.method && <a href={`/methods/#method-${c.method.id}`}>{c.method.name}</a>}
                {c.paper && (
                  <a href={`https://doi.org/${c.paper.doi}`} target="_blank" rel="noopener" title={c.paper.doi}>
                    DOI · {c.paper.year} ↗
                  </a>
                )}
                <button type="button" onClick={() => openInspector(c.structure.id)}>
                  <span>Inspect in Mol*</span> {c.structure.id} ↗
                </button>
              </div>
            </article>
          ))}
        </div>

        <div
          className="platform-viewport"
          ref={viewport}
          data-stage={stage}
          data-loop={loop}
          data-ready={ready}
        >
          {/* Top Stage Switcher Bar */}
          <nav className="platform-switcher mono" aria-label="Platform visual stage">
            {STAGE_TABS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                className="platform-stage-tab"
                data-tab-idx={i}
                aria-current={stage === i ? 'step' : undefined}
                onClick={() => {
                  setStage(i);
                  scrollToHash(`#chapter-${t.id}`);
                }}
              >
                {t.short}
              </button>
            ))}
          </nav>

          {/* Stage Content Region */}
          <div className="platform-stage-body">
            {/* Stage 01: Real PDB 3WN7 KEAP1-NRF2 WebGL Dissection */}
            <div
              className="platform-gl-wrap"
              hidden={!showWebGL}
              role="img"
              aria-label="KEAP1 β-propeller and NRF2 peptide, PDB 3WN7"
            >
              {!ready && (
                <img
                  className="platform-poster"
                  alt=""
                  loading="lazy"
                  src={view3d === 'slice' ? '/models/3wn7-2.webp' : view3d === 'isolate' ? '/models/3wn7-3.webp' : '/models/3wn7-0.webp'}
                />
              )}
              {mounted && (
                <div className="platform-gl">
                  <Canvas
                    frameloop={loop}
                    dpr={[1, 1.25]}
                    camera={{ fov: 30, position: [0, 0, 6.1], near: 0.1, far: 40 }}
                    gl={{
                      antialias: false,
                      alpha: false,
                      localClippingEnabled: true,
                      powerPreference: 'high-performance',
                      toneMapping: THREE.ACESFilmicToneMapping,
                      toneMappingExposure: 1.0,
                    }}
                    onCreated={({ gl, invalidate }) => {
                      gl.localClippingEnabled = true;
                      softwareRef.current = isSoftwareWebGL(gl);
                      invalidateRef.current = invalidate;
                      invalidate();
                    }}
                  >
                    <color attach="background" args={['#F5F3EE']} />
                    <Studio />
                    <Suspense fallback={null}>
                      <Interface
                        modelUrl={modelUrl}
                        targetProgress={targetProgress}
                        view3d={view3d}
                        active={active && showWebGL}
                        reduced={reduced}
                        softwareRef={softwareRef}
                        coordinate={coordinate}
                        onReady={markReady}
                      />
                      <Finish />
                    </Suspense>
                  </Canvas>
                </div>
              )}

              <div className="platform-gl-bar mono" role="group" aria-label="3WN7 dissection mode">
                {(['overview', 'slice', 'isolate'] as View3D[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="pstage-btn"
                    aria-pressed={view3d === m}
                    onClick={() => setView3d(m)}
                  >
                    {VIEW_LABELS[m]}
                  </button>
                ))}
              </div>
            </div>

            {/* Stages 02–04: Contextual Animated Infographics & Schematics */}
            {!showWebGL && <PlatformStages stage={stage} reduced={reduced} />}
          </div>

          <div className="platform-caption mono" aria-hidden="true">
            <span className="platform-step-num">{String(stage + 1).padStart(2, '0')} / 04</span>
            <span>{CAPTION_META[stage]}</span>
            {stage === 0 && view3d === 'slice' && ready && (
              <span className="clip-coordinate" ref={coordinate}>
                {' '}
                · Z ={' '}
              </span>
            )}
            <span className="platform-rule">
              <span ref={rule} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
