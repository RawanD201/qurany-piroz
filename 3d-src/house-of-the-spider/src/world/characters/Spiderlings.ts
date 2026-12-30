import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, WorldSystem, YoungState } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';

/** Body length of a spiderling (cm): a few millimetres, enlarged a little to be seen. */
const SIZE = 0.17;
/** The outside of the sac on which they sit (its half sizes, cm), and how far apart they keep on it. */
const SAC = new THREE.Vector3(0.86, 0.97, 0.78);
const APART = 0.16;

function part(geo: THREE.BufferGeometry, color: number, leg: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  const n = g.attributes.position.count;
  const c = new THREE.Color(color);
  const col = new Float32Array(n * 3);
  const legs = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    col.set([c.r, c.g, c.b], i * 3);
    legs[i] = leg;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aLeg', new THREE.BufferAttribute(legs, 1));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}

/** One spiderling, +y forward, +z up, feet at z = 0. */
function spiderlingGeometry(): THREE.BufferGeometry {
  const s = SIZE;
  const parts: THREE.BufferGeometry[] = [];
  const abd = new THREE.SphereGeometry(s * 0.3, 10, 8);
  abd.scale(1, 1.2, 0.85);
  abd.translate(0, -s * 0.25, s * 0.3);
  parts.push(part(abd, 0xd2a64e, 0));
  const ceph = new THREE.SphereGeometry(s * 0.22, 9, 7);
  ceph.scale(1, 1.1, 0.7);
  ceph.translate(0, s * 0.22, s * 0.24);
  parts.push(part(ceph, 0x3a2717, 0));
  const angles = [30, 62, 108, 148];
  for (let i = 0; i < 4; i++) {
    for (const side of [-1, 1]) {
      const a = THREE.MathUtils.degToRad(angles[i]);
      const dir = new THREE.Vector3(Math.sin(a) * side, Math.cos(a), 0);
      const hip = new THREE.Vector3(dir.x * s * 0.15, s * 0.22 + dir.y * s * 0.1, s * 0.24);
      const knee = hip.clone().addScaledVector(dir, s * 0.45).add(new THREE.Vector3(0, 0, s * 0.22));
      const foot = hip.clone().addScaledVector(dir, s * 0.95);
      foot.z = 0;
      for (const [p, q] of [
        [hip, knee],
        [knee, foot],
      ] as const) {
        const d = q.clone().sub(p);
        const len = d.length();
        const g = new THREE.CylinderGeometry(s * 0.018, s * 0.025, len, 4, 1, true);
        g.translate(0, len / 2, 0);
        g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
        g.translate(p.x, p.y, p.z);
        parts.push(part(g, 0x8a6a3e, 1 + i + (side > 0 ? 4 : 0)));
      }
    }
  }
  const merged = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  merged.computeVertexNormals();
  return merged;
}

export interface SpiderlingsOptions {
  shared: SharedUniforms;
  count: number;
  /** Centre of the egg sac. */
  sac: THREE.Vector3;
  /** A point on the mother's back for spiderling `seed` (world), or null while she is not there. */
  motherPoint: (seed: number, out: THREE.Vector3) => THREE.Vector3 | null;
  /** Moves a point out of the mother's body, if it is in it. */
  offMother: (p: THREE.Vector3) => void;
  shadows: boolean;
}

interface Young {
  pos: THREE.Vector3;
  home: THREE.Vector3;
  away: THREE.Vector3;
  heading: number;
  delay: number;
  seed: number;
  shown: number;
}

/**
 * The young: they hatch from the sac, gather quietly around it, climb over
 * their mother (in the species that eat her: shown only as a crowd that covers
 * her, never in detail), and scatter. Drawn as one instanced mesh.
 */
export class Spiderlings implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly geo: THREE.BufferGeometry;
  private readonly mat: THREE.MeshStandardMaterial;
  private readonly young: Young[] = [];
  private mode: YoungState = 'hidden';
  private clock = 0;
  private readonly uMoving = { value: 0 };
  private readonly m4 = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3();
  private readonly tmp = new THREE.Vector3();
  private readonly centroid = new THREE.Vector3();
  private readonly goal = new THREE.Vector3();

  constructor(private readonly opts: SpiderlingsOptions) {
    this.object.name = 'Spiderlings';
    this.geo = spiderlingGeometry();
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
    const uMoving = this.uMoving;
    this.mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = opts.shared.uTime;
      shader.uniforms.uMoving = uMoving;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aLeg;\nuniform float uTime;\nuniform float uMoving;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          if (aLeg > 0.5) {
            float ph = float(gl_InstanceID) * 1.37 + aLeg * 0.9;
            transformed.z += max(0.0, sin(uTime * 22.0 + ph)) * ${(SIZE * 0.12).toFixed(3)} * uMoving;
          }`,
        );
    };
    const n = Math.max(24, Math.round(opts.count));
    this.mesh = new THREE.InstancedMesh(this.geo, this.mat, n);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = opts.shadows;
    this.mesh.userData.hotspot = 'young';
    this.pickables.push(this.mesh);
    this.object.add(this.mesh);
    const rng = createRng(1729);
    const sac = opts.sac;
    for (let i = 0; i < n; i++) {
      // On the outside of the sac (its radii are about 0.8 × 0.9 × 0.7 cm), mostly on the side facing out.
      const dir = new THREE.Vector3(rng() * 2 - 1, rng() * 2 - 1, rng() * 1.4 - 0.25).normalize();
      const home = new THREE.Vector3(sac.x + dir.x * SAC.x, sac.y + dir.y * SAC.y, sac.z + dir.z * SAC.z);
      const da = rng() * Math.PI * 2;
      const dist = 6 + rng() * 18;
      const away = new THREE.Vector3(home.x + Math.cos(da) * dist, home.y + Math.sin(da) * dist * 0.6 - rng() * 6, home.z + rng() * 4);
      this.young.push({ pos: sac.clone(), home, away, heading: rng() * Math.PI * 2, delay: rng(), seed: rng(), shown: 0 });
    }
    this.spread();
    this.object.visible = false;
  }

  /** Moves them apart on the sac, so that none sits in another. */
  private spread(): void {
    const { sac } = this.opts;
    for (let pass = 0; pass < 12; pass++) {
      this.young.forEach((a, i) => {
        for (const b of this.young.slice(i + 1)) {
          const d = this.tmp.copy(b.home).sub(a.home);
          const near = APART - d.length();
          if (near <= 0) continue;
          d.setLength(near / 2);
          b.home.add(d);
          a.home.sub(d);
        }
      });
      for (const y of this.young) {
        const d = this.tmp.copy(y.home).sub(sac).divide(SAC);
        y.home.copy(sac).add(d.normalize().multiply(SAC));
      }
    }
  }

  /** They walk on the sac and on their mother, not through them. */
  private goRound(p: THREE.Vector3): void {
    const { sac } = this.opts;
    const d = this.s.copy(p).sub(sac).divide(SAC);
    if (d.lengthSq() < 0.98 && d.lengthSq() > 1e-6) p.copy(sac).add(d.normalize().multiply(SAC));
    this.opts.offMother(p);
  }

  get count(): number {
    return this.young.length;
  }

  get state(): YoungState {
    return this.mode;
  }

  /** Changes what the young do. `instant` puts them where that state has them at once. */
  setState(s: YoungState, instant = false): void {
    this.mode = s;
    this.clock = 0;
    this.object.visible = s !== 'hidden' && s !== 'eggs';
    for (const y of this.young) {
      if (s === 'hidden' || s === 'eggs') {
        y.pos.copy(this.opts.sac);
        y.shown = 0;
      } else if (instant) {
        y.shown = s === 'dispersing' ? 0 : 1;
        if (s === 'onMother') {
          const p = this.opts.motherPoint(y.seed, this.tmp);
          y.pos.copy(p ?? y.home);
        } else {
          y.pos.copy(s === 'dispersing' ? y.away : y.home);
          this.goRound(y.pos);
        }
      }
    }
    this.write();
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.centroid);
  }

  update(ctx: FrameContext): void {
    if (!this.object.visible) return;
    const dt = ctx.dt;
    this.clock += dt;
    let moving = 0;
    for (const y of this.young) {
      let target: THREE.Vector3 = y.home;
      let speed = 1.1;
      switch (this.mode) {
        case 'hatching': {
          // They come out one after another over a few seconds.
          if (this.clock < y.delay * 6) continue;
          y.shown = Math.min(1, y.shown + dt * 2);
          break;
        }
        case 'clustered':
          y.shown = 1;
          speed = 0.6;
          break;
        case 'onMother': {
          y.shown = 1;
          if (this.clock < y.delay * 5) break;
          const p = this.opts.motherPoint(y.seed, this.tmp);
          if (p) target = p;
          speed = 0.9;
          break;
        }
        case 'dispersing':
          target = y.away;
          speed = 2.6 + y.seed * 2;
          if (this.clock > y.delay * 3) y.shown = Math.max(0, 1 - clamp01((y.pos.distanceTo(y.home) - 4) / 10));
          break;
        default:
          break;
      }
      const goal = this.goal.copy(target);
      if (this.mode !== 'hatching') this.goRound(goal);
      const d = this.tmp.copy(goal).sub(y.pos);
      const len = d.length();
      if (len > 0.02 && dt > 0) {
        const step = Math.min(len, speed * dt);
        y.pos.addScaledVector(d, step / len);
        if (this.mode !== 'hatching') this.goRound(y.pos);
        y.heading = Math.atan2(d.y, d.x) - Math.PI / 2;
        moving++;
      }
    }
    this.uMoving.value += ((moving > this.young.length * 0.1 ? 1 : 0.15) - this.uMoving.value) * Math.min(1, ctx.realDt * 4);
    this.write();
  }

  private write(): void {
    this.centroid.set(0, 0, 0);
    let n = 0;
    this.young.forEach((y, i) => {
      this.q.setFromAxisAngle(this.s.set(0, 0, 1), y.heading);
      this.s.setScalar(y.shown);
      this.m4.compose(y.pos, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m4);
      if (y.shown > 0.5) {
        this.centroid.add(y.pos);
        n++;
      }
    });
    if (n) this.centroid.multiplyScalar(1 / n);
    else this.centroid.copy(this.opts.sac);
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.geo.dispose();
    this.mat.dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}
