import * as THREE from 'three';

/**
 * Releases GPU resources owned by an object tree: geometries, materials and
 * any textures referenced by material properties or uniforms.
 * Shared resources passed in `keep` are not disposed, nor are textures marked
 * with `texture.userData.shared = true` (e.g. the shared terrain height map
 * referenced by many ShaderMaterials through SharedUniforms).
 */
export function disposeObject3D(root: THREE.Object3D, keep: Set<object> = new Set()): void {
  const seen = new Set<object>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !seen.has(mesh.geometry) && !keep.has(mesh.geometry)) {
      seen.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      for (const m of Array.isArray(mat) ? mat : [mat]) disposeMaterial(m, seen, keep);
    }
    if ((obj as THREE.InstancedMesh).isInstancedMesh) {
      (obj as THREE.InstancedMesh).dispose();
    }
  });
  root.removeFromParent();
}

export function disposeMaterial(m: THREE.Material, seen: Set<object> = new Set(), keep: Set<object> = new Set()): void {
  if (seen.has(m) || keep.has(m)) return;
  seen.add(m);
  for (const value of Object.values(m)) {
    if (value instanceof THREE.Texture && !seen.has(value) && !keep.has(value) && !value.userData.shared) {
      seen.add(value);
      value.dispose();
    }
  }
  const uniforms = (m as THREE.ShaderMaterial).uniforms;
  if (uniforms) {
    for (const u of Object.values(uniforms)) {
      const v = (u as THREE.IUniform).value;
      if (v instanceof THREE.Texture && !seen.has(v) && !keep.has(v) && !v.userData.shared) {
        seen.add(v);
        v.dispose();
      }
    }
  }
  m.dispose();
}
