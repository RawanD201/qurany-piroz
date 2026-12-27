import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp01, damp } from '../../core/math';
import type { FrameContext, HotspotId, ProcessionState } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { PROCESSION_ROUTE, ROUTE_GATE_U, ROUTE_SQUARE_U, pointOnPolyline } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { figureGeometry, figureMaterial } from './figures';

type Role = 'banner' | 'attendant' | 'porter' | 'bearer' | 'parasol' | 'tray';

interface Member {
  role: Role;
  /** Metres behind the head of the procession, and to the side (+ = left of the direction of travel). */
  back: number;
  lat: number;
  color: number;
}

/** Rich robes (reconstruction): the Quran says only that he went forth "in his pomp" (28:79). */
const RICH = { crimson: 0x8e1b26, saffron: 0xc98a22, indigo: 0x262c66, white: 0xe9e0cc, purple: 0x55275a, teal: 0x1d6658 };

const MEMBERS: Member[] = [
  { role: 'banner', back: 0, lat: 1.7, color: RICH.white },
  { role: 'banner', back: 0, lat: -1.7, color: RICH.white },
  { role: 'attendant', back: 2.6, lat: 0.85, color: RICH.indigo },
  { role: 'attendant', back: 2.6, lat: -0.85, color: RICH.indigo },
  { role: 'attendant', back: 2.6, lat: 2.4, color: RICH.teal },
  { role: 'attendant', back: 2.6, lat: -2.4, color: RICH.teal },
  // Two chests carried on poles, each by a pair of porters.
  { role: 'porter', back: 5.2, lat: 1.5, color: RICH.saffron },
  { role: 'porter', back: 7.4, lat: 1.5, color: RICH.saffron },
  { role: 'porter', back: 5.2, lat: -1.5, color: RICH.saffron },
  { role: 'porter', back: 7.4, lat: -1.5, color: RICH.saffron },
  // The litter and its bearers, flanked by parasol bearers.
  { role: 'bearer', back: 10.2, lat: 0.78, color: RICH.white },
  { role: 'bearer', back: 10.2, lat: -0.78, color: RICH.white },
  { role: 'bearer', back: 15.0, lat: 0.78, color: RICH.white },
  { role: 'bearer', back: 15.0, lat: -0.78, color: RICH.white },
  { role: 'parasol', back: 12.6, lat: 2.25, color: RICH.crimson },
  { role: 'parasol', back: 12.6, lat: -2.25, color: RICH.crimson },
  { role: 'attendant', back: 17.6, lat: 1.1, color: RICH.purple },
  { role: 'attendant', back: 17.6, lat: -1.1, color: RICH.purple },
  { role: 'attendant', back: 19.6, lat: 1.1, color: RICH.crimson },
  { role: 'attendant', back: 19.6, lat: -1.1, color: RICH.crimson },
  { role: 'attendant', back: 21.6, lat: 1.1, color: RICH.indigo },
  { role: 'attendant', back: 21.6, lat: -1.1, color: RICH.indigo },
  // Bearers of trays with gold and silver vessels.
  { role: 'tray', back: 24.4, lat: 1.0, color: RICH.saffron },
  { role: 'tray', back: 24.4, lat: -1.0, color: RICH.saffron },
  { role: 'tray', back: 26.4, lat: 1.0, color: RICH.teal },
  { role: 'tray', back: 26.4, lat: -1.0, color: RICH.teal },
  { role: 'banner', back: 29.2, lat: 1.5, color: RICH.white },
  { role: 'banner', back: 29.2, lat: -1.5, color: RICH.white },
];

/** Centre of the litter, metres behind the head. */
const LITTER_BACK = 12.6;
/** The two chests: centre between each pair of porters. */
const CHESTS = [
  { back: 6.3, lat: 1.5 },
  { back: 6.3, lat: -1.5 },
];
const SPEED = 1.15;

/** Vertex colours on a geometry (for merging parts of one prop). */
function tinted(geo: THREE.BufferGeometry, hex: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  if (g.attributes.uv) g.deleteAttribute('uv');
  const c = new THREE.Color(hex);
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** Marks how much each vertex may stir (0 at y1 where it is held .. `amount` at y0). */
function flutter(g: THREE.BufferGeometry, y0: number, y1: number, amount = 1): THREE.BufferGeometry {
  const p = g.attributes.position;
  const f = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) f[i] = clamp01((y1 - p.getY(i)) / (y1 - y0)) * amount;
  g.setAttribute('aFlutter', new THREE.BufferAttribute(f, 1));
  return g;
}

function still(g: THREE.BufferGeometry): THREE.BufferGeometry {
  g.setAttribute('aFlutter', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
  return g;
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  g.computeBoundingSphere();
  return g;
}

/** Each prop is two merged geometries: painted (cloth, wood) and gilded. */
interface PropKind {
  base: THREE.InstancedMesh;
  gold: THREE.InstancedMesh;
}

/**
 * Qarun's procession "in his pomp" (28:79): standard bearers, attendants in
 * rich robes, porters carrying chests, a closed, canopied litter carried by
 * bearers between parasols, and bearers of trays with vessels. All of it is
 * artistic reconstruction — the Quran does not describe the procession, and
 * no figures or numbers from later reports are used. Qarun himself is not
 * shown: the closed litter stands for him.
 */
export class Procession {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly figures: THREE.InstancedMesh;
  private readonly walkAttr: THREE.InstancedBufferAttribute;
  private readonly kinds: Record<'banner' | 'parasol' | 'tray' | 'chest' | 'litter', PropKind>;
  private readonly baseMat: THREE.MeshStandardMaterial;
  private readonly goldMat: THREE.MeshStandardMaterial;
  private state: ProcessionState = 'hidden';
  private head = 0;
  private walking = 0;
  private phase = 0;
  private readonly litterPos = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);

  constructor(private readonly opts: { shared: SharedUniforms; grid: HeightGrid; envMap: THREE.Texture | null }) {
    this.object.name = 'Procession';
    const n = MEMBERS.length;
    const geo = figureGeometry();
    this.walkAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.walkAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aWalk', this.walkAttr);
    this.figures = new THREE.InstancedMesh(geo, figureMaterial(opts.shared, 'ProcessionFigures'), n);
    this.figures.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.figures.castShadow = true;
    this.figures.frustumCulled = false;
    this.figures.userData.hotspot = 'procession';
    MEMBERS.forEach((mb, i) => this.figures.setColorAt(i, new THREE.Color(mb.color)));

    this.baseMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, side: THREE.DoubleSide });
    this.baseMat.name = 'ProcessionCloth';
    // Banners and curtains stir slightly as they are carried.
    this.baseMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = opts.shared.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aFlutter;\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.4;
          transformed.x += sin(uTime * 2.6 + position.y * 1.3 + ph) * 0.09 * aFlutter;
          transformed.z += sin(uTime * 2.1 + position.y * 0.9 + ph) * 0.05 * aFlutter;`,
        );
    };
    this.goldMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.9, envMap: opts.envMap, envMapIntensity: 1.1 });
    this.goldMat.name = 'ProcessionGold';
    this.goldMat.emissive.set(0x221405);

    const G = 0xf2c25c;
    const kind = (name: string, base: THREE.BufferGeometry[], gold: THREE.BufferGeometry[], count: number, hotspot: HotspotId): PropKind => {
      const bg = merge(base);
      if (!bg.attributes.aFlutter) bg.setAttribute('aFlutter', new THREE.BufferAttribute(new Float32Array(bg.attributes.position.count), 1));
      const gg = merge(gold);
      const mk = (g: THREE.BufferGeometry, mat: THREE.Material, suffix: string) => {
        const im = new THREE.InstancedMesh(g, mat, count);
        im.name = `${name}${suffix}`;
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        im.castShadow = true;
        im.receiveShadow = true;
        im.frustumCulled = false;
        im.userData.hotspot = hotspot;
        for (let i = 0; i < count; i++) im.setMatrixAt(i, this.zero);
        this.object.add(im);
        this.pickables.push(im);
        return im;
      };
      return { base: mk(bg, this.baseMat, ''), gold: mk(gg, this.goldMat, ':gold') };
    };
    // A standard: a tall pole with a hanging cloth (crimson, gold border) and a gilded finial. Held at the right hand.
    const bannerCloth = flutter(tinted(new THREE.PlaneGeometry(1.1, 1.9, 1, 6).translate(0.6, 3.6, 0), RICH.crimson), 2.65, 4.55);
    this.kinds = {
      banner: kind(
        'Banners',
        [still(tinted(new THREE.CylinderGeometry(0.035, 0.04, 5, 6).translate(0, 2.5, 0), 0x4a2a16)), bannerCloth],
        [tinted(new THREE.ConeGeometry(0.11, 0.38, 8).translate(0, 5.19, 0), G), tinted(new THREE.BoxGeometry(1.2, 0.08, 0.05).translate(0.6, 4.58, 0), G)],
        MEMBERS.filter((m) => m.role === 'banner').length,
        'procession',
      ),
      parasol: kind(
        'Parasols',
        [still(tinted(new THREE.CylinderGeometry(0.03, 0.035, 3, 6).translate(0, 1.5, 0), 0x4a2a16)), flutter(tinted(new THREE.ConeGeometry(1.15, 0.5, 16, 1, true).translate(0, 3.05, 0), RICH.crimson), 2.8, 3.3)],
        [tinted(new THREE.TorusGeometry(1.12, 0.035, 4, 24).rotateX(Math.PI / 2).translate(0, 2.82, 0), G), tinted(new THREE.SphereGeometry(0.1, 8, 6).translate(0, 3.35, 0), G)],
        2,
        'procession',
      ),
      tray: kind(
        'Trays',
        [still(tinted(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 6).translate(0, 1.7, 0), 0x3a2a1a))],
        [
          tinted(new THREE.CylinderGeometry(0.42, 0.36, 0.05, 18).translate(0, 1.76, 0), G),
          tinted(new THREE.LatheGeometry([0, 0.1, 0.14, 0.12, 0.05, 0.08, 0].map((r, i) => new THREE.Vector2(r, [0, 0, 0.12, 0.26, 0.36, 0.45, 0.45][i])), 10).translate(-0.14, 1.78, 0), G),
          tinted(new THREE.LatheGeometry([0, 0.12, 0.2, 0.23, 0].map((r, i) => new THREE.Vector2(r, [0, 0, 0.08, 0.13, 0.13][i])), 12).translate(0.15, 1.78, 0.08), 0xdcdde0),
          tinted(new THREE.SphereGeometry(0.12, 8, 5).scale(1, 0.6, 1).translate(0.1, 1.84, -0.16), G),
        ],
        4,
        'procession',
      ),
      chest: kind(
        'Chests',
        [
          still(tinted(new THREE.BoxGeometry(1.0, 0.62, 0.7).translate(0, 1.5, 0), 0x6a3a1e)),
          still(tinted(new THREE.BoxGeometry(1.02, 0.16, 0.72).translate(0, 1.89, 0), 0x7a4526)),
          still(tinted(new THREE.BoxGeometry(0.07, 0.07, 3.4).translate(0.42, 1.36, 0), 0x4a2a16)),
          still(tinted(new THREE.BoxGeometry(0.07, 0.07, 3.4).translate(-0.42, 1.36, 0), 0x4a2a16)),
        ],
        [
          tinted(new THREE.BoxGeometry(0.06, 0.66, 0.74).translate(0.3, 1.5, 0), G),
          tinted(new THREE.BoxGeometry(0.06, 0.66, 0.74).translate(-0.3, 1.5, 0), G),
          tinted(new THREE.BoxGeometry(1.06, 0.05, 0.74).translate(0, 1.82, 0), G),
        ],
        2,
        'procession',
      ),
      litter: kind('Litter', this.litterBase(), this.litterGold(G), 1, 'litter'),
    };

    this.object.add(this.figures);
    this.pickables.push(this.figures);
    this.setState('hidden');
  }

  /** A closed, curtained cabin on a carrying frame (the Quran does not describe it). */
  private litterBase(): THREE.BufferGeometry[] {
    const parts: THREE.BufferGeometry[] = [];
    // Carrying poles (along the direction of travel, local z), platform and cabin floor.
    for (const x of [-0.78, 0.78]) parts.push(still(tinted(new THREE.BoxGeometry(0.1, 0.1, 5.6).translate(x, 1.36, 0), 0x4a2a16)));
    parts.push(still(tinted(new THREE.BoxGeometry(1.75, 0.22, 2.7).translate(0, 1.5, 0), 0x7a4526)));
    // Corner posts.
    for (const [x, z] of [
      [-0.78, -1.25],
      [0.78, -1.25],
      [-0.78, 1.25],
      [0.78, 1.25],
    ]) parts.push(still(tinted(new THREE.BoxGeometry(0.1, 1.8, 0.1).translate(x, 2.5, z), 0x6a3a1e)));
    // Closed curtains on all four sides (deep red and purple).
    parts.push(flutter(tinted(new THREE.BoxGeometry(1.5, 1.6, 0.04, 1, 4, 1).translate(0, 2.42, -1.22), RICH.crimson), 1.62, 3.22, 0.35));
    parts.push(flutter(tinted(new THREE.BoxGeometry(1.5, 1.6, 0.04, 1, 4, 1).translate(0, 2.42, 1.22), RICH.crimson), 1.62, 3.22, 0.35));
    parts.push(flutter(tinted(new THREE.BoxGeometry(0.04, 1.6, 2.4, 1, 4, 1).translate(-0.76, 2.42, 0), RICH.purple), 1.62, 3.22, 0.35));
    parts.push(flutter(tinted(new THREE.BoxGeometry(0.04, 1.6, 2.4, 1, 4, 1).translate(0.76, 2.42, 0), RICH.purple), 1.62, 3.22, 0.35));
    // Canopy roof.
    parts.push(still(tinted(new THREE.BoxGeometry(1.9, 0.14, 2.9).translate(0, 3.42, 0), RICH.indigo)));
    parts.push(still(tinted(new THREE.CylinderGeometry(0.02, 1.25, 0.75, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 1.5).translate(0, 3.86, 0), RICH.crimson)));
    return parts;
  }

  private litterGold(G: number): THREE.BufferGeometry[] {
    return [
      tinted(new THREE.BoxGeometry(1.98, 0.06, 2.98).translate(0, 3.5, 0), G),
      tinted(new THREE.BoxGeometry(1.8, 0.06, 2.75).translate(0, 1.62, 0), G),
      tinted(new THREE.SphereGeometry(0.14, 10, 8).translate(0, 4.3, 0), G),
      tinted(new THREE.ConeGeometry(0.08, 0.3, 8).translate(0, 4.5, 0), G),
      ...[-2.75, 2.75].flatMap((z) => [-0.78, 0.78].map((x) => tinted(new THREE.SphereGeometry(0.07, 6, 4).translate(x, 1.36, z), G))),
    ];
  }

  get current(): ProcessionState {
    return this.state;
  }

  setState(s: ProcessionState): void {
    this.state = s;
    this.object.visible = s !== 'hidden';
    if (s === 'gate') this.head = ROUTE_GATE_U + 2;
    else if (s === 'square') this.head = ROUTE_SQUARE_U - 6;
    this.walking = s === 'hidden' ? 0 : 1;
    this.place();
  }

  /** Where the litter is (for camera framing and sound). */
  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.litterPos);
  }

  /** 0..1 how audible the procession is from `listener`. */
  audibleFrom(listener: THREE.Vector3): number {
    if (this.state === 'hidden') return 0;
    const d = listener.distanceTo(this.litterPos);
    return clamp01(1 - d / 160) * this.walking;
  }

  private at(back: number, lat: number, out: { x: number; z: number; y: number; yaw: number }): void {
    const p = pointOnPolyline(PROCESSION_ROUTE, this.head - back);
    out.x = p.x - p.tz * lat;
    out.z = p.z + p.tx * lat;
    out.y = sampleGrid(this.opts.grid, out.x, out.z);
    out.yaw = Math.atan2(-p.tx, -p.tz);
  }

  private readonly pos = { x: 0, y: 0, z: 0, yaw: 0 };

  private place(): void {
    const pos = this.pos;
    const bob = Math.abs(Math.sin(this.phase)) * 0.035 * this.walking;
    MEMBERS.forEach((mb, i) => {
      this.at(mb.back, mb.lat, pos);
      this.q.setFromAxisAngle(this.up, pos.yaw);
      this.m.compose(this.v.set(pos.x, pos.y - 0.03, pos.z), this.q, this.s.set(1, 1, 1));
      this.figures.setMatrixAt(i, this.m);
      this.walkAttr.setXY(i, this.phase + i * 1.7, this.walking);
    });
    // Props held by their bearers: standards and parasols at the right hand, trays on the head.
    const props: Array<{ kind: keyof Procession['kinds']; role: Role; dx: number; dy: number }> = [
      { kind: 'banner', role: 'banner', dx: -0.34, dy: 0 },
      { kind: 'parasol', role: 'parasol', dx: -0.3, dy: 0.2 },
      { kind: 'tray', role: 'tray', dx: 0, dy: 0.05 },
    ];
    for (const pr of props) {
      let k = 0;
      MEMBERS.forEach((mb) => {
        if (mb.role !== pr.role) return;
        this.at(mb.back, mb.lat - pr.dx, pos);
        this.q.setFromAxisAngle(this.up, pos.yaw);
        this.m.compose(this.v.set(pos.x, pos.y + pr.dy + bob, pos.z), this.q, this.s.set(1, 1, 1));
        this.kinds[pr.kind].base.setMatrixAt(k, this.m);
        this.kinds[pr.kind].gold.setMatrixAt(k, this.m);
        k++;
      });
    }
    CHESTS.forEach((c, k) => {
      this.at(c.back, c.lat, pos);
      this.q.setFromAxisAngle(this.up, pos.yaw);
      this.m.compose(this.v.set(pos.x, pos.y + bob - 0.05, pos.z), this.q, this.s.set(1, 1, 1));
      this.kinds.chest.base.setMatrixAt(k, this.m);
      this.kinds.chest.gold.setMatrixAt(k, this.m);
    });
    this.at(LITTER_BACK, 0, pos);
    this.q.setFromAxisAngle(this.up, pos.yaw);
    this.m.compose(this.v.set(pos.x, pos.y + bob * 1.4 - 0.05, pos.z), this.q, this.s.set(1, 1, 1));
    this.kinds.litter.base.setMatrixAt(0, this.m);
    this.kinds.litter.gold.setMatrixAt(0, this.m);
    this.litterPos.set(pos.x, pos.y + 2.4, pos.z);
    for (const k of Object.values(this.kinds)) {
      k.base.instanceMatrix.needsUpdate = true;
      k.gold.instanceMatrix.needsUpdate = true;
    }
    this.figures.instanceMatrix.needsUpdate = true;
    this.walkAttr.needsUpdate = true;
  }

  update(ctx: FrameContext, daylight: number): void {
    if (this.state === 'hidden') return;
    const dt = ctx.dt;
    const end = PROCESSION_ROUTE.length - 2;
    const moving = this.head < end ? 1 : 0;
    this.walking += (moving - this.walking) * damp(3, dt);
    this.head = Math.min(end, this.head + SPEED * dt * this.walking);
    this.phase += dt * 5.6 * this.walking;
    this.goldMat.envMapIntensity = 0.3 + 0.9 * daylight;
    this.place();
  }

  dispose(): void {
    this.figures.geometry.dispose();
    (this.figures.material as THREE.Material).dispose();
    this.figures.dispose();
    for (const k of Object.values(this.kinds)) {
      k.base.geometry.dispose();
      k.gold.geometry.dispose();
      k.base.dispose();
      k.gold.dispose();
    }
    this.baseMat.dispose();
    this.goldMat.dispose();
    this.object.removeFromParent();
  }
}
