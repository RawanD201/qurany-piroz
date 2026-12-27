import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { FrameContext, SleepersState, WorldSystem } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { CAVE_ORIGIN, SLEEPERS, floorLocal, vnoise3 } from './caveShape';
import { caveLitMaterial } from './caveLighting';

/**
 * The sleepers: peaceful, non-detailed forms under one continuous drape on the
 * ledge of the cleft. They are deliberately indistinct — no faces, no
 * individual features — and their number cannot be read from them, because
 * the Quran reports differing claims about it and says "My Lord is Best Aware
 * of their number" (18:22).
 *
 * "We caused them to turn over to the right and the left" (18:18) is shown as
 * a very slow, slight shift of the forms over the years; how often is not
 * stated, so the rhythm is artistic.
 */

interface Form {
  /** Position along the ledge (z) and lateral offset of the head end. */
  z: number;
  width: number;
  height: number;
  /** Head end (x) and length of the form. */
  headX: number;
  length: number;
  /** Lean direction when turned (±). */
  lean: number;
}

const NX = 56;
const NZ = 84;

function makeForms(): Form[] {
  const rng = createRng(1822);
  const forms: Form[] = [];
  let z = SLEEPERS.z0 + 0.42;
  // Irregular spacing and overlap: the forms merge into one another under the cloth.
  while (z < SLEEPERS.z1 - 0.35) {
    forms.push({
      z,
      width: 0.18 + rng() * 0.08,
      height: 0.27 + rng() * 0.14,
      headX: 9.45 + (rng() - 0.5) * 0.3,
      length: 1.55 + rng() * 0.3,
      lean: rng() < 0.5 ? -1 : 1,
    });
    z += 0.36 + rng() * 0.34;
  }
  return forms;
}

/** Height of one form at (x, z) for a turn amount (-1..1). */
function formHeight(f: Form, x: number, z: number, turn: number): number {
  const u = (f.headX - x) / f.length; // 0 at the head, 1 at the feet
  if (u < -0.12 || u > 1.08) return 0;
  // Along the body: rounded head and shoulders, tapering to the feet.
  const along = u < 0 ? Math.cos((u / 0.12) * Math.PI * 0.5) * 0.9 : 0.62 + 0.38 * Math.cos(Math.min(1, u) * Math.PI * 0.55) - 0.25 * Math.max(0, u - 0.75);
  const zc = f.z + f.lean * turn * 0.07 * (1 - u * 0.4);
  const w = f.width * (1 - 0.25 * Math.max(0, u - 0.4));
  const across = Math.exp(-(((z - zc) / w) ** 2));
  const skew = 1 + f.lean * turn * 0.18 * ((z - f.z) / w);
  return Math.max(0, f.height * along * across * skew);
}

/** Smooth maximum: overlapping forms become one continuous surface. */
function drapeHeight(forms: Form[], x: number, z: number, turn: number): number {
  let sum = 0;
  for (const f of forms) {
    const h = formHeight(f, x, z, turn);
    sum += Math.exp(h * 22);
  }
  const h = Math.log(sum + 1e-9) / 22;
  // Folds in the cloth.
  const fold = (vnoise3(x * 3.1, 0.2, z * 2.2) - 0.5) * 0.035 + (vnoise3(x * 7.5, 0.7, z * 6.1) - 0.5) * 0.012;
  return Math.max(0.018, h + fold * Math.min(1, h * 6));
}

export class Sleepers implements WorldSystem {
  readonly object = new THREE.Group();
  /** For picking. */
  readonly pickables: THREE.Object3D[] = [];
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.ShaderMaterial;
  private readonly uTurn: THREE.IUniform<number> = { value: 0 };
  private state: SleepersState = 'asleep';
  private wake = 0;

  constructor(
    private readonly shared: SharedUniforms,
    uPatch: THREE.IUniform<number>,
  ) {
    this.object.name = 'Sleepers';
    this.object.position.set(CAVE_ORIGIN.x, CAVE_ORIGIN.y, CAVE_ORIGIN.z);
    const forms = makeForms();
    this.geometry = this.build(forms);
    this.material = caveLitMaterial(shared, uPatch, {
      name: 'SleepersDrape',
      vertexColors: true,
      color: 0xffffff,
      uniforms: { uTurn: this.uTurn },
      vertexPars: 'attribute vec3 aAlt;\nattribute vec3 aAltNormal;\nattribute float aRise;\nuniform float uTurn;',
      // Morph between the two turned shapes; lift a little when waking.
      displace: `
        float tw = 0.5 + 0.5 * uTurn;
        transformed = mix(position, aAlt, tw);
        objectNormal = normalize(mix(normal, aAltNormal, tw));
        transformed.y += uWake * 0.3 * aRise;
      `,
    });
    const mesh = new THREE.Mesh(this.geometry, this.material);
    mesh.name = 'SleepersDrape';
    mesh.userData.hotspot = 'sleepers';
    this.object.add(mesh);
    this.pickables.push(mesh);
  }

  private build(forms: Form[]): THREE.BufferGeometry {
    const { x0, x1, z0, z1 } = SLEEPERS;
    const n = NX * NZ;
    const pos = new Float32Array(n * 3);
    const alt = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const ao = new Float32Array(n);
    const rise = new Float32Array(n);
    const rng = createRng(77);
    const palette = [0x8a7a64, 0x7c6e5e, 0x938068, 0x857766].map((c) => new THREE.Color(c));
    const c = new THREE.Color();
    const heightAt = (x: number, z: number, turn: number) => {
      // The cloth lies flat at the edges of the ledge.
      const ex = Math.min(x - x0, x1 - x) / 0.25;
      const ez = Math.min(z - z0, z1 - z) / 0.25;
      const edge = Math.min(1, Math.max(0, Math.min(ex, ez)));
      return floorLocal(x, z) + 0.012 + drapeHeight(forms, x, z, turn) * edge;
    };
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i;
        const x = x0 + ((x1 - x0) * i) / (NX - 1);
        const z = z0 + ((z1 - z0) * j) / (NZ - 1);
        pos[k * 3] = x;
        pos[k * 3 + 1] = heightAt(x, z, -1);
        pos[k * 3 + 2] = z;
        rise[k] = Math.max(0, pos[k * 3 + 1] - floorLocal(x, z) - 0.03);
        alt[k * 3] = x;
        alt[k * 3 + 1] = heightAt(x, z, 1);
        alt[k * 3 + 2] = z;
        // Muted wool and linen tones; patches blend so no single form stands out.
        const pn = vnoise3(x * 0.9, 0.3, z * 0.9);
        c.copy(palette[Math.floor(pn * 3.99)]).lerp(palette[(Math.floor(pn * 3.99) + 1) % 4], (pn * 4) % 1);
        c.multiplyScalar(0.92 + rng() * 0.06);
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
        ao[k] = 1;
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < NZ - 1; j++) {
      for (let i = 0; i < NX - 1; i++) {
        const a = j * NX + i;
        const b = a + 1;
        const cc = a + NX;
        const d = cc + 1;
        idx.push(a, cc, b, b, cc, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const altGeo = new THREE.BufferGeometry();
    altGeo.setAttribute('position', new THREE.BufferAttribute(alt, 3));
    altGeo.setIndex(idx);
    altGeo.computeVertexNormals();
    geo.setAttribute('aAlt', new THREE.BufferAttribute(alt, 3));
    geo.setAttribute('aAltNormal', altGeo.getAttribute('normal'));
    altGeo.dispose();
    // Occlusion in the folds: darker where the cloth dips between forms.
    const nor = geo.getAttribute('normal') as THREE.BufferAttribute;
    for (let k = 0; k < n; k++) {
      const flat = nor.getY(k);
      ao[k] = 0.55 + 0.45 * Math.min(1, flat * 1.2);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aAO', new THREE.BufferAttribute(ao, 1));
    geo.setAttribute('aRise', new THREE.BufferAttribute(rise, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  setState(s: SleepersState): void {
    this.state = s;
    this.object.visible = s !== 'hidden';
    if (s === 'asleep') this.wake = 0;
  }

  update(ctx: FrameContext): void {
    if (!this.object.visible) return;
    // A very slow turn from one side to the other over the years (artistic rhythm).
    const year = this.shared.uYear.value;
    this.uTurn.value = Math.sin((year / 46) * Math.PI * 2);
    const target = this.state === 'awake' ? 1 : this.state === 'waking' ? 0.55 : 0;
    this.wake += (target - this.wake) * Math.min(1, ctx.realDt * 0.6);
    this.shared.uWake.value = this.wake;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.object.removeFromParent();
  }
}
