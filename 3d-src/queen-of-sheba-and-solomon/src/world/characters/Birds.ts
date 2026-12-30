import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { Body, Embodied } from '../../controls/solid/bodies';
import type { BirdsState, FrameContext, WorldSystem } from '../../core/types';
import { courtCover, cx, sx } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

/** A small generic bird; wing vertices carry aWing (-1 / 1) for flapping in the shader. */
function birdGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const body = new THREE.SphereGeometry(0.06, 8, 6);
  body.scale(0.8, 0.75, 1.9);
  const head = new THREE.SphereGeometry(0.035, 8, 6);
  head.translate(0, 0.045, 0.1);
  const beak = new THREE.ConeGeometry(0.01, 0.035, 4);
  beak.rotateX(Math.PI / 2);
  beak.translate(0, 0.04, 0.145);
  const tail = new THREE.PlaneGeometry(0.06, 0.09);
  tail.rotateX(-Math.PI / 2);
  tail.translate(0, 0.0, -0.14);
  for (const g of [body, head, beak, tail]) {
    const ng = g.index ? g.toNonIndexed() : g;
    ng.deleteAttribute('uv');
    ng.setAttribute('aWing', new THREE.BufferAttribute(new Float32Array(ng.attributes.position.count), 1));
    parts.push(ng);
  }
  for (const s of [-1, 1]) {
    const w = new THREE.PlaneGeometry(0.17, 0.08, 2, 1);
    w.rotateX(-Math.PI / 2);
    w.translate((s * 0.17) / 2 + s * 0.03, 0.015, 0);
    const ng = w.toNonIndexed();
    ng.deleteAttribute('uv');
    ng.setAttribute('aWing', new THREE.BufferAttribute(new Float32Array(ng.attributes.position.count).fill(s), 1));
    parts.push(ng);
  }
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  g.computeVertexNormals();
  return g;
}

interface Bird {
  perched: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  color: THREE.Color;
  /** Circling flight: centre, radius, height, angular speed, phase. */
  orbit: { cx: number; cz: number; r: number; h: number; w: number; a: number; sway: number } | null;
}

const COLORS = [0xf0ece4, 0xe6e2da, 0x8a8a90, 0x7a5a3a, 0x2a2a2e, 0xc8a070, 0x5a6a7a].map((c) => new THREE.Color(c));

/**
 * Birds. In Solomon's court they can be shown assembled — the Quran says the
 * birds were among his hosts (27:17) and that he reviewed them (27:20); how
 * they were gathered is not described, so this staging is artistic.
 */
export class Birds implements WorldSystem, Embodied {
  readonly object = new THREE.Group();
  /** Those that sit where people walk. */
  readonly bodies: Body[] = [];
  /** Supplied by the App: whether there is room to sit there for a bird of radius `r`. */
  room: (x: number, z: number, r: number) => boolean = () => true;
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly flapAttr: THREE.InstancedBufferAttribute;
  private birds: Bird[] = [];
  private readonly dummy = new THREE.Object3D();
  state: BirdsState = 'scattered';

  constructor(shared: SharedUniforms) {
    this.object.name = 'Birds';
    const geo = birdGeometry();
    const max = 140;
    this.flapAttr = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2);
    geo.setAttribute('aFlap', this.flapAttr);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = shared.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aWing;\nattribute vec2 aFlap;\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          if (aWing != 0.0) {
            float ang = (sin(uTime * 13.0 + aFlap.x) * 0.95 * aFlap.y) + (1.0 - aFlap.y) * -1.1;
            float ax = abs(transformed.x) - 0.03;
            transformed.y += ax * sin(ang);
            transformed.x = sign(transformed.x) * (0.03 + ax * cos(ang));
          }`,
        );
    };
    this.mesh = new THREE.InstancedMesh(geo, mat, max);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.count = 0;
    this.mesh.userData.hotspot = 'birds';
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
    this.setState('scattered');
  }

  setState(s: BirdsState): void {
    this.state = s;
    const rng = createRng(s === 'assembled' ? 2717 : 3417);
    const list: Bird[] = [];
    const color = () => COLORS[Math.floor(rng() * COLORS.length)];
    const perch = (x: number, y: number, z: number, yaw: number, scale = 1) => list.push({ perched: true, x, y, z, yaw, scale, color: color(), orbit: null });
    const flyer = (ox: number, oz: number, r: number, h: number, sway = 1.5) =>
      list.push({ perched: false, x: 0, y: 0, z: 0, yaw: 0, scale: 1.6 + rng() * 0.8, color: color(), orbit: { cx: ox, cz: oz, r, h, w: (0.25 + rng() * 0.25) * (rng() < 0.5 ? -1 : 1), a: rng() * 6.28, sway } });
    if (s === 'assembled') {
      // Rows before the portico, facing Solomon (north).
      for (let row = 0; row < 6; row++) {
        for (let k = 0; k < 12; k++) {
          const x = cx(-11 + k * 2 + (row % 2) * 0.9 + (rng() - 0.5) * 0.5);
          const z = 8 + row * 2.6 + (rng() - 0.5) * 0.5;
          if (Math.abs(x - cx(0)) < 1.4 && row < 2) continue; // room for the hoopoe's place
          perch(x, 0, z, Math.PI + (rng() - 0.5) * 0.4, 1.8 + rng() * 1.4);
          this.settle(list[list.length - 1]);
        }
      }
      for (let k = 0; k < 18; k++) {
        const z = 6 + k * 4.5;
        perch(cx(45.6), 8.15, z, -Math.PI / 2, 1.3);
        perch(cx(-45.6), 8.15, z + 2, Math.PI / 2, 1.3);
      }
      // Each on a circle of its own, so that they never meet.
      for (let k = 0; k < 14; k++) flyer(cx(0), 30, 18 + k * 1.6 + rng() * 0.5, 16 + rng() * 14);
    } else {
      for (let k = 0; k < 8; k++) perch(cx(45.6), 8.15, 10 + k * 9, -Math.PI / 2, 1.2);
      for (let k = 0; k < 10; k++) flyer(cx(0), 40, 30 + k * 4 + rng() * 2.5, 26 + rng() * 20);
    }
    // A few birds over the Queen's gardens, one above the other.
    for (let k = 0; k < 9; k++) flyer(sx(-20 + rng() * 40), 150 + rng() * 80, 25 + rng() * 40, 14 + ((k * 5) % 9) * 2.2 + rng() * 0.4, 0.4);
    for (let k = 0; k < 6; k++) perch(sx(-6.2 + rng() * 0.4), 0.25, 60 + k * 18, rng() * 6.28, 1);
    this.birds = list;
    this.bodies.length = 0;
    for (const b of list) if (b.perched && b.y < 2) this.bodies.push({ x: b.x, z: b.z, r: 0.11 * b.scale, y0: b.y - 0.05 * b.scale, y1: b.y + 0.08 * b.scale });
  }

  /** Sets a bird down on whatever lies there, beside the people and the kerbs. */
  private settle(b: Bird): void {
    const { x, z } = b;
    const r = 0.13 * b.scale;
    search: for (let d = 0; d < 2; d += 0.1) {
      for (let k = 0; k < (d > 0 ? 12 : 1); k++) {
        const a = (k / 12) * Math.PI * 2;
        b.x = x + Math.cos(a) * d;
        b.z = z + Math.sin(a) * d;
        if (this.room(b.x, b.z, r)) break search;
      }
    }
    b.y = courtCover(b.x - cx(0), b.z) + 0.05 * b.scale;
  }

  update(ctx: FrameContext): void {
    const camX = ctx.camera.position.x;
    const d = this.dummy;
    let n = 0;
    for (const b of this.birds) {
      if (n >= this.mesh.instanceMatrix.count) break;
      if (b.orbit) {
        const o = b.orbit;
        o.a += o.w * ctx.dt;
        b.x = o.cx + Math.cos(o.a) * o.r;
        b.z = o.cz + Math.sin(o.a) * o.r;
        b.y = o.h + Math.sin(o.a * 3) * o.sway;
        // Facing along the circle.
        b.yaw = Math.atan2(-Math.sin(o.a) * Math.sign(o.w), Math.cos(o.a) * Math.sign(o.w));
      }
      if ((b.x < 0) !== (camX < 0)) continue;
      d.position.set(b.x, b.y, b.z);
      d.rotation.set(0, b.yaw, b.orbit ? -Math.sign(b.orbit.w) * 0.25 : 0);
      d.scale.setScalar(b.scale);
      d.updateMatrix();
      this.mesh.setMatrixAt(n, d.matrix);
      this.mesh.setColorAt(n, b.color);
      this.flapAttr.setXY(n, (b.x + b.z) * 0.37, b.orbit ? 1 : 0);
      n++;
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.flapAttr.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}

