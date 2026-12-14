import * as THREE from 'three';

// The bundled PDB 3WN7 GLB has two chains: L (Kelch) and M (DLGex).
// Clone transforms and replace materials so PBR porcelain & luminous coral-copper
// pop cleanly against the dark microscopy canvas.
export function buildComplex(scene: THREE.Object3D) {
  const root = scene.clone(true);
  root.updateMatrixWorld(true);
  const parts: THREE.Mesh[] = [];
  root.traverse((node) => {
    if (node instanceof THREE.Mesh) parts.push(node);
  });
  const chain = (letter: string) =>
    parts.find((mesh) => mesh.parent?.name.replace(/[^a-z0-9]/gi, '').toUpperCase() === '3WN7' + letter);
  const shell = chain('L');
  const core = chain('M');
  if (!shell || !core || parts.length !== 2) throw new Error('Expected chains L and M of PDB 3WN7.');

  const stoneware = new THREE.MeshPhysicalMaterial({
    color: '#DCE3EE',
    roughness: 0.2,
    metalness: 0.14,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    vertexColors: false,
    envMapIntensity: 1.35,
  });

  const copper = new THREE.MeshPhysicalMaterial({
    color: '#EC6A37',
    emissive: '#3D1206',
    emissiveIntensity: 0.32,
    roughness: 0.22,
    metalness: 0.42,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    vertexColors: false,
    envMapIntensity: 1.45,
  });

  shell.material = stoneware;
  core.material = copper;

  const bounds = (obj: THREE.Object3D) => new THREE.Box3().setFromObject(obj, true);
  const mid = (obj: THREE.Object3D) => bounds(obj).getCenter(new THREE.Vector3());
  const centre = mid(root);
  const axis = mid(core).sub(mid(shell)).normalize();
  const object = new THREE.Group();
  root.position.sub(centre);
  object.add(root);
  object.quaternion.setFromUnitVectors(axis, new THREE.Vector3(0.18, 0.35, 1).normalize());
  object.updateMatrixWorld(true);
  const size = bounds(object).getSize(new THREE.Vector3());
  object.scale.setScalar(2.35 / Math.max(size.x, size.y));
  object.updateMatrixWorld(true);
  const pocket = mid(core);

  return {
    object,
    stoneware,
    copper,
    pocket,
    dispose: () => {
      stoneware.dispose();
      copper.dispose();
    },
  };
}
