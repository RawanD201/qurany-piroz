import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { FLOCKS, type FlockState, flockState } from './flight';

/**
 * A small bird (original low-poly model, about 0.9 m across the wings —
 * enlarged with distance so flocks stay readable). The species is not known;
 * the shape is a generic dark bird. aPartB.x: signed span along the wing
 * (0 at the body .. ±1 at the tip); aPartB.y: 1–3 for the three small stones
 * that later reports say each bird carried (one in the beak, two in the feet).
 */
function birdGeometry(withStones: boolean): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const meta: Array<(p: THREE.Vector3) => [number, number]> = [];
  const shadeOf: number[] = [];
  const body = new THREE.SphereGeometry(0.07, 5, 3);
  body.scale(1, 0.9, 3.2);
  parts.push(body);
  meta.push(() => [0, 0]);
  shadeOf.push(1);
  const head = new THREE.OctahedronGeometry(0.055, 0);
  head.translate(0, 0.03, -0.22);
  parts.push(head);
  meta.push(() => [0, 0]);
  shadeOf.push(0.9);
  for (const side of [-1, 1]) {
    // Wing: a swept, tapering surface with two segments.
    const w = new THREE.BufferGeometry();
    const sp = 0.45 * side;
    const v = [
      0, 0.01, -0.07, 0, 0.01, 0.09, sp * 0.5, 0.02, -0.05,
      0, 0.01, 0.09, sp * 0.5, 0.02, 0.1, sp * 0.5, 0.02, -0.05,
      sp * 0.5, 0.02, -0.05, sp * 0.5, 0.02, 0.1, sp, 0.0, 0.12,
    ];
    w.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    w.computeVertexNormals();
    parts.push(w);
    meta.push((p) => [p.x / 0.45, 0]);
    shadeOf.push(0.85);
  }
  const tail = new THREE.BufferGeometry();
  tail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.16, -0.08, 0, 0.32, 0.08, 0, 0.32], 3));
  tail.computeVertexNormals();
  parts.push(tail);
  meta.push(() => [0, 0]);
  shadeOf.push(0.8);
  if (withStones) {
    const stonePos: Array<[number, number, number]> = [
      [0, -0.01, -0.29],
      [-0.04, -0.08, 0.02],
      [0.04, -0.08, 0.02],
    ];
    stonePos.forEach(([x, y, z], i) => {
      const st = new THREE.TetrahedronGeometry(0.035, 0);
      st.translate(x, y, z);
      parts.push(st);
      meta.push(() => [0, i + 1]);
      shadeOf.push(0.55);
    });
  }
  const geos = parts.map((g, gi) => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    if (ng.attributes.uv) ng.deleteAttribute('uv');
    if (!ng.attributes.normal) ng.computeVertexNormals();
    const n = ng.attributes.position.count;
    const pb = new Float32Array(n * 2);
    const col = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(ng.attributes.position, i);
      const [a, b] = meta[gi](v);
      pb[i * 2] = a;
      pb[i * 2 + 1] = b;
      // Darker above, a little lighter beneath; stones of reddish baked clay.
      const k = shadeOf[gi] * (v.y < 0 ? 1.25 : 1);
      if (b > 0) {
        col[i * 3] = 0.42;
        col[i * 3 + 1] = 0.25;
        col[i * 3 + 2] = 0.16;
      } else {
        col[i * 3] = 0.09 * k;
        col[i * 3 + 1] = 0.08 * k;
        col[i * 3 + 2] = 0.075 * k;
      }
    }
    ng.setAttribute('aPartB', new THREE.BufferAttribute(pb, 2));
    ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return ng;
  });
  const merged = mergeGeometries(geos, false) as THREE.BufferGeometry;
  for (const g of geos) g.dispose();
  return merged;
}

const GLSL_BIRD = /* glsl */ `
#define FLOCKS ${FLOCKS}
uniform vec4 uFlockA[FLOCKS];
uniform vec4 uFlockB[FLOCKS];
uniform float uTime;
uniform float uMotion;
attribute vec4 aBird;
attribute vec3 aOffset;
attribute vec2 aPartB;
void birdXform(inout vec3 p, inout vec3 n) {
  int fi = int(aBird.x + 0.5);
  vec4 FA = uFlockA[fi];
  vec4 FB = uFlockB[fi];
  if (FA.w < 0.0) {
    p = vec3(0.0, -10000.0, 0.0);
    return;
  }
  float seed = aBird.y;
  float s2 = aBird.z;
  // Stones let fall disappear from the bird.
  if (aPartB.y > 0.5 && fract(seed * 7.77 + aPartB.y * 0.31) < FB.w) p *= 0.0;
  float w = (0.25 + 0.35 * s2) * (s2 < 0.5 ? 1.0 : -1.0) * uMotion;
  float ang = uTime * w + seed * 6.2831;
  vec3 off = aOffset * FA.w;
  vec3 o = vec3(off.x * cos(ang) - off.z * sin(ang), off.y * 0.45 + sin(uTime * 0.9 + seed * 17.0) * 1.2, off.x * sin(ang) + off.z * cos(ang));
  vec3 center = FA.xyz + o;
  // Round the camera, never through it.
  vec3 away = center - cameraPosition;
  float close = length(away);
  center += away / max(close, 0.01) * max(0.0, 5.0 - close);
  vec3 vel = FB.xyz + w * vec3(-o.z, 0.0, o.x);
  float spd = length(vel);
  vec3 f = spd > 0.01 ? vel / spd : vec3(0.0, 0.0, -1.0);
  float glide = smoothstep(-0.2, 0.7, sin(uTime * 0.7 + seed * 11.0));
  float flap = sin(uTime * (9.0 + seed * 4.0) + seed * 40.0) * mix(1.0, 0.2, glide);
  float wf = abs(aPartB.x);
  p.y += (flap * wf * wf * 0.3 + flap * wf * 0.08);
  float yaw = atan(-f.x, -f.z);
  float pitch = asin(clamp(f.y, -0.9, 0.9));
  float bank = -sign(w) * 0.4;
  // Bank (about z), pitch (about x), yaw (about y).
  float cb = cos(bank);
  float sb = sin(bank);
  p = vec3(p.x * cb - p.y * sb, p.x * sb + p.y * cb, p.z);
  n = vec3(n.x * cb - n.y * sb, n.x * sb + n.y * cb, n.z);
  float cp = cos(pitch);
  float sp = sin(pitch);
  p = vec3(p.x, p.y * cp - p.z * sp, p.y * sp + p.z * cp);
  n = vec3(n.x, n.y * cp - n.z * sp, n.y * sp + n.z * cp);
  float cy = cos(yaw);
  float sy = sin(yaw);
  p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
  n = vec3(n.x * cy + n.z * sy, n.y, -n.x * sy + n.z * cy);
  // Keep distant birds readable: enlarge with distance (a stylisation).
  float dist = length(center - cameraPosition);
  p *= aBird.w * clamp(dist / 150.0, 1.0, 6.0);
  p += center;
}
`;

/**
 * Flocks of birds, GPU-animated. Flock centres come from flight.ts each frame.
 * ARTISTIC RECONSTRUCTION (species, number, size, colour, flight).
 */
export class Birds {
  readonly object = new THREE.Group();
  private readonly mesh: THREE.InstancedMesh;
  private readonly uniforms: {
    uFlockA: THREE.IUniform<THREE.Vector4[]>;
    uFlockB: THREE.IUniform<THREE.Vector4[]>;
    uMotion: THREE.IUniform<number>;
  };
  private readonly states: FlockState[];
  private readonly material: THREE.MeshStandardMaterial;
  /** Average position of the visible flocks. */
  readonly center = new THREE.Vector3(600, 150, -300);
  visibleCount = 0;
  private time = -1;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile }) {
    this.object.name = 'Birds';
    const n = opts.quality.birdCount;
    const geo = birdGeometry(opts.quality.level !== 'low');
    const rng = createRng(105);
    const bird = new Float32Array(n * 4);
    const offs = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      bird[i * 4] = i % FLOCKS;
      bird[i * 4 + 1] = rng();
      bird[i * 4 + 2] = rng();
      bird[i * 4 + 3] = 0.85 + rng() * 0.35;
      // A point in a flattened ball, denser towards the middle.
      const a = rng() * Math.PI * 2;
      const r = Math.pow(rng(), 0.6);
      const y = (rng() - 0.5) * 2;
      offs[i * 3] = Math.cos(a) * r;
      offs[i * 3 + 1] = y * 0.5;
      offs[i * 3 + 2] = Math.sin(a) * r;
    }
    geo.setAttribute('aBird', new THREE.InstancedBufferAttribute(bird, 4));
    geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offs, 3));
    this.uniforms = {
      uFlockA: { value: Array.from({ length: FLOCKS }, () => new THREE.Vector4(0, 0, 0, -1)) },
      uFlockB: { value: Array.from({ length: FLOCKS }, () => new THREE.Vector4()) },
      uMotion: { value: 1 },
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, side: THREE.DoubleSide });
    mat.name = 'Birds';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms, { uTime: opts.shared.uTime });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${GLSL_BIRD}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal;\nvec3 bPos = position;\nbirdXform(bPos, objectNormal);')
        .replace('#include <begin_vertex>', 'vec3 transformed = bPos;');
    };
    this.material = mat;
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.name = 'Birds';
    this.mesh.userData.hotspot = 'birds';
    this.object.add(this.mesh);
    this.states = Array.from({ length: FLOCKS }, () => ({ visible: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spread: 0, released: 0 }));
    this.setTime(-1);
  }

  /** Event time (seconds; < 0 hides the birds). */
  setTime(t: number): void {
    this.time = t;
    let cx = 0;
    let cy = 0;
    let cz = 0;
    let n = 0;
    for (let f = 0; f < FLOCKS; f++) {
      const s = this.states[f];
      if (t < 0) s.visible = false;
      else flockState(f, t, s);
      const A = this.uniforms.uFlockA.value[f];
      const B = this.uniforms.uFlockB.value[f];
      if (!s.visible) {
        A.set(0, -10000, 0, -1);
        continue;
      }
      A.set(s.x, s.y, s.z, s.spread);
      B.set(s.vx, s.vy, s.vz, s.released);
      cx += s.x;
      cy += s.y;
      cz += s.z;
      n++;
    }
    this.visibleCount = n;
    this.mesh.visible = n > 0;
    if (n > 0) this.center.set(cx / n, cy / n, cz / n);
  }

  /** Visible flock states (for spawning falling stones and for sound). */
  get flocks(): readonly FlockState[] {
    return this.states;
  }

  get active(): boolean {
    return this.time >= 0 && this.visibleCount > 0;
  }

  update(ctx: FrameContext): void {
    this.uniforms.uMotion.value = ctx.reducedMotion ? 0.6 : 1;
  }

  /** 0..1 how many birds are close to a point (for sound). */
  nearness(p: THREE.Vector3): number {
    let k = 0;
    for (const s of this.states) {
      if (!s.visible) continue;
      const d = Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z);
      k += 1 / (1 + (d / 120) ** 2);
    }
    return Math.min(1, k / 4);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}
