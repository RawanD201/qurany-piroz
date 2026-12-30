import * as THREE from 'three';
import { clamp01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, WorldSystem } from '../../core/types';
import { LOCATIONS } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

interface Bird {
  cx: number;
  cz: number;
  r: number;
  h: number;
  speed: number;
  phase: number;
  /** Life level above which this bird appears (the first two always fly). */
  threshold: number;
  size: number;
}

/**
 * Birds as distant silhouettes: two birds of prey circling high over the
 * empty ruins, and — when life returns at the end — small birds flying low
 * over the land. Movement returning to the land is an artistic image.
 */
export class Birds implements WorldSystem {
  readonly object = new THREE.Group();
  private readonly mesh: THREE.InstancedMesh;
  private readonly birds: Bird[] = [];
  private readonly geo: THREE.BufferGeometry;
  private readonly mat: THREE.MeshBasicMaterial;
  private readonly m4 = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  life = 0;

  constructor(opts: {
    shared: SharedUniforms;
    groundAt: (x: number, z: number) => number;
    scale: number;
    /** Whether something of this radius would touch a wall or a tree there. */
    blockedAt?: (x: number, y: number, z: number, r: number) => boolean;
  }) {
    this.object.name = 'Birds';
    // A bird: body and two wings (wing tips carry aWing = ±1).
    const pos = [0, 0, 0.35, 0, 0, -0.3, -1, 0, -0.05, 0, 0, 0.35, 1, 0, -0.05, 0, 0, -0.3];
    const wing = [0, 0, 1, 0, 0, 1];
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.geo.setAttribute('aWing', new THREE.Float32BufferAttribute(wing, 1));
    this.geo.computeVertexNormals();
    const shared = opts.shared;
    this.mat = new THREE.MeshBasicMaterial({ color: 0x2a2420, side: THREE.DoubleSide, fog: true });
    this.mat.name = 'Birds';
    this.mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = shared.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aWing;\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          #ifdef USE_INSTANCING
            float seed = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.11;
            float big = step(3.0, length(instanceMatrix[0].xyz));
          #else
            float seed = 0.0;
            float big = 0.0;
          #endif
          // Birds of prey glide with slow beats; small birds flap quickly.
          float f = mix(11.0, 2.2, big);
          float flap = sin(uTime * f + seed * 13.0) * mix(0.55, 0.25, big);
          transformed.y += aWing * flap;
          transformed.x *= 1.0 - aWing * abs(flap) * 0.15;`,
        );
    };
    const rng = createRng(606);
    // Two birds of prey over the town.
    this.birds.push({ cx: 10, cz: -5, r: 70, h: 90, speed: 0.11, phase: 0, threshold: -1, size: 0.9 });
    this.birds.push({ cx: -30, cz: 20, r: 95, h: 120, speed: -0.08, phase: 2, threshold: -1, size: 0.8 });
    const n = Math.round(26 * opts.scale) + 4;
    const R = LOCATIONS.rest;
    for (let i = 0; i < n; i++) {
      const nearRest = i % 3 === 0;
      const a = rng() * Math.PI * 2;
      const d = nearRest ? rng() * 30 : 40 + rng() * 260;
      this.birds.push({
        cx: (nearRest ? R.x : 0) + Math.cos(a) * d,
        cz: (nearRest ? R.z : 0) + Math.sin(a) * d,
        r: 8 + rng() * 26,
        h: 6 + rng() * 22,
        speed: (0.3 + rng() * 0.5) * (rng() < 0.5 ? -1 : 1),
        phase: rng() * 6.28,
        threshold: 0.35 + rng() * 0.5,
        size: 0.13 + rng() * 0.06,
      });
    }
    this.mesh = new THREE.InstancedMesh(this.geo, this.mat, this.birds.length);
    this.mesh.frustumCulled = false;
    this.mesh.name = 'Birds';
    this.object.add(this.mesh);
    this.baseY = this.birds.map((b) => {
      // Where the hill or a tree is in the way of its circle, it flies higher.
      let base = opts.groundAt(b.cx, b.cz);
      const meets = (): boolean => {
        for (let a = 0; a < Math.PI * 2; a += 1 / b.r) {
          const x = b.cx + Math.cos(a) * b.r;
          const z = b.cz + Math.sin(a) * b.r * 0.8;
          for (let y = base + b.h - 2; y <= base + b.h + 2; y++) if (y < opts.groundAt(x, z) + 2 || opts.blockedAt?.(x, y, z, 1)) return true;
        }
        return false;
      };
      for (let up = 0; up < 60 && meets(); up++) base++;
      return base;
    });
  }

  private readonly baseY: number[];

  update(ctx: FrameContext): void {
    let k = 0;
    const t = ctx.time;
    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      const show = b.threshold < 0 ? 1 - clamp01((this.life - 0.6) * 2) * 0.5 : clamp01((this.life - b.threshold) * 6);
      if (show < 0.05) continue;
      const a = b.phase + t * b.speed * (ctx.reducedMotion ? 0.6 : 1);
      const x = b.cx + Math.cos(a) * b.r;
      const z = b.cz + Math.sin(a) * b.r * 0.8;
      const y = this.baseY[i] + b.h + Math.sin(a * 2.3 + b.phase) * 2;
      // Fly tangentially to the circle.
      const vx = -Math.sin(a) * b.speed;
      const vz = Math.cos(a) * b.speed * 0.8;
      const yaw = Math.atan2(vx, vz);
      const bank = b.speed > 0 ? -0.3 : 0.3;
      this.e.set(0, yaw, bank, 'YXZ');
      this.q.setFromEuler(this.e);
      const big = b.threshold < 0;
      const sz = big ? b.size * 4 : b.size * 3 * show;
      this.s.set(sz, sz, sz);
      this.p.set(x, y, z);
      this.m4.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(k++, this.m4);
    }
    this.mesh.count = k;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.geo.dispose();
    this.mat.dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}
