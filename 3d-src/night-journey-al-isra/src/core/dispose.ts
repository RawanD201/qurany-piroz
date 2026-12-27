/**
 * Releases GPU resources owned by an object tree: geometries, materials and any
 * textures referenced by material properties or uniforms. Resources in `keep`
 * (shared between modules) are left alone.
 */
import { InstancedMesh, Texture, type IUniform, type Material, type Mesh, type Object3D, type ShaderMaterial } from 'three';

export function disposeObject3D(root: Object3D, keep: ReadonlySet<object> = new Set()): void {
  const seen = new Set<object>();
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.geometry && !seen.has(mesh.geometry) && !keep.has(mesh.geometry)) {
      seen.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: Material | Material[] }).material;
    if (mat) {
      for (const m of Array.isArray(mat) ? mat : [mat]) disposeMaterial(m, seen, keep);
    }
    if (obj instanceof InstancedMesh) obj.dispose();
  });
  root.removeFromParent();
}

export function disposeMaterial(m: Material, seen: Set<object> = new Set(), keep: ReadonlySet<object> = new Set()): void {
  if (seen.has(m) || keep.has(m)) return;
  seen.add(m);
  for (const value of Object.values(m)) {
    if (value instanceof Texture && !seen.has(value) && !keep.has(value)) {
      seen.add(value);
      value.dispose();
    }
  }
  const uniforms = (m as ShaderMaterial).uniforms as Record<string, IUniform> | undefined;
  if (uniforms) {
    for (const u of Object.values(uniforms)) {
      const v = u.value as unknown;
      if (v instanceof Texture && !seen.has(v) && !keep.has(v)) {
        seen.add(v);
        v.dispose();
      }
    }
  }
  m.dispose();
}
