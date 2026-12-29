import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import { perPoint, smoothNormals } from '../../gfx/whole';

/**
 * An umbrella acacia (original low-poly model), the common tree of the Hijaz
 * valleys. Jabir describes the tree of the pledge as a samurah (Muslim 1856),
 * usually identified as an acacia; its actual size and shape are not recorded.
 *
 * Every vertex carries `color` and `aSway` (0 at the ground .. ~1 at the
 * canopy edge) for the wind shader. The model stands on y = 0.
 */
export function acaciaGeometry(seed: number, opts: { height?: number; spread?: number; trunks?: number; clumps?: number } = {}): THREE.BufferGeometry {
  const rng = createRng(seed);
  const H = opts.height ?? 5.2;
  const spread = opts.spread ?? 4.2;
  const parts: THREE.BufferGeometry[] = [];
  const bark = new THREE.Color(0x4a3c32);
  const barkDark = new THREE.Color(0x352a24);

  const finish = (g: THREE.BufferGeometry, color: THREE.Color, sway: (p: THREE.Vector3) => number, vary = 0): THREE.BufferGeometry => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    if (ng.attributes.uv) ng.deleteAttribute('uv');
    smoothNormals(ng);
    const n = ng.attributes.position.count;
    const col = new Float32Array(n * 3);
    const sw = new Float32Array(n);
    const p = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      p.fromBufferAttribute(ng.attributes.position as THREE.BufferAttribute, i);
      const k = 1 + (rng() - 0.5) * vary;
      // Undersides of the canopy are darker.
      const under = vary > 0 ? 0.72 + 0.28 * Math.min(1, Math.max(0, ng.attributes.normal.getY(i) * 0.5 + 0.5)) : 1;
      col[i * 3] = color.r * k * under;
      col[i * 3 + 1] = color.g * k * under;
      col[i * 3 + 2] = color.b * k * under;
      sw[i] = sway(p);
    }
    ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
    ng.setAttribute('aSway', new THREE.BufferAttribute(sw, 1));
    return ng;
  };

  /** A tapered limb from a to b. */
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, color: THREE.Color) => {
    const dir = b.clone().sub(a);
    const len = dir.length();
    const g = new THREE.CylinderGeometry(r1, r0, len, 5, 1, false);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    parts.push(finish(g, color, (p) => Math.max(0, p.y / H) ** 2 * 0.15));
  };

  const tips: THREE.Vector3[] = [];
  const trunks = opts.trunks ?? 2 + Math.floor(rng() * 2);
  const base = new THREE.Vector3(0, 0, 0);
  for (let t = 0; t < trunks; t++) {
    const a = (t / trunks) * Math.PI * 2 + rng() * 0.8;
    const lean = 0.25 + rng() * 0.3;
    const fork = new THREE.Vector3(Math.cos(a) * lean * H * 0.35, H * (0.38 + rng() * 0.12), Math.sin(a) * lean * H * 0.35);
    limb(base, fork, 0.2 + rng() * 0.06, 0.13, rng() < 0.5 ? bark : barkDark);
    const branches = 2 + Math.floor(rng() * 2);
    for (let b = 0; b < branches; b++) {
      const ba = a + (rng() - 0.5) * 1.6;
      const reach = spread * (0.45 + rng() * 0.5);
      const tip = new THREE.Vector3(Math.cos(ba) * reach, H * (0.82 + rng() * 0.16), Math.sin(ba) * reach);
      limb(fork, tip, 0.12, 0.05, bark);
      tips.push(tip);
    }
  }

  // The flat canopy: overlapping, flattened, irregular clumps on the branch tips.
  const leaf = new THREE.Color(0x66733f);
  for (const tip of tips) {
    const n = opts.clumps ?? 1;
    for (let i = 0; i < n; i++) {
      const g = new THREE.IcosahedronGeometry(1, 1);
      const pos = g.attributes.position;
      const rough = perPoint(g, rng);
      for (let v = 0; v < pos.count; v++) {
        const k = 0.75 + rough(v) * 0.5;
        pos.setXYZ(v, pos.getX(v) * k, pos.getY(v) * (0.7 + rough(v) * 0.6), pos.getZ(v) * k);
      }
      const rx = spread * (0.38 + rng() * 0.2);
      const rz = spread * (0.38 + rng() * 0.2);
      g.scale(rx, 0.42 + rng() * 0.22, rz);
      g.rotateY(rng() * Math.PI);
      g.translate(tip.x * 0.85 + (rng() - 0.5) * 0.8, tip.y + 0.25 + (rng() - 0.5) * 0.3, tip.z * 0.85 + (rng() - 0.5) * 0.8);
      const tint = leaf.clone().offsetHSL((rng() - 0.5) * 0.03, (rng() - 0.5) * 0.08, (rng() - 0.5) * 0.06);
      parts.push(finish(g, tint, (p) => 0.4 + Math.min(1, Math.hypot(p.x, p.z) / (spread * 1.2)) * 0.6, 0.18));
    }
  }
  const merged = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Material with a gentle wind sway (reads `aSway`). Shared by the scattered
 * acacias, shrubs and the tree of the pledge.
 */
export function swayMaterial(name: string, time: THREE.IUniform<number>, wind: THREE.IUniform<number>, strength: number, roughness = 0.9): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness: 0, side: THREE.DoubleSide });
  m.name = name;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.uniforms.uWind = wind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSway;\nuniform float uTime;\nuniform float uWind;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07;
        #else
          float ph = modelMatrix[3].x * 0.13 + modelMatrix[3].z * 0.07;
        #endif
        float w = (0.2 + uWind) * aSway * ${strength.toFixed(3)};
        transformed.x += sin(uTime * 1.1 + ph) * w + sin(uTime * 2.7 + ph * 2.0 + position.y) * w * 0.3;
        transformed.z += cos(uTime * 0.9 + ph * 1.3) * w * 0.6;`,
      );
  };
  return m;
}
