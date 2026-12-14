import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { openInspector } from '../lib/events';
import { useCanvasLoop, withAlpha } from '../lib/canvasTheme';

type Props = {
  active: boolean;
  reduced: boolean;
  progressRef: RefObject<number>;
};

const MEMBRANE_VERT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewPos = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

const MEMBRANE_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uAccent;
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPos);
  float fresnel = pow(1.0 - abs(dot(N, V)), 2.6);
  vec3 col = mix(uColor, uAccent, fresnel * 0.65);
  float alpha = 0.045 + fresnel * 0.42;
  gl_FragColor = vec4(col, alpha);
}
`;

const CORE_VERT = /* glsl */ `
uniform float uTime;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vPulse;
void main() {
  float wave = sin(position.x * 8.0 + uTime * 1.4) * cos(position.y * 8.0 - uTime * 1.1) * sin(position.z * 8.0 + uTime);
  vec3 displaced = position + normal * (wave * 0.022);
  vPulse = wave * 0.5 + 0.5;
  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewPos = -mvPosition.xyz;
  gl_Position = projectionMatrix * mvPosition;
}
`;

const CORE_FRAG = /* glsl */ `
uniform vec3 uInner;
uniform vec3 uRim;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vPulse;
void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPos);
  float fresnel = pow(1.0 - max(0.0, dot(N, V)), 1.9);
  vec3 col = mix(uInner, uRim, clamp(fresnel + vPulse * 0.25, 0.0, 1.0));
  gl_FragColor = vec4(col, 0.88);
}
`;

const CELL_CLOUD_VERT = /* glsl */ `
attribute float aSize;
attribute vec3 aColor;
uniform float uPixelRatio;
varying vec3 vColor;
void main() {
  vColor = aColor;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = aSize * uPixelRatio * (4.2 / max(0.8, -mvPosition.z));
}
`;

const CELL_CLOUD_FRAG = /* glsl */ `
varying vec3 vColor;
void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  float d = dot(c, c);
  if (d > 0.25) discard;
  float alpha = exp(-d * 11.0);
  gl_FragColor = vec4(vColor, alpha * 0.85);
}
`;

// Deterministic hash-like coordinate helper
function hash(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function VolumetricSpheroid({
  doseRef,
  dragRef,
  reduced,
}: {
  doseRef: RefObject<{ goal: number; cur: number }>;
  dragRef: RefObject<{ down: boolean; lx: number; ly: number; yaw: number; pitch: number }>;
  reduced: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const tcellMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  // Build deterministic outer proliferating + quiescent inner cellular point cloud (1,100 glowing cells)
  const cloudGeo = useMemo(() => {
    const count = 1100;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const outerColA = new THREE.Color('#F472B6'); // Proliferating outer shell rose
    const outerColB = new THREE.Color('#C084FC'); // Outer violet tint
    const innerCol = new THREE.Color('#60A5FA'); // Quiescent sapphire inner layer

    for (let i = 0; i < count; i++) {
      const isOuter = i < 720;
      const r = isOuter ? 0.72 + hash(i, 1) * 0.3 : 0.42 + hash(i, 1) * 0.28;
      const u = hash(i, 2) * 2 - 1;
      const theta = hash(i, 3) * Math.PI * 2;
      const sr = Math.sqrt(Math.max(0, 1 - u * u));

      positions[i * 3] = r * sr * Math.cos(theta);
      positions[i * 3 + 1] = r * u;
      positions[i * 3 + 2] = r * sr * Math.sin(theta);

      const c = isOuter ? outerColA.clone().lerp(outerColB, hash(i, 4)) : innerCol;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = isOuter ? 6 + hash(i, 5) * 6 : 4.5 + hash(i, 5) * 4.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, []);

  // 45 autonomous 3D chemotactic CD8+ T-cell effector agents
  const tcells = useMemo(
    () =>
      Array.from({ length: 45 }, (_, i) => ({
        theta: (Math.PI * 2 * i) / 45 + hash(i, 11) * 0.8,
        phi: Math.acos(1 - 2 * ((i + 0.5) / 45)),
        rNorm: 0.92 + hash(i, 12) * 0.28,
        vTheta: (i % 2 === 0 ? 1 : -1) * (0.28 + hash(i, 13) * 0.24),
        vPhi: (i % 3 === 0 ? 1 : -1) * (0.16 + hash(i, 14) * 0.14),
        vR: -0.18 - hash(i, 15) * 0.12,
        seed: i * 1.41,
      })),
    [],
  );

  const membraneMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#F472B6') },
          uAccent: { value: new THREE.Color('#2DD4BF') },
        },
        vertexShader: MEMBRANE_VERT,
        fragmentShader: MEMBRANE_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const coreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uInner: { value: new THREE.Color('#EA580C') },
          uRim: { value: new THREE.Color('#FBBF24') },
        },
        vertexShader: CORE_VERT,
        fragmentShader: CORE_FRAG,
        transparent: true,
      }),
    [],
  );

  const cloudMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1 },
        },
        vertexShader: CELL_CLOUD_VERT,
        fragmentShader: CELL_CLOUD_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      cloudGeo.dispose();
      membraneMat.dispose();
      coreMat.dispose();
      cloudMat.dispose();
    };
  }, [cloudGeo, membraneMat, coreMat, cloudMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    coreMat.uniforms.uTime.value = reduced ? 0 : t;

    const dr = doseRef.current;
    dr.cur += (dr.goal - dr.cur) * (reduced ? 1 : 1 - Math.exp(-dt * 6));
    const dose = dr.cur;

    if (groupRef.current) {
      const drag = dragRef.current;
      if (!reduced && !drag.down) {
        drag.yaw += dt * 0.16;
      }
      groupRef.current.rotation.y += (drag.yaw - groupRef.current.rotation.y) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
      groupRef.current.rotation.x += (drag.pitch - groupRef.current.rotation.x) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
    }

    const inst = tcellMeshRef.current;
    if (!inst) return;

    const minBarrier = 0.96 - dose * 0.56; // 0.96 (rim-blocked) -> 0.40 (deep core penetration)
    const rimCol = new THREE.Color('#F472B6');
    const activeCol = new THREE.Color('#2DD4BF');

    for (let i = 0; i < tcells.length; i++) {
      const ag = tcells[i];
      if (!reduced) {
        ag.theta += ag.vTheta * dt;
        ag.phi = Math.max(0.22, Math.min(Math.PI - 0.22, ag.phi + ag.vPhi * dt));
        if (ag.phi <= 0.23 || ag.phi >= Math.PI - 0.23) ag.vPhi *= -1;
        ag.rNorm += ag.vR * dt * (0.6 + dose * 0.75);
        if (ag.rNorm < minBarrier) {
          ag.rNorm = minBarrier;
          ag.vR = Math.abs(ag.vR) * (0.75 + dose * 0.2);
        } else if (ag.rNorm > 1.24) {
          ag.rNorm = 1.24;
          ag.vR = -Math.abs(ag.vR);
        }
      } else {
        ag.rNorm = minBarrier + ((Math.sin(ag.seed) * 0.5 + 0.5) * 0.24);
      }

      const sinP = Math.sin(ag.phi);
      const x = ag.rNorm * sinP * Math.cos(ag.theta);
      const y = ag.rNorm * Math.cos(ag.phi);
      const z = ag.rNorm * sinP * Math.sin(ag.theta);

      dummy.position.set(x, y, z);
      const pulseScale = 0.036 + (1 - ag.rNorm / 1.25) * 0.014;
      dummy.scale.setScalar(pulseScale);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);

      // Deep infiltrating cells glow vivid emerald-teal; rim cells stay rose-coral
      const depthMix = Math.max(0, Math.min(1, (1.05 - ag.rNorm) * 1.45));
      tmpColor.copy(rimCol).lerp(activeCol, depthMix);
      inst.setColorAt(i, tmpColor);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      {/* Glowing hypoxic core */}
      <mesh material={coreMat}>
        <sphereGeometry args={[0.35, 36, 28]} />
      </mesh>

      {/* Proliferating outer + quiescent inner volumetric cloud */}
      <points geometry={cloudGeo} material={cloudMat} />

      {/* Translucent Fresnel outer spheroid membrane */}
      <mesh material={membraneMat}>
        <sphereGeometry args={[1.05, 48, 36]} />
      </mesh>

      {/* 45 autonomous 3D infiltrating CD8+ T-cells */}
      <instancedMesh ref={tcellMeshRef} args={[undefined, undefined, 45]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

export default function SpheroidScene3D({ active, reduced, progressRef }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const profileCanvas = useRef<HTMLCanvasElement>(null);
  const [treatPct, setTreatPct] = useState(88);
  const [interacted, setInteracted] = useState(false);

  const doseRef = useRef({ goal: 0.88, cur: 0.88 });
  const dragRef = useRef({ down: false, lx: 0, ly: 0, yaw: 0.4, pitch: 0.16 });

  useEffect(() => {
    doseRef.current.goal = interacted ? treatPct / 100 : 0.2 + Math.min(1, Math.max(0, progressRef.current)) * 0.8;
  }, [treatPct, interacted, progressRef]);

  useEffect(() => {
    if (wrapRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(wrapRef.current!);
      });
    }
  }, [treatPct]);

  // Synced 60fps Radial penetration profile (0 um -> 200 um)
  useCanvasLoop(
    profileCanvas,
    ({ ctx, width, height, pal }) => {
      const dr = doseRef.current;
      const goal = interacted ? dr.goal : 0.2 + Math.min(1, Math.max(0, progressRef.current)) * 0.8;
      dr.goal = goal;
      const dose = dr.cur;

      const padL = 20;
      const padR = 16;
      const padT = 10;
      const padB = 20;
      const w = width - padL - padR;
      const h = height - padT - padB;

      ctx.strokeStyle = pal.ruleStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, padT + h);
      ctx.lineTo(padL + w, padT + h);
      ctx.stroke();

      // O2 gradient (dashed amber)
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const o2 = Math.exp(-u * u * 1.9);
        const x = padL + u * w;
        const y = padT + h - o2 * (h * 0.86);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal.ochre;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Therapeutic immune infiltration curve (teal -> rose)
      const decay = 3.8 - dose * 2.85;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const val = Math.exp(-u * decay);
        const x = padL + u * w;
        const y = padT + h - val * (h * 0.9);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = dose >= 0.35 ? pal.verdigris : pal.wine;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = withAlpha(dose >= 0.35 ? pal.verdigris : pal.wine, 0.14);
      ctx.lineTo(padL + w, padT + h);
      ctx.lineTo(padL, padT + h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `10px ${pal.fontMono}`;
      ctx.textAlign = 'left';
      ctx.fillText('0 µm', padL, height - 4);
      ctx.textAlign = 'right';
      ctx.fillText('200 µm', padL + w, height - 4);
    },
    active,
  );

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
    dr.pitch = Math.max(-0.75, Math.min(0.75, dr.pitch + (e.clientY - dr.ly) * 0.006));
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
    <div ref={wrapRef} className="pstage pstage-spheroid" data-axis="wine">
      <div className="pstage-bar">
        <span className="kicker">3D volumetric spheroid · ~400 µm</span>
        <div className="pstage-seg" role="group" aria-label="Spheroid treatment condition">
          <button
            type="button"
            className="pstage-btn mono"
            aria-pressed={treatPct < 35}
            onClick={() => {
              setInteracted(true);
              setTreatPct(10);
            }}
          >
            Untreated control
          </button>
          <button
            type="button"
            className="pstage-btn mono"
            aria-pressed={treatPct >= 35}
            onClick={() => {
              setInteracted(true);
              setTreatPct(95);
            }}
          >
            PIN1i + anti-PD-1
          </button>
        </div>
      </div>

      <div className="spheroid-layout">
        <div className="spheroid-cross spheroid-cross-3d">
          <div
            className="spheroid-3d-stage"
            role="img"
            aria-label="Interactive 3D tumour spheroid model with infiltrating T cells"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <Canvas
              frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
              dpr={[1, 1.5]}
              camera={{ fov: 35, position: [0, 0.1, 3.65], near: 0.1, far: 30 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <VolumetricSpheroid doseRef={doseRef} dragRef={dragRef} reduced={reduced} />
            </Canvas>
            <span className="spheroid-3d-hint mono">Drag to orbit · 3D WebGL</span>
          </div>

          <ul className="spheroid-zones mono" role="list">
            <li>
              <span className="num">01</span>
              <i className="swatch" style={{ background: 'var(--verdigris)' }} />
              <span>Infiltrating T cells</span>
            </li>
            <li>
              <span className="num">02</span>
              <i className="swatch" style={{ background: 'var(--wine)' }} />
              <span>Proliferating outer layer</span>
            </li>
            <li>
              <span className="num">03</span>
              <i className="swatch" style={{ background: 'var(--cobalt)' }} />
              <span>Quiescent inner layer</span>
            </li>
            <li>
              <span className="num">04</span>
              <i className="swatch" style={{ background: 'var(--ochre)' }} />
              <span>Hypoxic core</span>
            </li>
          </ul>
        </div>

        <label className="lab-slider-row mono">
          <span className="kicker">Infiltration</span>
          <input
            type="range"
            className="lab-range"
            min="0"
            max="100"
            step="1"
            value={treatPct}
            onChange={(e) => {
              setInteracted(true);
              setTreatPct(Number(e.target.value));
            }}
          />
          <span className="lab-val num">{treatPct}%</span>
        </label>

        <div className="spheroid-profile">
          <div className="spheroid-profile-head mono">
            <span>Radial profile</span>
            <span>0 µm → 200 µm</span>
          </div>
          <canvas ref={profileCanvas} className="lab-canvas pstage-canvas-profile" aria-label="Radial penetration profile" />
          <div className="pstage-legend mono">
            <span>
              <i className="swatch" style={{ background: treatPct >= 35 ? 'var(--verdigris)' : 'var(--wine)' }} />
              <span>{treatPct >= 35 ? 'Deep shell infiltration' : 'Rim-restricted contact'}</span>
            </span>
            <span>
              <i className="swatch" style={{ background: 'var(--ochre)' }} />
              <span>O₂ gradient</span>
            </span>
          </div>
        </div>
      </div>

      <div className="pstage-foot mono">
        <span>Drag spheroid in 3D · Live 45-agent infiltration simulation</span>
        <button type="button" className="text-link" onClick={() => openInspector('1PIN')}>
          <span>Inspect in Mol*</span> <span className="num">1PIN</span> ↗
        </button>
      </div>
    </div>
  );
}
