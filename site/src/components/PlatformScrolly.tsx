import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { chapters } from '../data/platform';
import { buildComplex } from '../lib/complex';
import { openInspector, readyForTranslation } from '../lib/events';
import { isSoftwareWebGL, useSceneVisibility } from '../lib/sceneVisibility';
import Studio, { Finish } from './Studio';

const { clamp, smoothstep, lerp, damp } = THREE.MathUtils;
const stills = [0.12, 0.46, 0.7, 0.96];

type SceneProps = {
  modelUrl: string;
  progress: RefObject<number>;
  stage: number;
  active: boolean;
  reduced: boolean;
  softwareRef: RefObject<boolean>;
  coordinate: RefObject<HTMLSpanElement | null>;
  onReady: () => void;
};

function Interface({ modelUrl, progress, stage, active, reduced, softwareRef, coordinate, onReady }: SceneProps) {
  const { scene } = useGLTF(modelUrl, false, false);
  const { object, stoneware, pocket, dispose } = useMemo(() => buildComplex(scene), [scene]);
  const model = useRef<THREE.Group>(null);
  const current = useRef(progress.current);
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
  }, [active, reduced, stage, invalidate]);

  useFrame(({ camera, size }, dt) => {
    if (!model.current) return;
    let p = reduced
      ? stills[stage]
      : softwareRef.current
        ? progress.current
        : damp(current.current, progress.current, 5.0, Math.min(dt, 0.1));
    if (!reduced && !softwareRef.current && Math.abs(p - progress.current) < 0.002) {
      p = progress.current;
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

    if (!reduced && !softwareRef.current && Math.abs(current.current - progress.current) >= 0.002) {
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
  /** Chapter 04 only. Supply ordered, verified Blender WebP renders if
   * available. By default the view stays on the experimental 3WN7 mesh. */
  sequenceFrames?: string[];
};

export default function PlatformScrolly({ modelUrl = '/models/hero.glb', sequenceFrames }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const rule = useRef<HTMLSpanElement>(null);
  const coordinate = useRef<HTMLSpanElement>(null);
  const frame = useRef<HTMLImageElement>(null);
  const invalidateRef = useRef<(() => void) | null>(null);
  const softwareRef = useRef(false);
  const progress = useRef(0);
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  const { active, mounted, reduced, frameloop } = useSceneVisibility(viewport);
  const sequence = stage === 3 && !!sequenceFrames?.length;
  const loop = sequence ? 'never' : frameloop;

  useEffect(() => {
    if (active && ready && !sequence) invalidateRef.current?.();
  }, [active, ready, sequence]);

  useLayoutEffect(() => {
    const el = root.current!;
    const items = Array.from(el.querySelectorAll<HTMLElement>('article'));
    let stops: number[] = [];
    let last = -1;

    const update = () => {
      const offset = -el.getBoundingClientRect().top;
      let index = 0;
      while (index < items.length - 1 && offset >= stops[index + 1]) index++;
      const fraction = clamp((offset - stops[index]) / Math.max(1, stops[index + 1] - stops[index]), 0, 1);
      const p = lerp(chapters[index].start, chapters[index + 1]?.start ?? 1, fraction);
      if (last !== index) {
        last = index;
        setStage(index);
        invalidateRef.current?.();
      }
      if (progress.current !== p) {
        progress.current = p;
        if (rule.current) rule.current.style.transform = `scaleY(${p})`;
        invalidateRef.current?.();
      }
      if (frame.current && sequenceFrames?.length && index === 3) {
        const next = sequenceFrames[reduced ? 0 : Math.round(fraction * (sequenceFrames.length - 1))];
        if (frame.current.getAttribute('src') !== next) frame.current.src = next;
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
  }, [sequenceFrames, reduced]);

  useLayoutEffect(() => {
    if (location.hash.startsWith('#chapter-')) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  return (
    <div ref={readyForTranslation} data-wait-tr="">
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
          data-loop={loop}
          data-ready={ready}
          role="img"
          aria-label={sequence ? '3D tumour spheroid' : 'KEAP1 β-propeller and NRF2 peptide, PDB 3WN7'}
        >
          {!ready && !sequence && (
            <img className="platform-poster" alt="" loading="lazy" src={`/models/3wn7-${stage}.webp`} />
          )}
          {sequence && <img className="platform-poster" ref={frame} alt="" src={sequenceFrames[0]} />}
          {mounted && (
            <div className="platform-gl" hidden={sequence}>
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
                    progress={progress}
                    stage={stage}
                    active={active}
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
          <div className="platform-caption mono" aria-hidden="true">
            {sequence ? (
              <span>3D tumour spheroid</span>
            ) : (
              <>
                <span className="platform-step-num">{String(stage + 1).padStart(2, '0')} / 04</span>
                <span>PDB 3WN7 · </span>
                <span key={stage}>{chapters[stage].mode}</span>
                {stage === 2 && ready && (
                  <span className="clip-coordinate" ref={coordinate}>
                    {' '}
                    · Z ={' '}
                  </span>
                )}
              </>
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
