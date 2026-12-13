import * as THREE from 'three';

export const RADIUS = 1.55;

// The bundled GLB carries pigments and diffuse occlusion sampled on the actual
// ribbon surfaces. Keep the geometry shared and immutable across both views.
export function buildComplex(scene: THREE.Object3D) {
  const root = scene.clone(true);
  root.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o); });
  meshes.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
  const sphere = new THREE.Box3().setFromObject(root).getBoundingSphere(new THREE.Sphere());
  const peptide = new THREE.MeshPhysicalMaterial({
    color: '#A64B2C', roughness: .22, metalness: .3, clearcoat: .9,
    emissive: '#7A2A10', emissiveIntensity: .35, envMapIntensity: 1.5,
  });
  const shell = new THREE.PointsMaterial({
    color: '#575550', size: .026, transparent: true, opacity: .4, depthWrite: false,
  });
  meshes.forEach((mesh, i) => {
    const painted = mesh.geometry.hasAttribute('color');
    mesh.material = i ? peptide : new THREE.MeshPhysicalMaterial({
      vertexColors: painted, color: painted ? '#ffffff' : '#2E7F7A',
      roughness: .2, metalness: 0, clearcoat: 1,
      clearcoatRoughness: .05, envMapIntensity: 1.45,
    });
    mesh.userData.label = i ? 'NRF2 peptide' : 'KEAP1 Kelch domain';
  });
  const center = (mesh: THREE.Mesh) => new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3()).sub(sphere.center);
  const keap = center(meshes[0]);
  const nrf = meshes[1] ? center(meshes[1]) : new THREE.Vector3(0, 0, 1);
  const axis = nrf.clone().sub(keap).normalize();
  const object = new THREE.Group();
  object.quaternion.setFromUnitVectors(axis, new THREE.Vector3(.18, .44, 1).normalize());
  object.scale.setScalar(RADIUS / sphere.radius);
  root.position.sub(sphere.center);
  object.add(root);
  const pocket = keap.lerp(nrf, .88).multiplyScalar(object.scale.x).applyQuaternion(object.quaternion);
  // Sparse surface samples follow the ribbon normals and stay attached on drag.
  const mesh = meshes[0];
  const { position, normal } = mesh.geometry.attributes;
  if (normal) {
    const dots = [];
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < position.count; i += 43) {
      v.fromBufferAttribute(position, i).addScaledVector(n.fromBufferAttribute(normal, i), sphere.radius * .045);
      dots.push(v.x, v.y, v.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3));
    const points = new THREE.Points(g, shell);
    points.raycast = () => {};
    mesh.add(points);
  }
  return { object, pocket, peptide, shell };
}
