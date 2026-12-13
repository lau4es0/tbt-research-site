import * as THREE from 'three';

// The bundled PDB 3WN7 GLB has two chains: L (Kelch) and M (DLGex).
// Clone transforms and replace every material on the clone. Geometry and
// the cached, originally coloured materials are never edited or disposed.
export function buildComplex(scene: THREE.Object3D) {
  const root = scene.clone(true);
  root.updateMatrixWorld(true);
  const parts: THREE.Mesh[] = [];
  root.traverse(node => { if (node instanceof THREE.Mesh) parts.push(node) });
  const chain = (letter:string) => parts.find(mesh => mesh.parent?.name.replace(/[^a-z0-9]/gi,'').toUpperCase() === '3WN7'+letter);
  const shell = chain('L'), core = chain('M');
  if (!shell || !core || parts.length!==2) throw new Error('Expected chains L and M of PDB 3WN7.');
  const stoneware = new THREE.MeshPhysicalMaterial({
    color:'#D5CEC2', roughness:.16, metalness:0, clearcoat:1, clearcoatRoughness:.05,
    vertexColors:false, envMapIntensity:1.08,
  });
  const copper = new THREE.MeshPhysicalMaterial({
    color:'#A64B2C', roughness:.22, metalness:.35, clearcoat:.9, clearcoatRoughness:.12,
    vertexColors:false, envMapIntensity:1.22,
  });
  shell.material=stoneware;
  core.material=copper;
  const bounds = (obj:THREE.Object3D) => new THREE.Box3().setFromObject(obj,true);
  const mid = (obj:THREE.Object3D) => bounds(obj).getCenter(new THREE.Vector3());
  const centre=mid(root);
  const axis=mid(core).sub(mid(shell)).normalize();
  const object = new THREE.Group();
  root.position.sub(centre);
  object.add(root);
  object.quaternion.setFromUnitVectors(axis, new THREE.Vector3(.18,.35,1).normalize());
  object.updateMatrixWorld(true);
  const size=bounds(object).getSize(new THREE.Vector3());
  object.scale.setScalar(2.35/Math.max(size.x,size.y));
  object.updateMatrixWorld(true);
  const pocket=mid(core);
  return {object,stoneware,copper,pocket,dispose:()=>{stoneware.dispose();copper.dispose()}};
}
