import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { models, type ModelSpecimen } from '../data/models';
import { openInspector, readyForTranslation, SCALE_SELECT_EVENT, selectScale } from '../lib/events';
import { useSceneVisibility } from '../lib/sceneVisibility';
import { isTurkish } from '../lib/canvasTheme';

const PARTICLE_COUNT = 2100;

type SpecMeta = {
  id: ModelSpecimen['id'];
  axis: 'wine' | 'cobalt' | 'ochre' | 'verdigris' | 'copper';
  scaleUm: number;
  focalLabel: string;
  primaryHex: string;
  secondaryHex: string;
  cameraZ: number;
};

const SPECIMEN_META: Record<ModelSpecimen['id'], SpecMeta> = {
  tnbc: {
    id: 'tnbc',
    axis: 'wine',
    scaleUm: 400,
    focalLabel: '~400 µm',
    primaryHex: '#F472B6',
    secondaryHex: '#2DD4BF',
    cameraZ: 3.45,
  },
  crpc: {
    id: 'crpc',
    axis: 'cobalt',
    scaleUm: 420,
    focalLabel: '~420 µm',
    primaryHex: '#60A5FA',
    secondaryHex: '#FB923C',
    cameraZ: 3.45,
  },
  tcell: {
    id: 'tcell',
    axis: 'wine',
    scaleUm: 10,
    focalLabel: '~10 µm',
    primaryHex: '#2DD4BF',
    secondaryHex: '#F472B6',
    cameraZ: 3.15,
  },
  microglia: {
    id: 'microglia',
    axis: 'ochre',
    scaleUm: 35,
    focalLabel: '~35 µm',
    primaryHex: '#FBBF24',
    secondaryHex: '#FB923C',
    cameraZ: 3.3,
  },
  endothelium: {
    id: 'endothelium',
    axis: 'verdigris',
    scaleUm: 45,
    focalLabel: '~45 µm',
    primaryHex: '#2DD4BF',
    secondaryHex: '#60A5FA',
    cameraZ: 3.4,
  },
  xenograft: {
    id: 'xenograft',
    axis: 'copper',
    scaleUm: 10000,
    focalLabel: '~10 mm',
    primaryHex: '#FB923C',
    secondaryHex: '#2DD4BF',
    cameraZ: 3.6,
  },
};

const SCALE_MIN_LOG = Math.log10(10);
const SCALE_MAX_LOG = Math.log10(15000);

function hash(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function formatScale(um: number): string {
  if (um >= 1000) return `${(um / 1000).toFixed(um >= 5000 ? 1 : 2)} mm`;
  return `${Math.round(um)} µm`;
}

function buildSpecimenBuffers(id: ModelSpecimen['id']) {
  const pos = new Float32Array(PARTICLE_COUNT * 3);
  const col = new Float32Array(PARTICLE_COUNT * 3);
  const sz = new Float32Array(PARTICLE_COUNT);

  const rose = new THREE.Color('#F472B6');
  const violet = new THREE.Color('#A78BFA');
  const cobalt = new THREE.Color('#60A5FA');
  const teal = new THREE.Color('#2DD4BF');
  const amber = new THREE.Color('#FBBF24');
  const coral = new THREE.Color('#FB923C');
  const c = new THREE.Color();

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const u = hash(i, 1) * 2 - 1;
    const th = hash(i, 2) * Math.PI * 2;
    const sr = Math.sqrt(Math.max(0, 1 - u * u));

    if (id === 'tnbc') {
      if (i < 1050) {
        // Proliferating outer shell + subtle membrane shimmer
        const r = 0.78 + hash(i, 3) * 0.28;
        pos[i * 3] = r * sr * Math.cos(th);
        pos[i * 3 + 1] = r * u;
        pos[i * 3 + 2] = r * sr * Math.sin(th);
        c.copy(rose).lerp(violet, hash(i, 4) * 0.55);
        sz[i] = 5 + hash(i, 5) * 6;
      } else if (i < 1550) {
        // Quiescent mid zone
        const r = 0.42 + hash(i, 3) * 0.34;
        pos[i * 3] = r * sr * Math.cos(th);
        pos[i * 3 + 1] = r * u;
        pos[i * 3 + 2] = r * sr * Math.sin(th);
        c.copy(cobalt);
        sz[i] = 4.2 + hash(i, 5) * 4;
      } else if (i < 1850) {
        // Hypoxic core
        const r = hash(i, 3) * 0.34;
        pos[i * 3] = r * sr * Math.cos(th);
        pos[i * 3 + 1] = r * u;
        pos[i * 3 + 2] = r * sr * Math.sin(th);
        c.copy(amber).lerp(coral, hash(i, 4));
        sz[i] = 6 + hash(i, 5) * 5;
      } else {
        // Infiltrating emerald T cells around & inside outer layer
        const r = 0.65 + hash(i, 3) * 0.65;
        pos[i * 3] = r * sr * Math.cos(th);
        pos[i * 3 + 1] = r * u;
        pos[i * 3 + 2] = r * sr * Math.sin(th);
        c.copy(teal);
        sz[i] = 8.5 + hash(i, 5) * 4.5;
      }
    } else if (id === 'crpc') {
      if (i < 1500) {
        // Faceted crystalline prostate spheroid shell
        const r = 0.48 + hash(i, 3) * 0.56;
        pos[i * 3] = r * sr * Math.cos(th);
        pos[i * 3 + 1] = r * u;
        pos[i * 3 + 2] = r * sr * Math.sin(th);
        c.copy(cobalt).lerp(violet, hash(i, 4) * 0.35);
        sz[i] = 4.6 + hash(i, 5) * 5.2;
      } else {
        // 6 Dual PARP-1/PDE4D2 radial drug penetration conduits toward core
        const arm = i % 6;
        const armTh = (arm * Math.PI * 2) / 6;
        const armPhi = arm % 2 === 0 ? 1.15 : 2.0;
        const tRay = hash(i, 3);
        const jitter = (hash(i, 4) - 0.5) * 0.08;
        const sp = Math.sin(armPhi);
        pos[i * 3] = tRay * sp * Math.cos(armTh) + jitter;
        pos[i * 3 + 1] = tRay * Math.cos(armPhi) + jitter;
        pos[i * 3 + 2] = tRay * sp * Math.sin(armTh) + (hash(i, 5) - 0.5) * 0.08;
        c.copy(coral).lerp(amber, 1 - tRay);
        sz[i] = 6.5 + hash(i, 6) * 5.5;
      }
    } else if (id === 'tcell') {
      // 7 volumetric lymphocytic cells with glowing receptor surface coronas
      const centers: [number, number, number][] = [
        [0, 0, 0],
        [-0.78, 0.35, 0.25],
        [0.82, -0.25, -0.22],
        [-0.45, -0.62, 0.4],
        [0.52, 0.58, 0.3],
        [0.12, -0.3, -0.78],
        [-0.25, 0.65, -0.58],
      ];
      const cellIdx = i % centers.length;
      const [cx, cy, cz] = centers[cellIdx];
      const isSurface = hash(i, 6) > 0.32;
      const rad = isSurface ? 0.24 + hash(i, 3) * 0.09 : hash(i, 3) * 0.17;
      pos[i * 3] = cx + rad * sr * Math.cos(th);
      pos[i * 3 + 1] = cy + rad * u;
      pos[i * 3 + 2] = cz + rad * sr * Math.sin(th);
      c.copy(isSurface ? teal : rose).lerp(cobalt, isSurface ? hash(i, 4) * 0.3 : 0);
      sz[i] = isSurface ? 5 + hash(i, 5) * 4.5 : 6.8 + hash(i, 5) * 4;
    } else if (id === 'microglia') {
      if (i < 550) {
        // Dense ramified microglial soma with slightly flattened organic elongation
        const r = Math.pow(hash(i, 3), 0.6) * 0.28;
        pos[i * 3] = r * sr * Math.cos(th) * 1.25;
        pos[i * 3 + 1] = r * u * 0.88;
        pos[i * 3 + 2] = r * sr * Math.sin(th) * 1.1;
        c.copy(amber);
        sz[i] = 6 + hash(i, 5) * 5.5;
      } else {
        // 9 multi-level branching dendritic arbors
        const arm = i % 9;
        const baseTh = (arm * Math.PI * 2) / 9 + (arm % 3) * 0.2;
        const basePh = 0.65 + (arm % 3) * 0.72;
        const tBranch = hash(i, 3);
        const reach = 0.24 + tBranch * 1.05;
        const fork = tBranch > 0.48 ? ((i % 2 === 0 ? 1 : -1) * (tBranch - 0.48) * 0.95) : 0;
        const wiggle = Math.sin(tBranch * 8 + arm) * 0.08;
        const spread = (hash(i, 4) - 0.5) * (0.09 - tBranch * 0.05);

        const dirX = Math.sin(basePh) * Math.cos(baseTh + fork * 0.7);
        const dirY = Math.cos(basePh) + fork * 0.45 + wiggle;
        const dirZ = Math.sin(basePh) * Math.sin(baseTh + fork * 0.7);
        const norm = Math.max(0.01, Math.hypot(dirX, dirY, dirZ));

        pos[i * 3] = (dirX / norm) * reach + spread;
        pos[i * 3 + 1] = (dirY / norm) * reach + spread * 0.7;
        pos[i * 3 + 2] = (dirZ / norm) * reach + (hash(i, 5) - 0.5) * 0.06;

        c.copy(amber).lerp(coral, tBranch * 0.75);
        if (tBranch > 0.76 && i % 5 === 0) c.copy(rose); // Active NLRP3 nodes
        sz[i] = (1 - tBranch * 0.45) * (5.2 + hash(i, 6) * 4.5);
      }
    } else if (id === 'endothelium') {
      if (i < 1650) {
        // Curved sinusoidal microvascular tubular wall (lumen lattice)
        const sAlong = (hash(i, 3) - 0.5) * 2.4;
        const bendY = Math.sin(sAlong * 1.4) * 0.24;
        const bendZ = Math.cos(sAlong * 1.1) * 0.16;
        // Organize slightly along helical tight-junction seams
        const snapAng = Math.round(th / 0.52) * 0.52 + (hash(i, 4) - 0.5) * 0.16;
        const rad = 0.46 + (hash(i, 5) - 0.5) * 0.04;
        pos[i * 3] = sAlong;
        pos[i * 3 + 1] = bendY + rad * Math.cos(snapAng);
        pos[i * 3 + 2] = bendZ + rad * Math.sin(snapAng);
        c.copy(teal).lerp(cobalt, (sAlong + 1.2) / 2.4 * 0.45);
        sz[i] = 4.8 + hash(i, 6) * 4.5;
      } else {
        // Intraluminal flowing particles inside the lumen cavity
        const sAlong = (hash(i, 3) - 0.5) * 2.2;
        const bendY = Math.sin(sAlong * 1.4) * 0.24;
        const bendZ = Math.cos(sAlong * 1.1) * 0.16;
        const rad = hash(i, 4) * 0.26;
        pos[i * 3] = sAlong;
        pos[i * 3 + 1] = bendY + rad * Math.cos(th);
        pos[i * 3 + 2] = bendZ + rad * Math.sin(th);
        c.copy(amber).lerp(rose, hash(i, 5) * 0.5);
        sz[i] = 6.2 + hash(i, 6) * 4;
      }
    } else {
      // xenograft: Macroscopic bilobed tumor mass + winding helical neovessels (~10 mm)
      if (i < 1550) {
        const lobe = i % 2 === 0 ? -0.34 : 0.36;
        const rx = i % 2 === 0 ? 0.72 : 0.62;
        const ry = i % 2 === 0 ? 0.58 : 0.64;
        const rz = 0.56;
        const r = Math.pow(hash(i, 3), 0.42);
        pos[i * 3] = lobe + r * rx * sr * Math.cos(th);
        pos[i * 3 + 1] = (i % 2 === 0 ? -0.06 : 0.1) + r * ry * u;
        pos[i * 3 + 2] = r * rz * sr * Math.sin(th);
        c.copy(coral).lerp(rose, hash(i, 4) * 0.6);
        sz[i] = 5 + hash(i, 5) * 5;
      } else {
        // 4 helical surface neovascular vessels feeding the xenograft
        const vIdx = i % 4;
        const uV = hash(i, 3);
        const angle = uV * Math.PI * 3.2 + vIdx * (Math.PI * 0.5);
        const xSpan = (uV - 0.5) * 1.9;
        const envR = 0.68 * Math.sqrt(Math.max(0.15, 1 - Math.pow((uV - 0.5) * 1.45, 2)));
        pos[i * 3] = xSpan + (hash(i, 4) - 0.5) * 0.04;
        pos[i * 3 + 1] = envR * Math.cos(angle) + (hash(i, 5) - 0.5) * 0.04;
        pos[i * 3 + 2] = envR * Math.sin(angle) + (hash(i, 6) - 0.5) * 0.04;
        c.copy(teal).lerp(cobalt, uV * 0.4);
        sz[i] = 6.5 + hash(i, 6) * 4;
      }
    }

    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }

  return { pos, col, sz };
}

const POINTS_VERT = /* glsl */ `
attribute float aSize;
attribute vec3 aColor;
uniform float uPixelRatio;
uniform float uTime;
uniform float uIdShift;
varying vec3 vColor;
void main() {
  vColor = aColor;
  vec3 p = position;
  p.x += sin(uTime * 1.15 + position.y * 3.2 + uIdShift) * 0.014;
  p.y += cos(uTime * 0.95 + position.z * 3.2) * 0.014;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = aSize * uPixelRatio * (4.3 / max(0.8, -mvPosition.z));
}
`;

const POINTS_FRAG = /* glsl */ `
varying vec3 vColor;
void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = dot(uv, uv);
  if (d > 0.25) discard;
  float glow = exp(-d * 10.5);
  gl_FragColor = vec4(vColor, glow * 0.88);
}
`;

const HALO_VERT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewPos = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

const HALO_FRAG = /* glsl */ `
uniform vec3 uAccent;
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPos);
  float rim = pow(1.0 - abs(dot(N, V)), 3.2);
  gl_FragColor = vec4(uAccent, rim * 0.28);
}
`;

function MorphedSpecimenCloud({
  activeId,
  dragRef,
  reduced,
}: {
  activeId: ModelSpecimen['id'];
  dragRef: React.RefObject<{ down: boolean; lx: number; ly: number; yaw: number; pitch: number }>;
  reduced: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  const targets = useMemo(
    () => ({
      tnbc: buildSpecimenBuffers('tnbc'),
      crpc: buildSpecimenBuffers('crpc'),
      tcell: buildSpecimenBuffers('tcell'),
      microglia: buildSpecimenBuffers('microglia'),
      endothelium: buildSpecimenBuffers('endothelium'),
      xenograft: buildSpecimenBuffers('xenograft'),
    }),
    [],
  );

  // Live mutable BufferGeometry starting with initial specimen ('tnbc')
  const { geo, posArr, colArr, szArr } = useMemo(() => {
    const init = targets.tnbc;
    const p = new Float32Array(init.pos);
    const c = new Float32Array(init.col);
    const s = new Float32Array(init.sz);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(c, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(s, 1));
    return { geo: g, posArr: p, colArr: c, szArr: s };
  }, [targets]);

  const pointsMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1 },
          uTime: { value: 0 },
          uIdShift: { value: 0 },
        },
        vertexShader: POINTS_VERT,
        fragmentShader: POINTS_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const haloMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uAccent: { value: new THREE.Color('#2DD4BF') },
        },
        vertexShader: HALO_VERT,
        fragmentShader: HALO_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const targetAccentColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    return () => {
      geo.dispose();
      pointsMat.dispose();
      haloMat.dispose();
    };
  }, [geo, pointsMat, haloMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = reduced ? 1 : 1 - Math.exp(-dt * 5.2);
    const tgt = (targets as Record<string, typeof targets.tnbc>)[activeId] ?? targets.tnbc;
    const meta = SPECIMEN_META[activeId] ?? SPECIMEN_META.tnbc;

    pointsMat.uniforms.uTime.value = reduced ? 0 : state.clock.elapsedTime;
    pointsMat.uniforms.uIdShift.value += (models.findIndex((m) => m.id === activeId) - pointsMat.uniforms.uIdShift.value) * k;

    targetAccentColor.set(meta.primaryHex);
    haloMat.uniforms.uAccent.value.lerp(targetAccentColor, k);

    camera.position.z += (meta.cameraZ - camera.position.z) * k;

    // Smoothly morph all 2,100 particle coordinates, sizes, and fluorescent colors
    let moved = false;
    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      const dp = tgt.pos[i] - posArr[i];
      const dc = tgt.col[i] - colArr[i];
      if (Math.abs(dp) > 0.0005 || Math.abs(dc) > 0.0005) moved = true;
      posArr[i] += dp * k;
      colArr[i] += dc * k;
    }
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      szArr[i] += (tgt.sz[i] - szArr[i]) * k;
    }
    if (moved || reduced) {
      (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (geo.attributes.aColor as THREE.BufferAttribute).needsUpdate = true;
      (geo.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
    }

    if (groupRef.current) {
      const drag = dragRef.current;
      if (!reduced && !drag.down) {
        drag.yaw += dt * 0.14;
      }
      groupRef.current.rotation.y += (drag.yaw - groupRef.current.rotation.y) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
      groupRef.current.rotation.x += (drag.pitch - groupRef.current.rotation.x) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geo} material={pointsMat} />
      <mesh material={haloMat}>
        <sphereGeometry args={[1.18, 40, 28]} />
      </mesh>
    </group>
  );
}

export default function ModelSystems3D() {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ down: false, lx: 0, ly: 0, yaw: 0.35, pitch: 0.14 });

  const [activeId, setActiveId] = useState<ModelSpecimen['id']>('tnbc');
  const [hydrated, setHydrated] = useState(false);

  const { active, mounted, reduced } = useSceneVisibility(stageRef);

  const currentIndex = Math.max(
    0,
    models.findIndex((m) => m.id === activeId),
  );
  const current = models[currentIndex];
  const meta = SPECIMEN_META[current.id];

  // Slider maps linearly across log10(10 µm) -> log10(15,000 µm)
  const logVal = Math.log10(meta.scaleUm);
  const sliderPct = Math.round(((logVal - SCALE_MIN_LOG) / (SCALE_MAX_LOG - SCALE_MIN_LOG)) * 100);

  useEffect(() => {
    setHydrated(true);
    const onExternal = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string; source: 'lens' | 'ledger' }>).detail;
      if (!detail || detail.source === 'lens') return;
      if (models.some((m) => m.id === detail.id)) {
        setActiveId(detail.id as ModelSpecimen['id']);
      }
    };
    window.addEventListener(SCALE_SELECT_EVENT, onExternal);
    return () => window.removeEventListener(SCALE_SELECT_EVENT, onExternal);
  }, []);

  useEffect(() => {
    if (hostRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(hostRef.current!);
      });
    }
  }, [activeId]);

  const choose = (id: ModelSpecimen['id']) => {
    setActiveId(id);
    selectScale(id, 'lens');
  };

  const handleScaleScrub = (pct: number) => {
    const targetLog = SCALE_MIN_LOG + (pct / 100) * (SCALE_MAX_LOG - SCALE_MIN_LOG);
    let bestId = models[0].id;
    let bestDist = Infinity;
    for (const m of models) {
      const d = Math.abs(Math.log10(SPECIMEN_META[m.id].scaleUm) - targetLog);
      if (d < bestDist) {
        bestDist = d;
        bestId = m.id;
      }
    }
    choose(bestId);
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const dr = dragRef.current;
    dr.down = true;
    dr.lx = e.clientX;
    dr.ly = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const dr = dragRef.current;
    if (!dr.down) return;
    dr.yaw += (e.clientX - dr.lx) * 0.008;
    dr.pitch = Math.max(-0.8, Math.min(0.8, dr.pitch + (e.clientY - dr.ly) * 0.006));
    dr.lx = e.clientX;
    dr.ly = e.clientY;
  };

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.down = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      ref={(el) => {
        hostRef.current = el;
        readyForTranslation(el);
      }}
      data-wait-tr={hydrated ? undefined : ''}
      className="model-studio"
      data-axis={meta.axis}
    >
      <div className="model-cinema-grid">
        {/* Left: Real-time 3D WebGL / GLSL Shader Microscopy Stage */}
        <div
          ref={stageRef}
          className="model-stage-3d"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <div className="model-hud-top">
            <span className="model-pill mono">
              <i className="swatch" style={{ background: meta.primaryHex }} />
              <span>{current.index}</span>
              <span>·</span>
              <span>{current.scale}</span>
            </span>
            <span className="model-hud-hint mono">{isTurkish() ? 'Etkileşimli 3B · Sürükle' : 'Interactive 3D · Drag to orbit'}</span>
          </div>

          {mounted && (
            <div className="model-canvas-host" role="img" aria-label={`Interactive 3D shader view of ${current.name}`}>
              <Canvas
                frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
                dpr={[1, 1.5]}
                camera={{ fov: 35, position: [0, 0.05, 3.45], near: 0.1, far: 30 }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              >
                <MorphedSpecimenCloud activeId={activeId} dragRef={dragRef} reduced={reduced} />
              </Canvas>
            </div>
          )}

          <div className="model-hud-bottom">
            <label className="lab-slider-row mono model-scale-rail">
              <span className="kicker">Scale</span>
              <input
                type="range"
                className="lab-range"
                min="0"
                max="100"
                step="1"
                value={sliderPct}
                aria-label="Biological scale continuum 10 µm to 15 mm"
                onChange={(e) => handleScaleScrub(Number(e.target.value))}
              />
              <span className="lab-val num">{formatScale(meta.scaleUm)}</span>
            </label>
            <div className="model-scale-stops mono" aria-hidden="true">
              <span>10 µm</span>
              <span>100 µm</span>
              <span>1 mm</span>
              <span>15 mm</span>
            </div>
          </div>
        </div>

        {/* Right: Sleek Specimen Selector Stack & Inspector */}
        <div className="model-inspector">
          <div className="model-selector" role="tablist" aria-label="Biological model systems">
            {models.map((m) => {
              const sm = SPECIMEN_META[m.id];
              const isSel = m.id === activeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isSel}
                  data-axis={sm.axis}
                  className={`model-tab${isSel ? ' is-selected' : ''}`}
                  onClick={() => choose(m.id)}
                >
                  <span className="model-tab-idx mono num">{m.index}</span>
                  <span className="model-tab-title">{m.name}</span>
                  <span className="model-tab-scale mono num">{m.scale}</span>
                </button>
              );
            })}
          </div>

          <div className="model-detail-card">
            <div className="model-detail-meta mono">
              <span>{current.modality}</span>
              <span>·</span>
              <span className="model-detail-scale">{current.scale}</span>
            </div>

            <h3 className="model-detail-name">{current.name}</h3>
            <p className="model-detail-q">{current.question}</p>

            <ul className="model-readout-pills" role="list">
              {current.readouts.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>

            <div className="model-detail-links mono">
              {current.grantId && (
                <a className="model-link-pill" href={`#grant-${current.grantId}`}>
                  {current.grantLabel}
                </a>
              )}
              {current.methodId && (
                <a className="model-link-pill" href={`/methods/#method-${current.methodId}`}>
                  {current.methodLabel}
                </a>
              )}
              {current.findingId && (
                <a className="model-link-pill" href={`#finding-${current.findingId}`}>
                  {current.findingLabel}
                </a>
              )}
              {current.chapterId && (
                <a className="model-link-pill" href={`#chapter-${current.chapterId}`}>
                  {current.chapterLabel}
                </a>
              )}
              {current.pdb && (
                <button type="button" className="model-inspect-btn" onClick={() => openInspector(current.pdb!)}>
                  <span>Inspect in Mol*</span> <span className="num">{current.pdb}</span> ↗
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
