import * as THREE from 'three';
import { clamp, clamp01, damp, smooth01, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, HotspotId, WorldSystem } from '../../core/types';
import { POST_FACE_X } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { motionFrom, webOffset } from '../webMath';

/**
 * An orb-weaving spider, built in code: carapace, abdomen, eyes, fangs, palps
 * and eight legs. The legs are solved with two-bone IK to feet that stay
 * planted on the threads and step in two alternating groups (L1 R2 L3 R4 /
 * R1 L2 R3 L4), as spiders walk. Her shape and colours follow the European
 * garden spider (Araneus diadematus), with the white cross on the abdomen;
 * the male is smaller and slighter, with longer legs and swollen palps.
 *
 * Body frame: +y forward (the head), +x right, +z dorsal (away from the web).
 * Positions given to the spider are "rest" positions on the web (before the
 * wind moves it); the wind's offset (webMath.ts) is added when drawing, so she
 * rides the threads as they move.
 */

interface Proportions {
  /** Height of the body above the threads. */
  lift: number;
  ceph: { y: number; z: number; s: [number, number, number] };
  abdomen: { y: number; z: number; s: [number, number, number] };
  /** Leg lengths I–IV. */
  legs: [number, number, number, number];
  legRadius: number;
  palpBulb: number;
}

const FEMALE: Proportions = {
  lift: 0.34,
  ceph: { y: 0.27, z: 0.05, s: [0.27, 0.32, 0.16] },
  abdomen: { y: -0.52, z: 0.16, s: [0.47, 0.62, 0.44] },
  legs: [2.3, 2.05, 1.35, 1.85],
  legRadius: 0.05,
  palpBulb: 0,
};

const MALE: Proportions = {
  lift: 0.26,
  ceph: { y: 0.2, z: 0.03, s: [0.2, 0.25, 0.11] },
  abdomen: { y: -0.34, z: 0.07, s: [0.21, 0.34, 0.18] },
  legs: [2.35, 2.05, 1.15, 1.6],
  legRadius: 0.032,
  palpBulb: 0.07,
};

/** Angle of each leg's hip from straight ahead (degrees), legs I–IV. */
const HIP_ANGLE = [30, 62, 108, 148];
/** How far each foot rests from its hip, as a fraction of the leg's length. */
const REACH = [0.8, 0.74, 0.6, 0.72];

interface Leg {
  side: 1 | -1;
  index: number;
  group: 0 | 1;
  hip: THREE.Vector3;
  rest: THREE.Vector3;
  a: number;
  b: number;
  /** Planted foot, as a rest position on the web (the wind's offset is added when drawn). */
  foot: THREE.Vector3;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t: number;
  phase: number;
}

function abdomenTexture(male: boolean): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const rng = createRng(male ? 77 : 41);
  // Canvas x = u (around the abdomen; dorsal midline at u = 0.25), y = front (top) to rear (bottom).
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, male ? '#86603a' : '#b07a40');
  base.addColorStop(0.6, male ? '#6e4c2c' : '#986034');
  base.addColorStop(1, male ? '#4e3420' : '#683e20');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  // The underside is darker, with two pale stripes.
  ctx.fillStyle = 'rgba(30, 18, 10, 0.75)';
  ctx.fillRect(w * 0.55, 0, w * 0.4, h);
  ctx.fillStyle = 'rgba(210, 190, 150, 0.35)';
  ctx.fillRect(w * 0.7, h * 0.25, w * 0.025, h * 0.55);
  ctx.fillRect(w * 0.775, h * 0.25, w * 0.025, h * 0.55);
  // The folium: a dark, scalloped band down the back.
  const cx = w * 0.25;
  ctx.fillStyle = 'rgba(45, 26, 12, 0.7)';
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const v = i / 24;
    const half = (0.13 - 0.07 * v) * w * (1 + 0.18 * Math.sin(v * Math.PI * 7));
    if (i === 0) ctx.moveTo(cx - half, v * h);
    else ctx.lineTo(cx - half, v * h);
  }
  for (let i = 24; i >= 0; i--) {
    const v = i / 24;
    const half = (0.13 - 0.07 * v) * w * (1 + 0.18 * Math.sin(v * Math.PI * 7));
    ctx.lineTo(cx + half, v * h);
  }
  ctx.closePath();
  ctx.fill();
  if (!male) {
    // The white cross of the garden spider: a line of pale spots and a bar across.
    const spot = (x: number, y: number, r: number) => {
      ctx.fillStyle = 'rgba(245, 238, 220, 0.95)';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    for (let i = 0; i < 6; i++) spot(cx + (rng() - 0.5) * 2, h * (0.14 + i * 0.075), 3.2 - i * 0.25);
    for (const dx of [-1, 1]) for (let i = 1; i <= 3; i++) spot(cx + dx * i * 7.5, h * 0.3 + i * 1.5, 2.8 - i * 0.4);
  }
  // Fine speckles.
  for (let i = 0; i < 900; i++) {
    const x = rng() * w;
    const y = rng() * h;
    ctx.fillStyle = rng() < 0.5 ? 'rgba(255, 230, 190, 0.18)' : 'rgba(20, 10, 5, 0.25)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Thickness along a leg: [place 0..1, radius]. The thigh swells; the shin narrows joint by joint to a fine foot. */
const THIGH: ReadonlyArray<readonly [number, number]> = [[0, 0.72], [0.06, 0.95], [0.25, 1.12], [0.55, 1.04], [0.85, 0.84], [0.95, 0.9], [1, 0.8]];
const SHIN: ReadonlyArray<readonly [number, number]> = [[0, 0.95], [0.06, 1.08], [0.25, 0.98], [0.44, 0.76], [0.47, 0.64], [0.5, 0.7], [0.68, 0.52], [0.84, 0.42], [0.86, 0.35], [0.95, 0.28], [0.99, 0.18], [1, 0.02]];

/** A unit leg segment along +y (0..1) with light and dark bands and fine spines. */
function legSegmentGeometry(profile: ReadonlyArray<readonly [number, number]>, seed: number): THREE.BufferGeometry {
  const radius = (y: number): number => {
    const k = Math.max(1, profile.findIndex((e) => e[0] >= y));
    const [a, b] = [profile[k - 1], profile[k]];
    return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
  };
  const outline: THREE.Vector2[] = [];
  for (let k = 0; k <= 40; k++) outline.push(new THREE.Vector2(radius(k / 40), k / 40));
  const tube = new THREE.LatheGeometry(outline, 14).toNonIndexed();
  tube.deleteAttribute('uv');
  const pos = Array.from(tube.getAttribute('position').array);
  const nrm = Array.from(tube.getAttribute('normal').array);
  tube.dispose();
  const skin = pos.length / 3;
  const rng = createRng(seed);
  for (let k = 0; k < 26; k++) {
    const y = 0.08 + rng() * 0.84;
    const a = rng() * Math.PI * 2;
    const r = radius(y);
    const long = 0.7 + rng() * 0.9;
    const at = (turn: number, up: number, out: number): number[] => [Math.cos(a + turn) * out, up, Math.sin(a + turn) * out];
    const tip = at(0, Math.min(1, y + 0.05 + rng() * 0.02), r + long);
    const foot = [at(-0.12, y, r * 0.95), at(0.12, y, r * 0.95), at(0, y + 0.012, r * 0.95)];
    for (let e = 0; e < 3; e++) {
      pos.push(...foot[e], ...tip, ...foot[(e + 1) % 3]);
      for (let v = 0; v < 3; v++) nrm.push(Math.cos(a), 0, Math.sin(a));
    }
  }
  const light = new THREE.Color(0xb48a5a);
  const dark = new THREE.Color(0x3a2414);
  const c = new THREE.Color();
  const colors: number[] = [];
  for (let i = 0; i < pos.length / 3; i++) {
    const band = i < skin ? smooth01((Math.sin(pos[i * 3 + 1] * Math.PI * 2 * 1.5 + 0.6) + 0.2) * 2) : 0.1;
    c.copy(dark).lerp(light, band * 0.85);
    colors.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return g;
}

/** Distance from a point to the segment a–b. */
function toSegment(p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3): number {
  const [ex, ey, ez] = [b.x - a.x, b.y - a.y, b.z - a.z];
  const t = clamp01(((p.x - a.x) * ex + (p.y - a.y) * ey + (p.z - a.z) * ez) / Math.max(1e-6, ex * ex + ey * ey + ez * ez));
  return Math.hypot(p.x - a.x - ex * t, p.y - a.y - ey * t, p.z - a.z - ez * t);
}

export interface SpiderOptions {
  male: boolean;
  shared: SharedUniforms;
  hotspot: HotspotId;
  shadows: boolean;
}

const UP = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);

export class Spider implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  readonly male: boolean;
  private readonly p: Proportions;
  private readonly legs: Leg[] = [];
  /** Thighs, and below the knee the shins. */
  private readonly legMesh: THREE.InstancedMesh;
  private readonly shinMesh: THREE.InstancedMesh;
  private readonly kneeMesh: THREE.InstancedMesh;
  private readonly materials: Array<THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial> = [];
  private readonly baseColors: THREE.Color[] = [];
  private readonly abdomen: THREE.Mesh;
  private readonly palps: THREE.Object3D[] = [];
  private readonly texture: THREE.CanvasTexture;
  private readonly geometries: THREE.BufferGeometry[] = [];
  /** Rest position (on the web) and heading (radians in the web plane, 0 = +x). */
  private readonly pos = new THREE.Vector3();
  private heading = Math.PI / 2;
  private path: THREE.Vector3[] = [];
  private pathSpeed = 6;
  private endHeading: number | null = null;
  private prev = new THREE.Vector3();
  private speedNow = 0;
  private _fade = 0;
  /** True while spinning: the legs cycle quickly instead of planting (the build plays fast). */
  fast = false;
  /** True on the web (the wind moves her with it); false on a leaf or the egg sac. */
  onWeb = true;
  /** Hind legs draw silk around this point (rest position) while it is set. */
  wrapping: THREE.Vector3 | null = null;
  /** The front legs pluck the threads. */
  plucking = false;
  private readonly root = new THREE.Object3D();
  private readonly tmp = new THREE.Vector3();
  private readonly tmp2 = new THREE.Vector3();
  private readonly off = { x: 0, y: 0, z: 0 };
  private readonly inv = new THREE.Matrix4();
  private readonly m4 = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly sc = new THREE.Vector3();
  private readonly world = new THREE.Vector3();
  private gaitPhase = 0;
  /** Hip, knee and foot of each leg in the body's frame, as last drawn. */
  private readonly joints: Array<[THREE.Vector3, THREE.Vector3, THREE.Vector3]> = [];

  constructor(private readonly opts: SpiderOptions) {
    this.male = opts.male;
    this.p = opts.male ? MALE : FEMALE;
    this.object.name = opts.male ? 'MaleSpider' : 'FemaleSpider';
    const p = this.p;
    this.texture = abdomenTexture(opts.male);

    // Fine hairs catch the light at the edges: a sheen on every part but the eyes.
    const mat = (params: THREE.MeshPhysicalMaterialParameters, hairy = true) => {
      const m = hairy
        ? new THREE.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0, alphaHash: true, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xd8c39a), ...params })
        : new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, alphaHash: true, ...params });
      this.materials.push(m);
      this.baseColors.push(m.color.clone());
      return m;
    };
    const bodyMat = mat({ map: this.texture, roughness: 0.48 });
    const cephMat = mat({ color: opts.male ? 0x7a5634 : 0x8a5e36, roughness: 0.42 });
    const legMat = mat({ vertexColors: true, roughness: 0.55 });
    const eyeMat = mat({ color: 0x050403, roughness: 0.12, metalness: 0.4 }, false);
    const fangMat = mat({ color: 0x2a1a10, roughness: 0.35 });

    const sphere = new THREE.SphereGeometry(1, 48, 32);
    const small = new THREE.SphereGeometry(1, 16, 12);
    this.geometries.push(sphere, small);

    this.abdomen = new THREE.Mesh(sphere, bodyMat);
    this.abdomen.position.set(0, p.abdomen.y, p.abdomen.z);
    this.abdomen.scale.set(...p.abdomen.s);
    // Poles along the body axis: the texture's top edge is the front of the abdomen.
    this.abdomen.rotation.set(0, 0, 0);
    const ceph = new THREE.Mesh(sphere, cephMat);
    ceph.position.set(0, p.ceph.y, p.ceph.z);
    ceph.scale.set(...p.ceph.s);
    const pedicel = new THREE.Mesh(small, cephMat);
    pedicel.position.set(0, (p.ceph.y - p.ceph.s[1] + p.abdomen.y + p.abdomen.s[1]) / 2, p.ceph.z * 0.6);
    pedicel.scale.setScalar(p.ceph.s[0] * 0.28);
    this.root.add(this.abdomen, ceph, pedicel);

    // Eight eyes at the front of the carapace: [x, y] as fractions of its half-width and half-length, radius.
    const eyes: Array<[number, number, number]> = [
      [-0.16, 0.84, 0.028],
      [0.16, 0.84, 0.028],
      [-0.2, 0.7, 0.025],
      [0.2, 0.7, 0.025],
      [-0.5, 0.74, 0.019],
      [0.5, 0.74, 0.019],
      [-0.52, 0.64, 0.017],
      [0.52, 0.64, 0.017],
    ];
    const k = opts.male ? 0.75 : 1;
    for (const [fx, fy, r] of eyes) {
      const e = new THREE.Mesh(small, eyeMat);
      const surface = p.ceph.s[2] * Math.sqrt(Math.max(0, 1 - fx * fx - fy * fy));
      e.position.set(fx * p.ceph.s[0], p.ceph.y + fy * p.ceph.s[1], p.ceph.z + surface + r * k * 0.2);
      e.scale.setScalar(r * k);
      this.root.add(e);
    }
    // Fangs (chelicerae).
    const fang = new THREE.ConeGeometry(0.045 * k, 0.16 * k, 6);
    fang.rotateX(-Math.PI / 2 - 0.5);
    this.geometries.push(fang);
    for (const sx of [-1, 1]) {
      const f = new THREE.Mesh(fang, fangMat);
      f.position.set(sx * 0.05 * k, p.ceph.y + p.ceph.s[1] * 0.95, p.ceph.z - 0.06);
      this.root.add(f);
    }
    // Palps: two short feelers; the male's end in swollen bulbs.
    const palpGeo = new THREE.CylinderGeometry(0.018 * k, 0.026 * k, 0.32 * k, 6);
    palpGeo.translate(0, 0.16 * k, 0);
    this.geometries.push(palpGeo);
    for (const sx of [-1, 1]) {
      const palp = new THREE.Group();
      palp.position.set(sx * 0.09 * k, p.ceph.y + p.ceph.s[1] * 0.85, p.ceph.z);
      palp.rotation.set(-0.5, 0, -sx * 0.45);
      const stick = new THREE.Mesh(palpGeo, legMat);
      palp.add(stick);
      if (p.palpBulb > 0) {
        const bulb = new THREE.Mesh(small, cephMat);
        bulb.position.set(0, 0.32 * k, 0);
        bulb.scale.setScalar(p.palpBulb);
        palp.add(bulb);
      }
      this.palps.push(palp);
      this.root.add(palp);
    }
    // Spinnerets at the tip of the abdomen.
    const spin = new THREE.Mesh(small, cephMat);
    spin.position.set(0, p.abdomen.y - p.abdomen.s[1] * 0.92, p.abdomen.z - p.abdomen.s[2] * 0.35);
    spin.scale.set(0.06 * k, 0.08 * k, 0.06 * k);
    this.root.add(spin);

    // Legs.
    const thigh = legSegmentGeometry(THIGH, 71);
    const shin = legSegmentGeometry(SHIN, 72);
    this.geometries.push(thigh, shin);
    this.legMesh = new THREE.InstancedMesh(thigh, legMat, 8);
    this.shinMesh = new THREE.InstancedMesh(shin, legMat, 8);
    this.kneeMesh = new THREE.InstancedMesh(small, legMat, 8);
    this.legMesh.frustumCulled = false;
    this.shinMesh.frustumCulled = false;
    this.kneeMesh.frustumCulled = false;
    for (let i = 0; i < 4; i++) {
      for (const side of [-1, 1] as const) {
        const ang = THREE.MathUtils.degToRad(HIP_ANGLE[i]);
        const dir = new THREE.Vector3(Math.sin(ang) * side, Math.cos(ang), 0);
        const hip = new THREE.Vector3(dir.x * p.ceph.s[0] * 0.8, p.ceph.y + dir.y * p.ceph.s[1] * 0.55, p.ceph.z - 0.02);
        const L = p.legs[i];
        const reach = L * REACH[i];
        const rest = hip.clone().addScaledVector(dir, reach);
        rest.z = -p.lift;
        this.legs.push({
          side,
          index: i,
          group: ((i + (side === 1 ? 1 : 0)) % 2) as 0 | 1,
          hip,
          rest,
          a: L * 0.46,
          b: L * 0.6,
          foot: new THREE.Vector3(),
          from: new THREE.Vector3(),
          to: new THREE.Vector3(),
          t: -1,
          phase: (i * 0.5 + (side === 1 ? 0.25 : 0)) * Math.PI * 2,
        });
        this.joints.push([hip, rest.clone(), rest.clone()]);
      }
    }
    this.root.add(this.legMesh, this.shinMesh, this.kneeMesh);
    this.object.add(this.root);
    for (const o of [this.abdomen, ceph, this.legMesh, this.shinMesh]) {
      o.userData.hotspot = opts.hotspot;
      this.pickables.push(o);
    }
    this.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = opts.shadows;
        o.receiveShadow = false;
      }
    });
    this.place(0, 70, 0, -Math.PI / 2);
  }

  /** 0 = present .. 1 = gone (darkens, then fades). */
  get fade(): number {
    return this._fade;
  }

  set fade(v: number) {
    this._fade = clamp01(v);
    const dim = 1 - 0.65 * smooth01(this._fade / 0.6);
    const alpha = 1 - smooth01((this._fade - 0.45) / 0.55);
    this.materials.forEach((m, i) => {
      m.opacity = alpha;
      m.color.copy(this.baseColors[i]).multiplyScalar(dim);
    });
  }

  get visible(): boolean {
    return this.object.visible;
  }

  set visible(v: boolean) {
    this.object.visible = v;
  }

  /** Rest position on the web (cm). */
  get restPosition(): THREE.Vector3 {
    return this.pos;
  }

  get facing(): number {
    return this.heading;
  }

  /** True while walking along a path. */
  get walking(): boolean {
    return this.path.length > 0;
  }

  /** Puts her at once at (x, y, z) facing `heading`, with her feet planted around her. */
  place(x: number, y: number, z: number, heading: number): void {
    this.pos.set(x, y, z);
    this.prev.copy(this.pos);
    this.heading = heading;
    this.path = [];
    this.endHeading = null;
    this.wrapping = null;
    this.plucking = false;
    this.updateRoot();
    for (const leg of this.legs) {
      this.restFoot(leg, leg.foot);
      leg.t = -1;
    }
  }

  /** Walks along the points (rest positions) at `speed` cm/s, then turns to `endHeading`. */
  walk(points: THREE.Vector3[], speed: number, endHeading: number | null = null): void {
    this.path = points.map((p) => p.clone());
    this.pathSpeed = speed;
    this.endHeading = endHeading;
  }

  /** Turns on the spot to `heading`. */
  turnTo(heading: number): void {
    this.path = [];
    this.endHeading = heading;
  }

  /** Sets her pose directly each frame (used while she spins, following the build). */
  steer(x: number, y: number, z: number, heading: number): void {
    this.path = [];
    this.endHeading = null;
    this.pos.set(x, y, z);
    this.heading = heading;
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.world);
  }

  /** A point on her back (world) for `seed` in 0..1: where one of the young may sit. */
  bodyPoint(seed: number, out: THREE.Vector3): THREE.Vector3 {
    const f = (k: number) => {
      const x = Math.sin(seed * 12.9898 * k + k * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const s = seed < 0.72 ? this.p.abdomen : this.p.ceph;
    const theta = (0.12 + f(1) * 0.76) * Math.PI;
    const phi = (f(2) - 0.5) * Math.PI * 0.95;
    out.set(s.s[0] * Math.sin(theta) * Math.sin(phi), s.y + s.s[1] * Math.cos(theta), s.z + s.s[2] * Math.sin(theta) * Math.cos(phi) + 0.02);
    return this.root.localToWorld(out);
  }

  /** From the world into the body's frame. */
  private toBody(p: THREE.Vector3): THREE.Vector3 {
    const c = Math.cos(this.heading - Math.PI / 2);
    const s = Math.sin(this.heading - Math.PI / 2);
    const { x, y } = p.sub(this.world);
    return p.set(x * c + y * s, y * c - x * s, p.z);
  }

  /** Whether a ball of radius `r` there touches the body or a leg. */
  touches(x: number, y: number, z: number, r: number): boolean {
    if (!this.object.visible || this.world.distanceTo(this.tmp.set(x, y, z)) > 3.4 + r) return false;
    const p = this.toBody(this.tmp);
    const { abdomen, ceph } = this.p;
    if (Math.hypot(p.x, p.y - abdomen.y, p.z - abdomen.z) < abdomen.s[1] + r || Math.hypot(p.x, p.y - ceph.y, p.z - ceph.z) < ceph.s[1] + 0.12 + r) return true;
    for (const [hip, knee, foot] of this.joints) if (Math.min(toSegment(p, hip, knee), toSegment(p, knee, foot)) < 0.07 + r) return true;
    return false;
  }

  /** Moves a point out of her body, to its surface. */
  pushOut(p: THREE.Vector3): void {
    const q = this.toBody(this.tmp.copy(p));
    let moved = false;
    for (let pass = 0; pass < 6; pass++) {
      let inside = false;
      for (const { y, z, s } of [this.p.abdomen, this.p.ceph]) {
        const n = this.tmp2.set(q.x / s[0], (q.y - y) / s[1], (q.z - z) / s[2]);
        const d = n.length();
        if (d >= 0.999) continue;
        inside = moved = true;
        // Out of one part and into the other at her waist: then up onto her back.
        if (d < 1e-3 || pass > 2) q.z = z + s[2] * Math.sqrt(Math.max(0, 1 - n.x * n.x - n.y * n.y)) + 0.005;
        else q.set((n.x / d) * s[0], y + (n.y / d) * s[1], z + (n.z / d) * s[2]);
      }
      if (!inside) break;
    }
    if (moved) p.copy(this.root.localToWorld(q));
  }

  private updateRoot(): void {
    const m = motionFrom(this.opts.shared);
    if (this.onWeb) webOffset(m, this.pos.x, this.pos.y, this.off);
    else this.off.x = this.off.y = this.off.z = 0;
    this.world.set(this.pos.x + this.off.x, this.pos.y + this.off.y, this.pos.z + this.off.z + this.p.lift);
    this.root.position.copy(this.world);
    this.root.rotation.set(0, 0, this.heading - Math.PI / 2);
    this.root.updateMatrixWorld(true);
  }

  /** The rest position of a leg's foot for the current pose. */
  private restFoot(leg: Leg, out: THREE.Vector3): THREE.Vector3 {
    const c = Math.cos(this.heading - Math.PI / 2);
    const s = Math.sin(this.heading - Math.PI / 2);
    const r = leg.rest;
    // Lead the step a little in the direction of travel.
    const lead = clamp(this.speedNow * 0.035, 0, 0.5);
    const fx = Math.cos(this.heading) * lead;
    const fy = Math.sin(this.heading) * lead;
    return out.set(this.pos.x + r.x * c - r.y * s + fx, this.pos.y + r.x * s + r.y * c + fy, this.pos.z);
  }

  update(ctx: FrameContext): void {
    if (!this.object.visible) return;
    const dt = ctx.dt;
    // Follow the path.
    if (this.path.length && dt > 0) {
      let step = this.pathSpeed * dt;
      while (step > 0 && this.path.length) {
        const target = this.path[0];
        const d = this.tmp.copy(target).sub(this.pos);
        const len = d.length();
        if (len > 1e-4 && (Math.abs(d.x) + Math.abs(d.y) > 1e-4)) {
          const want = Math.atan2(d.y, d.x);
          this.heading += wrapAngle(want - this.heading) * damp(12, dt);
        }
        if (len <= step) {
          this.pos.copy(target);
          this.path.shift();
          step -= len;
        } else {
          this.pos.addScaledVector(d, step / len);
          step = 0;
        }
      }
    } else if (this.endHeading !== null && dt > 0) {
      const dh = wrapAngle(this.endHeading - this.heading);
      this.heading += dh * damp(5, dt);
      if (Math.abs(dh) < 0.002) this.endHeading = null;
    }
    this.speedNow = dt > 0 ? this.prev.distanceTo(this.pos) / dt : 0;
    this.prev.copy(this.pos);
    this.updateRoot();
    this.updateLegs(ctx);
    // Breathing and twitching palps.
    const t = ctx.time;
    const breathe = ctx.reducedMotion ? 0 : Math.sin(t * 2.1) * 0.012;
    this.abdomen.scale.set(this.p.abdomen.s[0] * (1 + breathe), this.p.abdomen.s[1], this.p.abdomen.s[2] * (1 + breathe));
    this.palps.forEach((pl, i) => {
      pl.rotation.x = -0.5 + (ctx.reducedMotion ? 0 : Math.sin(t * (this.plucking ? 9 : 1.7) + i * 2) * (this.plucking ? 0.25 : 0.08));
    });
  }

  private updateLegs(ctx: FrameContext): void {
    const dt = ctx.dt;
    const m = motionFrom(this.opts.shared);
    this.inv.copy(this.root.matrixWorld).invert();
    const fast = this.fast || this.speedNow > 16;
    this.gaitPhase += dt * (fast ? 26 : 0);
    const stepping = [false, false];
    for (const leg of this.legs) if (leg.t >= 0) stepping[leg.group] = true;
    let i = 0;
    for (const leg of this.legs) {
      const want = this.restFoot(leg, this.tmp2);
      if (this.wrapping && (leg.index === 3 || leg.index === 0)) {
        // Hind legs draw silk around the parcel; front legs hold it.
        const w = this.wrapping;
        const ph = ctx.time * (leg.index === 3 ? 7 : 2) + (leg.side > 0 ? Math.PI : 0);
        const rr = leg.index === 3 ? 0.55 : 0.3;
        want.set(w.x + Math.cos(ph) * rr * 0.6 + leg.side * 0.25, w.y + Math.sin(ph) * rr * 0.4, w.z);
        leg.foot.copy(want);
        leg.t = -1;
      } else if (fast && dt > 0) {
        const ph = this.gaitPhase + leg.phase;
        const fwd = Math.cos(ph) * 0.35;
        want.x += Math.cos(this.heading) * fwd;
        want.y += Math.sin(this.heading) * fwd;
        leg.foot.copy(want);
        leg.t = -1;
      } else if (leg.t >= 0) {
        leg.t += dt / 0.12;
        leg.to.copy(want);
        if (leg.t >= 1) {
          leg.foot.copy(leg.to);
          leg.t = -1;
        } else {
          leg.foot.copy(leg.from).lerp(leg.to, smooth01(leg.t));
        }
      } else {
        const far = leg.foot.distanceTo(want);
        const limit = this.p.legs[leg.index] * 0.3;
        if (far > limit * 2.2) {
          leg.foot.copy(want);
        } else if (far > limit && !stepping[1 - leg.group]) {
          leg.from.copy(leg.foot);
          leg.to.copy(want);
          leg.t = 0;
          stepping[leg.group] = true;
        }
      }
      // At the post her feet stand on the wood, not in it.
      leg.foot.x = Math.max(POST_FACE_X + 0.03, leg.foot.x);
      // The foot in the world: on the moving web, lifted while stepping or plucking.
      let liftZ = 0;
      if (leg.t >= 0) liftZ = Math.sin(Math.PI * leg.t) * 0.35;
      if (fast && !this.wrapping) liftZ = Math.max(0, Math.sin(this.gaitPhase + leg.phase)) * 0.3;
      if (this.wrapping && leg.index === 3) liftZ = 0.25 + Math.sin(ctx.time * 7 + leg.side) * 0.15;
      if (this.plucking && leg.index === 0) liftZ = Math.max(0, Math.sin(ctx.time * 11 + (leg.side > 0 ? 0 : Math.PI))) * 0.4;
      if (this.onWeb) webOffset(m, leg.foot.x, leg.foot.y, this.off);
      else this.off.x = this.off.y = this.off.z = 0;
      const fw = this.tmp.set(leg.foot.x + this.off.x, leg.foot.y + this.off.y, leg.foot.z + this.off.z + liftZ);
      const local = fw.applyMatrix4(this.inv);
      this.solveLeg(leg, local, i);
      i++;
    }
    this.legMesh.instanceMatrix.needsUpdate = true;
    this.shinMesh.instanceMatrix.needsUpdate = true;
    this.kneeMesh.instanceMatrix.needsUpdate = true;
  }

  private readonly kneeV = new THREE.Vector3();
  private readonly dirV = new THREE.Vector3();
  private readonly upP = new THREE.Vector3();

  /** Two-bone IK in the body frame: hip → knee (above) → foot. */
  private solveLeg(leg: Leg, foot: THREE.Vector3, i: number): void {
    const H = leg.hip;
    const d = this.dirV.copy(foot).sub(H);
    let dist = d.length();
    const maxD = (leg.a + leg.b) * 0.985;
    const minD = Math.abs(leg.a - leg.b) * 1.05 + 0.02;
    if (dist > maxD) {
      d.multiplyScalar(maxD / dist);
      dist = maxD;
    } else if (dist < minD) {
      d.multiplyScalar(minD / Math.max(dist, 1e-4));
      dist = minD;
    }
    d.normalize();
    const cosA = clamp((leg.a * leg.a + dist * dist - leg.b * leg.b) / (2 * leg.a * dist), -1, 1);
    const sinA = Math.sqrt(1 - cosA * cosA);
    const up = this.upP.copy(UP).addScaledVector(d, -UP.dot(d));
    if (up.lengthSq() < 1e-6) up.set(leg.side, 0, 0);
    up.normalize();
    const knee = this.kneeV.copy(H).addScaledVector(d, leg.a * cosA).addScaledVector(up, leg.a * sinA);
    const footEnd = this.tmp.copy(H).addScaledVector(d, dist);
    this.joints[i][1].copy(knee);
    this.joints[i][2].copy(footEnd);
    const r = this.p.legRadius * (leg.index === 2 ? 0.85 : 1);
    this.setSegment(this.legMesh, i, H, knee, r);
    this.setSegment(this.shinMesh, i, knee, footEnd, r * 0.8);
    this.q.identity();
    this.sc.setScalar(r * 0.92);
    this.m4.compose(knee, this.q, this.sc);
    this.kneeMesh.setMatrixAt(i, this.m4);
  }

  private readonly segDir = new THREE.Vector3();

  private setSegment(mesh: THREE.InstancedMesh, idx: number, a: THREE.Vector3, b: THREE.Vector3, r: number): void {
    const dir = this.segDir.copy(b).sub(a);
    const len = dir.length();
    if (len > 1e-6) this.q.setFromUnitVectors(Y, dir.multiplyScalar(1 / len));
    this.sc.set(r, len, r);
    this.m4.compose(a, this.q, this.sc);
    mesh.setMatrixAt(idx, this.m4);
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.texture.dispose();
    this.legMesh.dispose();
    this.shinMesh.dispose();
    this.kneeMesh.dispose();
    this.object.removeFromParent();
  }
}
