import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import Studio from './Studio';
import { buildComplex, RADIUS } from '../lib/complex';
import molecule from '../data/molecule.json';

/* ==================================================================
   One nested world. Each specimen sits inside the next one at a real
   place: the molecule in the KEAP1 pocket, the protein in the cytoplasm,
   the cell on the cut face of the spheroid. Scrolling moves one
   continuous zoom level through that nesting.
   ================================================================== */

const BG = '#E4EEEB';
const SPAN = 1.6; // every specimen is sized to about this radius
const N = 4;
// ZOOM[k]: how many times larger stage k is drawn than stage k-1 sitting inside it
const ZOOM = [1, 5, 14, 12];
const STAGE_NAME = ['Small molecule', 'KEAP1–NRF2 complex', 'One cell', 'Tumour spheroid'];

// Where each child sits inside its parent, in the parent's own frame
const CELL_SLOT_PROTEIN = new THREE.Vector3(0.55, 0.45, 0.95); // cytoplasm, facing the viewer
const SPHEROID_ROT = new THREE.Euler(0.22, -Math.PI / 4 + 0.12, -.14);
const SPHEROID_SCALE = 0.89;
const SPHEROID_SLOT = new THREE.Vector3(1.25, 0.25, 0.1); // on the cut face, in the proliferating rim
const SLOT_IN_SPHEROID = SPHEROID_SLOT.clone().multiplyScalar(SPHEROID_SCALE).applyEuler(SPHEROID_ROT);

type Pointer = { x: number; y: number; moved: boolean; inside: boolean };
type Drag = { x: number; y: number; last: number; active: boolean };

/* ------------------------------------------------------------------
   Helpers: seeded random, cheap smooth noise, smooth blobs, textures
   ------------------------------------------------------------------ */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const noise3 = (x: number, y: number, z: number) =>
  Math.sin(x * 1.7 + Math.sin(y * 2.3)) * 0.5 + Math.sin(y * 2.9 + Math.sin(z * 1.9)) * 0.3 + Math.sin(z * 2.1 + Math.sin(x * 2.7)) * 0.2;

function blob(radius: number, detail: number, amount: number, seed: number) {
  // UVs are needed for the chromatin and membrane bump textures.
  const g = new THREE.SphereGeometry(radius, detail * 2, detail);
  const p = g.getAttribute('position');
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const d = 1 + amount * (noise3(v.x * 2 + seed, v.y * 2 - seed, v.z * 2 + seed * 0.5)
      + .24 * noise3(v.x * 8, v.y * 8 + seed, v.z * 8));
    v.multiplyScalar(radius * d);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// folded inner membrane of a mitochondrion, as bands across its length
const cristae = () =>
  canvasTexture(32, 256, (c) => {
    c.fillStyle = '#808080';
    c.fillRect(0, 0, 32, 256);
    for (let y = 0; y < 256; y += 18) {
      const g = c.createLinearGradient(0, y, 0, y + 18);
      g.addColorStop(0, '#5a5a5a');
      g.addColorStop(0.5, '#e8e8e8');
      g.addColorStop(1, '#5a5a5a');
      c.fillStyle = g;
      c.fillRect(0, y + 3, 32, 12);
    }
  });
// speckled chromatin on the nucleus
const chromatin = () =>
  canvasTexture(256, 128, (c) => {
    const r = rng(3);
    c.fillStyle = '#7a7a7a';
    c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 900; i++) {
      const v = Math.floor(90 + r() * 140);
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.beginPath();
      c.arc(r() * 256, r() * 128, 0.8 + r() * 2.6, 0, Math.PI * 2);
      c.fill();
    }
  });

/* ------------------------------------------------------------------
   10⁻¹⁰ m: ball-and-stick from a computed 3D conformer
   ------------------------------------------------------------------ */
type Atom = [string, number, number, number];
const ELEMENT: Record<string, { color: string; r: number; label: string }> = {
  C: { color: '#575550', r: 0.46, label: 'Carbon atom' },
  O: { color: '#A64B2C', r: 0.44, label: 'Oxygen atom' },
  N: { color: '#3E5F9A', r: 0.36, label: 'Nitrogen atom' },
  S: { color: '#D2A653', r: 0.42, label: 'Sulfur atom' },
  H: { color: '#F1EEE7', r: 0.29, label: 'Hydrogen atom' },
};
const SPHERE = new THREE.SphereGeometry(1, 48, 32);
const CYLINDER = new THREE.CylinderGeometry(1, 1, 1, 28, 1);

function Instances({ matrices, color, geometry, label }: { matrices: THREE.Matrix4[]; color: string; geometry: 'sphere' | 'cylinder'; label: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: .26, clearcoat: .32, clearcoatRoughness: .2, envMapIntensity: .9 }),
    [color],
  );
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices]);
  return <instancedMesh ref={ref} args={[geometry === 'sphere' ? SPHERE : CYLINDER, material, matrices.length]} userData={{ label }} />;
}

function Molecule() {
  const { atoms, bonds } = molecule as unknown as { atoms: Atom[]; bonds: [number, number, number][] };
  const { groups, bondMatrices, scale } = useMemo(() => {
    let max = 0;
    atoms.forEach(([, x, y, z]) => (max = Math.max(max, Math.hypot(x, y, z))));
    const scale = SPAN * 1.14 / (max + 0.6);
    const groups = new Map<string, THREE.Matrix4[]>();
    atoms.forEach(([el, x, y, z]) => {
      const e = ELEMENT[el] ?? ELEMENT.C;
      const list = groups.get(el) ?? [];
      list.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(e.r, e.r, e.r)));
      groups.set(el, list);
    });
    const up = new THREE.Vector3(0, 1, 0);
    const bondMatrices: THREE.Matrix4[] = [];
    bonds.forEach(([a, b, order]) => {
      const pa = new THREE.Vector3(atoms[a][1], atoms[a][2], atoms[a][3]);
      const pb = new THREE.Vector3(atoms[b][1], atoms[b][2], atoms[b][3]);
      const dir = pb.clone().sub(pa);
      const len = dir.length();
      dir.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
      const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1));
      if (side.lengthSq() < 1e-4) side.set(1, 0, 0);
      side.normalize().multiplyScalar(0.11);
      const offsets = order >= 2 ? [side.clone(), side.clone().negate()] : [new THREE.Vector3()];
      const r = order >= 2 ? 0.075 : 0.11;
      offsets.forEach((o) => {
        const mid = pa.clone().add(pb).multiplyScalar(0.5).add(o);
        bondMatrices.push(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(r, len, r)));
      });
    });
    return { groups, bondMatrices, scale };
  }, [atoms, bonds]);

  return (
    <group scale={scale} rotation={[0.55, 0.1, 0.28]}>
      {[...groups.entries()].map(([el, mats]) => (
        <Instances key={el} matrices={mats} color={ELEMENT[el]?.color ?? '#3B3733'} geometry="sphere" label={ELEMENT[el]?.label ?? 'Atom'} />
      ))}
      <Instances matrices={bondMatrices} color="#b3aa9b" geometry="cylinder" label="Covalent bond" />
    </group>
  );
}

/* ------------------------------------------------------------------
   10⁻⁹ m: the KEAP1–NRF2 structure itself (PDB 3WN7)
   ------------------------------------------------------------------ */
function Protein({ url, onPocket }: { url: string; onPocket: (p: THREE.Vector3) => void }) {
  const gltf = useGLTF(url, false, false);
  const { object, pocket } = useMemo(() => {
    const { object, pocket } = buildComplex(gltf.scene);
    const k = 1.45 * SPAN / RADIUS;
    const holder = new THREE.Group();
    holder.scale.setScalar(k);
    holder.add(object);
    return { object: holder, pocket: pocket.multiplyScalar(k) };
  }, [gltf]);
  useEffect(() => onPocket(pocket), [pocket, onPocket]);
  return <primitive object={object} />;
}

/* ------------------------------------------------------------------
   10⁻⁶ m: a cell, membrane see-through to show what is inside
   ------------------------------------------------------------------ */
// Repeated organelles share one geometry and one draw per material.
type Part = { pos: THREE.Vector3; rot?: THREE.Euler; s?: number };
function Organelles({ parts, geometry, material, label }: {
  parts: Part[]; geometry: THREE.BufferGeometry; material: THREE.Material; label: string;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const pose = new THREE.Object3D();
    parts.forEach(({pos, rot, s}, i) => {
      pose.position.copy(pos);
      if (rot) pose.rotation.copy(rot);
      pose.scale.setScalar(s ?? 1);
      pose.updateMatrix();
      mesh.setMatrixAt(i, pose.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [parts]);
  return <instancedMesh ref={ref} args={[geometry, material, parts.length]} userData={{label}} />;
}

function Cell() {
  const data = useMemo(() => {
    const r = rng(11);
    const keepClear = (p: THREE.Vector3) => p.distanceTo(CELL_SLOT_PROTEIN) > 0.3;
    const membrane = blob(SPAN, 33, 0.063, 1.3);
    const nucleus = blob(0.65, 28, 0.085, 4.1);
    const mito: { pos: THREE.Vector3; rot: THREE.Euler; s: number }[] = [];
    while (mito.length < 17) {
      const pos = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(0.8 + r() * 0.55);
      if (keepClear(pos) && mito.every(m => m.pos.distanceTo(pos) > .50) && !(pos.x < -.48 && pos.z > 0 && Math.abs(pos.y) < .58)) mito.push({ pos, rot: new THREE.Euler(r() * Math.PI, r() * Math.PI, r() * Math.PI), s: 0.8 + r() * 0.5 });
    }
    const droplets: { pos: THREE.Vector3; s: number }[] = [];
    while (droplets.length < 80) {
      const pos = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(0.75 + r() * 0.6);
      if (keepClear(pos)) droplets.push({ pos, s: 0.015 + r() ** 3 * 0.075 });
    }
    const sparks = Array.from({ length: 40 }, () => {
      const dir = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();
      return { pos: dir.multiplyScalar(SPAN * (0.97 + r() * 0.04)), phase: r() * Math.PI * 2 };
    });
    return { membrane, nucleus, mito, droplets, sparks };
  }, []);

  const mats = useMemo(
    () => ({
      membrane: new THREE.MeshPhysicalMaterial({
        color: '#1F6E6A', bumpMap: chromatin(), bumpScale: .016,
        roughness: .18,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        sheen: 0.6,
        sheenColor: new THREE.Color('#d6efe8'),
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
        envMapIntensity: .92,

      }),
      nucleus: new THREE.MeshPhysicalMaterial({ color: '#6B4C8A', roughness: .5, map: chromatin(), bumpMap: chromatin(), bumpScale: .037 }),
      nucleolus: new THREE.MeshPhysicalMaterial({ color: '#5E3A57', roughness: 0.5 }),
      mito: new THREE.MeshPhysicalMaterial({ color: '#C8713E', roughness: .38, sheen: .4, map: cristae(), bumpMap: cristae(), bumpScale: .023 }),
      droplet: new THREE.MeshPhysicalMaterial({ color: '#D2A653', roughness: .12, clearcoat: 1 }),
      spark: new THREE.MeshPhysicalMaterial({ color: '#A8701C', roughness: .35 }),
    }),
    [],
  );
  mats.membrane.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
            float edge = 1.0 - abs(dot(normal, normalize(vViewPosition)));
            diffuseColor.a *= 1.0 + 4.0 * edge * edge;
            #include <opaque_fragment>
          `);
  };
  const capsule = useMemo(() => {
    const g = new THREE.CapsuleGeometry(.092, .24, 12, 24, 28);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const r = 1 + .067 * Math.sin(y * 148 + 4*x);
      p.setXYZ(i, x * r + 1.85 * y*y, y, z * r);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  // Short folded cisternae leave the front of the nucleus exposed.
  const folds = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const sheet = new THREE.PlaneGeometry(1, 1, 64, 8);
    const p = sheet.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const a = (p.getX(k) * (2.55 - i * .1)) + 2.93 + i * .08;
      const r = .81 + .23 * p.getY(k) * Math.sqrt(Math.max(0,1-4*p.getX(k)**2)) + .028 * Math.sin(8*a + i);
      const y = (i - 2) * .082 + .05 * Math.sin(6*a + i * .4) + .12 * p.getY(k) ** 2;
      p.setXYZ(k, r * Math.cos(a), y, r * Math.sin(a));
    }
    sheet.computeVertexNormals();
    return sheet;
  }), []);
  const droplet = useMemo(() => new THREE.SphereGeometry(1, 20, 14), []);
  const spark = useMemo(() => new THREE.SphereGeometry(0.012, 10, 8), []);
  return (
    <group>
      <mesh geometry={data.membrane} material={mats.membrane} renderOrder={3} userData={{ label: 'Plasma membrane', low: true }} />
      <mesh geometry={data.nucleus} material={mats.nucleus} userData={{ label: 'Nucleus' }} />
      {folds.map((g, i) => (
        <mesh key={i} geometry={g} rotation={[.58, .40, -.48]} userData={{ label: 'Endoplasmic reticulum' }}>
          <meshPhysicalMaterial color="#2E7F7A" roughness={.68} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0.18, 0.2, 0.49]} material={mats.nucleolus} userData={{ label: 'Nucleolus' }}>
        <sphereGeometry args={[0.16, 24, 16]} />
      </mesh>
      <Organelles parts={data.mito} geometry={capsule} material={mats.mito} label="Mitochondrion" />
      <Organelles parts={data.droplets} geometry={droplet} material={mats.droplet} label="Lipid droplet" />
      <Organelles parts={data.sparks} geometry={spark} material={mats.spark} label="Reactive oxygen species" />
    </group>
  );
}

/* ------------------------------------------------------------------
   10⁻³ m: a spheroid with a wedge cut out: rim, quiescent layer, core
   ------------------------------------------------------------------ */
const LAYER = [
  { label: 'Proliferating rim', color: '#3A8C84' },
  { label: 'Quiescent layer', color: '#D3B064' },
  { label: 'Necrotic core', color: '#6E4A5E' },
];

function Spheroid() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tRef = useRef<THREE.InstancedMesh>(null);
  const cellGeo = useMemo(() => blob(1, 5, .18, 2.2), []);
  const cells = useMemo(() => {
    const r = rng(5);
    const out: { p: THREE.Vector3; s: number; c: THREE.Color; q: THREE.Quaternion; layer: number }[] = [];
    const R = SPAN;
    const step = 0.19;
    const base = LAYER.map((l) => new THREE.Color(l.color));
    for (let x = -R; x <= R; x += step)
      for (let y = -R; y <= R; y += step)
        for (let z = -R; z <= R; z += step) {
          const p = new THREE.Vector3(x + (r() - 0.5) * step * 0.5, y + (r() - 0.5) * step * 0.5, z + (r() - 0.5) * step * 0.5);
          const d = p.length() / R;
          if (d > 1 + .023 * noise3(x*4,y*4,z*4)) continue;
          // Skip cells entirely hidden inside the solid outer shell.
          if (d < .78 && (p.x < -.34 || p.z < -.34) && d > .46) continue;
          if (p.x > 0.02 && p.z > 0.02) continue; // the cut-away wedge
          if (p.distanceTo(SPHEROID_SLOT) < 0.2) continue; // room for the cell we zoom out of
          const dd = d + 0.06 * noise3(p.x * 3, p.y * 3, p.z * 3);
          let layer = 0;
          let s = step * (0.55 + r() * 0.2);
          if (dd <= 0.74) layer = 1;
          if (dd <= 0.42) {
            if (r() < 0.35) continue; // a fragmented, sparse core
            layer = 2;
            s *= 0.7;
          }
          const c = base[layer].clone().offsetHSL((r() - .5) * .042, 0, (r() - .5) * .115).multiplyScalar(.42 + .58 * d);
          out.push({ p, s, c, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), layer });
        }
    return out;
  }, []);

  const tcells = useMemo(() => {
    const r = rng(23);
    return Array.from({ length: 10 }, () => {
      const dir = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();
      if (dir.x > 0 && dir.z > 0) dir.x *= -1;
      return { dir, phase: r() * Math.PI * 2, speed: 0.25 + r() * 0.25 };
    });
  }, []);

  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({ roughness: .44, clearcoat: .45, clearcoatRoughness: .23, bumpMap: chromatin(), bumpScale: .012 });
    // Approximate local occlusion inside the cluster without a full-screen pass.
    mat.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <color_vertex>', `
        #include <color_vertex>
        vec3 face = normalize(mat3(instanceMatrix) * normal);
        vec3 centre = instanceMatrix[3].xyz;
        float light = dot(face, normalize(centre));
        if (centre.x > -0.16 && centre.z > -0.16) light = max(light, max(face.z, face.x));
        vColor.rgb *= .26 + .74 * smoothstep(-.45, .94, light);
      `);
    };
    return mat;
  }, []);
  const tMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#B4552F', roughness: .4, clearcoat: .54, bumpMap: chromatin(), bumpScale: .018 }), []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    cells.forEach((c, i) => {
      m.compose(c.p, c.q, new THREE.Vector3(c.s, c.s * 0.9, c.s));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.userData.labels = cells.map((c) => LAYER[c.layer].label);
  }, [cells]);

  useLayoutEffect(() => {
    const mesh = tRef.current;
    if (!mesh) return;
    const t = 0;
    const m = new THREE.Matrix4();
    tcells.forEach((c, i) => {
      const dist = SPAN * (1.07 + 0.16 * (0.5 + 0.5 * Math.sin(t * c.speed + c.phase)));
      m.compose(c.dir.clone().multiplyScalar(dist), new THREE.Quaternion(), new THREE.Vector3(0.11, 0.11, 0.11));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [tcells]);

  return (
    <group rotation={SPHEROID_ROT} scale={SPHEROID_SCALE}>
      <instancedMesh ref={ref} args={[cellGeo, material, cells.length]} />
      <instancedMesh ref={tRef} args={[cellGeo, tMaterial, tcells.length]} userData={{ label: 'Immune cell' }} />
    </group>
  );
}

/* ------------------------------------------------------------------
   Fading a whole stage in and out
   ------------------------------------------------------------------ */
type Base = { opacity: number; transparent: boolean; depthWrite: boolean };
function setStageOpacity(group: THREE.Group, o: number) {
  if (Math.abs((group.userData.opacity ?? -1) - o) < 0.002) return;
  group.userData.opacity = o;
  group.visible = o > 0.01;
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.material) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    list.forEach((m) => {
      const base: Base = (m.userData.base ??= { opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite });
      const transparent = base.transparent || o < 0.999;
      if (transparent !== m.transparent) {
        m.transparent = transparent;
        m.needsUpdate = true;
      }
      m.opacity = base.opacity * o;
      m.depthWrite = base.depthWrite && o > 0.6;
    });
  });
}
const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
// fully shown between 0.06× and 1.7×; gone when tiny or once the camera would be inside it
const stageOpacity = (s: number) => smooth(0.03, 0.06, s) * (1 - smooth(1.7, 3.2, s));

/* ------------------------------------------------------------------
   The world: nesting, zoom, turning, naming
   ------------------------------------------------------------------ */
function World({
  index,
  levelRef,
  reduced,
  modelUrl,
  pointer,
  drag,
  onLabel,
  invalidateRef,
}: {
  index: number;
  levelRef: React.RefObject<number | null>;
  reduced: boolean;
  modelUrl: string;
  pointer: React.RefObject<Pointer>;
  drag: React.RefObject<Drag>;
  onLabel: (text: string | null) => void;
  invalidateRef: React.RefObject<() => void>;
}) {
  const { camera, invalidate } = useThree();
  invalidateRef.current = invalidate;
  const root = useRef<THREE.Group>(null);
  const stages = useRef<(THREE.Group | null)[]>([]);
  const level = useRef(levelRef.current ?? index);
  // anchors[k]: where stage k-1 sits inside stage k, in stage k's frame
  const anchors = useRef<THREE.Vector3[]>([new THREE.Vector3(), new THREE.Vector3(0, 0.3, 0.9), CELL_SLOT_PROTEIN.clone(), SLOT_IN_SPHEROID.clone()]);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const label = useRef<string | null>(null);


  useEffect(() => invalidate(), [index, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const target = levelRef.current ?? index;
    if (reduced) level.current = index;
    else {
      const k = levelRef.current === null ? 2.4 : 9;
      level.current += (target - level.current) * (1 - Math.exp(-dt * k));
      if (Math.abs(target - level.current) < 0.0005) level.current = target;
    }
    const L = THREE.MathUtils.clamp(level.current, 0, N - 1);

    if (!reduced && level.current !== target) invalidate();

    // canonical frame: the spheroid at scale 1, everything else nested in it
    const sigma = new Array<number>(N);
    const C = new Array<THREE.Vector3>(N);
    sigma[N - 1] = 1;
    C[N - 1] = new THREE.Vector3();
    for (let k = N - 2; k >= 0; k--) {
      sigma[k] = sigma[k + 1] / ZOOM[k + 1];
      C[k] = C[k + 1].clone().addScaledVector(anchors.current[k + 1], sigma[k + 1]);
    }
    const m = Math.min(N - 2, Math.floor(L));
    const f = L - m;
    const sig = sigma[m] * Math.pow(ZOOM[m + 1], f);
    const t = (sig - sigma[m]) / (sigma[m + 1] - sigma[m]);
    const focus = C[m].clone().lerp(C[m + 1], t);
    const zoom = 1 / sig;

    stages.current.forEach((g, k) => {
      if (!g) return;
      const s = sigma[k] * zoom;
      g.scale.setScalar(s);
      g.position.copy(C[k]).sub(focus).multiplyScalar(zoom);
      setStageOpacity(g, stageOpacity(s));
      g.userData.focused = Math.abs(L - k) < 0.5;
    });

    // Ease back after a pause, then stop drawing entirely.
    const d = drag.current;
    const now = performance.now() / 1000;
    if (!reduced && !d.active && now - d.last > 2.5) {
      if (Math.abs(d.x) + Math.abs(d.y) > .001) invalidate();
      d.x *= Math.exp(-dt * 0.8);
      d.y *= Math.exp(-dt * 0.8);
    }

    if (root.current) {
      root.current.rotation.y = d.y;
      root.current.rotation.x = d.x;
    }

    // naming what the pointer is over
    const p = pointer.current;
    if (p.moved || (p.inside && level.current !== target && label.current)) {
      p.moved = false;
      let text: string | null = null;
      if (p.inside && !d.active && root.current && level.current === target) {
        raycaster.setFromCamera(new THREE.Vector2(p.x, p.y), camera);
        const hits = raycaster.intersectObjects(root.current.children.filter(child => child.visible), true);
        let low: string | null = null;
        for (const h of hits) {
          let stage: THREE.Object3D | null = h.object;
          while (stage && stage.userData.stage === undefined) stage = stage.parent;
          if (!stage || (stage.userData.opacity ?? 0) < 0.6) continue;
          const name = h.object.userData.labels?.[h.instanceId ?? -1] ?? h.object.userData.label;
          if (!name) continue;
          const shown = stage.userData.focused ? name : STAGE_NAME[stage.userData.stage as number];
          if (h.object.userData.low && stage.userData.focused) {
            low ??= shown;
            continue;
          }
          text = shown;
          break;
        }
        text ??= low;
      }
      if (text !== label.current) {
        label.current = text;
        onLabel(text);
      }
    }
  });

  const setStage = (k: number) => (g: THREE.Group | null) => {
    stages.current[k] = g;
    if (g) g.userData.stage = k;
  };
  const onPocket = useMemo(
    () => (p: THREE.Vector3) => {
      anchors.current[1] = p.clone();
      invalidate();
    },
    [invalidate],
  );

  return (
    <group ref={root}>
      <group ref={setStage(0)}>
        <Molecule />
      </group>
      <group ref={setStage(1)}>
        <Suspense fallback={null}>
          <Protein url={modelUrl} onPocket={onPocket} />
        </Suspense>
      </group>
      <group ref={setStage(2)}>
        <Cell />
      </group>
      <group ref={setStage(3)}>
        <Spheroid />
      </group>
    </group>
  );
}

export default function ScaleScene({
  index,
  levelRef,
  modelUrl,
  reduced,
}: {
  index: number;
  levelRef: React.RefObject<number | null>;
  modelUrl: string;
  reduced: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const pointer = useRef<Pointer>({ x: 0, y: 0, moved: false, inside: false });
  const drag = useRef<Drag>({ x: 0, y: 0, last: -10, active: false });
  const invalidateRef = useRef<() => void>(() => {});
  const start = useRef({ x: 0, y: 0, dx: 0, dy: 0 });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let timer = 0;
    const kick = () => invalidateRef.current();
    const settle = () => {
      clearTimeout(timer);
      timer = window.setTimeout(kick, 2550);
    };
    kick();
    if (reduced) return;
    const box = host.current!;
    window.addEventListener('scroll', kick, { passive: true });
    box.addEventListener('pointerup', settle);
    return () => {
      window.removeEventListener('scroll', kick);
      box.removeEventListener('pointerup', settle);
      clearTimeout(timer);
    };
  }, [visible, reduced]);
  const place = (e: React.PointerEvent) => {
    const r = host.current!.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    pointer.current = { x: (x / r.width) * 2 - 1, y: -(y / r.height) * 2 + 1, moved: true, inside: true };
    if (tip.current) tip.current.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
    invalidateRef.current();
    return r;
  };

  return (
    <div
      ref={host}
      className="scale-canvas"
      onPointerMove={(e) => {
        const r = place(e);
        if (!drag.current.active) return;
        const nx = e.clientX - start.current.x;
        const ny = e.clientY - start.current.y;
        drag.current.y = start.current.dx + (nx / r.width) * Math.PI * 1.4;
        drag.current.x = THREE.MathUtils.clamp(start.current.dy + (ny / r.height) * 1.2, -0.7, 0.7);
        drag.current.last = performance.now() / 1000;
      }}
      onPointerDown={(e) => {
        place(e);
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { x: e.clientX, y: e.clientY, dx: drag.current.y, dy: drag.current.x };
        drag.current.active = true;
        e.currentTarget.classList.add('is-dragging');
      }}
      onPointerUp={(e) => {
        drag.current.active = false;
        e.currentTarget.classList.remove('is-dragging');
      }}
      onPointerCancel={(e) => {
        drag.current.active = false;
        e.currentTarget.classList.remove('is-dragging');
      }}
      onPointerLeave={() => {
        pointer.current.inside = false;
        pointer.current.moved = true;
        invalidateRef.current();
      }}
    >
      <Canvas
        frameloop={visible ? 'demand' : 'never'}
        dpr={[1, 1.5]}
        camera={{ fov: 30, position: [0, 0.3, 8.1], near: .1, far: 50 }}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      >
        <color attach="background" args={[BG]} />
        <Studio />

        <World
          index={index}
          levelRef={levelRef}
          reduced={reduced}
          modelUrl={modelUrl}
          pointer={pointer}
          drag={drag}
          onLabel={setLabel}
          invalidateRef={invalidateRef}
        />

      </Canvas>
      <div ref={tip} className={label ? 'scale-tip is-on' : 'scale-tip'} role="status" aria-live="polite">
        {label}
      </div>
    </div>
  );
}
