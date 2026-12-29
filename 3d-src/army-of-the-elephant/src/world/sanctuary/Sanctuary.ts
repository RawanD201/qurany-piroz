import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { KAABA, LOCATIONS, houses, terrainHeight, type House } from '../layout';
import { MeshBuilder } from '../MeshBuilder';
import type { SharedUniforms } from '../sharedUniforms';
import { addRelief } from '../../gfx/relief';

const C = (hex: number) => new THREE.Color(hex);
const STONE_GREY = C(0x8c8278);
const STONE_DARK = C(0x5e554e);
const CLOTH = C(0x1a1714);
const WOOD = C(0x4a3626);
const OPENING = C(0x1a120c);
const ROOF = C(0x9c7c5c);

/** The same surface seen from its other side: faces and light turned inward (the inside of a ring). */
function inward(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const index = g.getIndex()!;
  for (let i = 0; i < index.count; i += 3) {
    const b = index.getX(i + 1);
    index.setX(i + 1, index.getX(i + 2));
    index.setX(i + 2, b);
  }
  const n = g.getAttribute('normal');
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return g;
}

/**
 * The Sacred House, the well of Zamzam and the dwellings of the valley.
 *
 * ARTISTIC RECONSTRUCTION. The Quran calls the Ka'bah "the Sacred House"
 * (5:97) but does not describe its appearance at the time; later reports say
 * it was lower than today before its rebuilding by Quraysh. It is shown with
 * restraint: a plain cube of stone under a plain dark covering, with no
 * inscriptions, no ornament and no door shown. Nothing in the experience can
 * damage or alter it.
 */
export class Sanctuary {
  readonly object = new THREE.Group();
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; wallMap: THREE.Texture; wallNormal: THREE.Texture }) {
    this.object.name = 'Sanctuary';
    const stoneMat = new THREE.MeshStandardMaterial({
      map: opts.wallMap,
      normalMap: opts.wallNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      vertexColors: true,
      roughness: 0.95,
      metalness: 0,
    });
    stoneMat.name = 'Walls';
    addRelief(stoneMat, { kind: 'wall', level: opts.quality.level });
    this.materials.push(stoneMat);

    this.buildKaaba(stoneMat);
    this.buildZamzam(stoneMat);
    this.buildHouses(stoneMat, opts.quality);
  }

  private add(geo: THREE.BufferGeometry, mat: THREE.Material, name: string, shadows = true): THREE.Mesh {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    this.geometries.push(geo);
    this.object.add(mesh);
    return mesh;
  }

  private buildKaaba(stoneMat: THREE.Material): void {
    const y0 = terrainHeight(KAABA.x, KAABA.z) - 0.25;
    const { w, d, h } = KAABA;
    const base = 0.5;
    // Stone: a low base course and the top edge of the walls.
    const sb = new MeshBuilder();
    sb.frame(KAABA.x, y0, KAABA.z, KAABA.rot);
    sb.box(0, base / 2, 0, w + 0.7, base, d + 0.7, STONE_DARK, { grime: 0.15 });
    sb.box(0, h - 0.09, 0, w + 0.02, 0.18, d + 0.02, STONE_GREY);
    this.add(sb.build(), stoneMat, 'SacredHouse:stone');

    // The covering: plain dark cloth with soft vertical folds (no inscriptions, no ornament).
    const cb = new MeshBuilder();
    cb.frame(KAABA.x, y0, KAABA.z, KAABA.rot);
    cb.box(0, base + (h - 0.18 - base) / 2, 0, w + 0.06, h - 0.18 - base, d + 0.06, CLOTH, { top: false });
    cb.box(0, h - 0.17, 0, w, 0.02, d, CLOTH);
    const clothMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
    clothMat.name = 'SacredHouse:cloth';
    clothMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWorldP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWorldP = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWorldP;')
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          {
            // Gentle folds hanging from the top edge: perturb the normal sideways.
            float along = vWorldP.x * 0.69 + vWorldP.z * 0.72;
            float fold = sin(along * 5.3 + sin(along * 1.7) * 1.6) * 0.5 + sin(along * 11.0 + 1.3) * 0.18;
            float hang = smoothstep(${(y0 + h).toFixed(2)}, ${(y0 + base).toFixed(2)}, vWorldP.y);
            vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
            vec3 side = normalize(cross(normal, upV) + 1e-4);
            normal = normalize(normal + side * fold * 0.16 * (0.4 + 0.6 * hang));
          }`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            float along = vWorldP.x * 0.69 + vWorldP.z * 0.72;
            float weave = sin(vWorldP.y * 140.0) * sin(along * 140.0);
            diffuseColor.rgb *= 0.92 + 0.08 * weave + 0.06 * sin(along * 5.3);
          }`,
        );
    };
    this.materials.push(clothMat);
    this.add(cb.build(), clothMat, 'SacredHouse:cloth');
  }

  private buildZamzam(stoneMat: THREE.Material): void {
    const { x, z } = LOCATIONS.zamzam;
    const y = terrainHeight(x, z);
    const b = new MeshBuilder();
    b.frame(x, y, z, 0.3);
    const ring = new THREE.CylinderGeometry(1.35, 1.45, 0.85, 36, 1, true);
    ring.translate(0, 0.42, 0);
    b.geometry(ring, new THREE.Matrix4(), STONE_GREY);
    const inner = inward(new THREE.CylinderGeometry(1.0, 1.0, 0.85, 36, 1, true));
    inner.translate(0, 0.42, 0);
    b.geometry(inner, new THREE.Matrix4(), STONE_DARK);
    const rim = new THREE.RingGeometry(1.0, 1.36, 36, 1);
    rim.rotateX(-Math.PI / 2);
    rim.translate(0, 0.86, 0);
    b.geometry(rim, new THREE.Matrix4(), STONE_GREY);
    const water = new THREE.CircleGeometry(1.0, 36);
    water.rotateX(-Math.PI / 2);
    water.translate(0, 0.25, 0);
    b.geometry(water, new THREE.Matrix4(), OPENING);
    // A simple wooden frame for drawing water.
    for (const sx of [-1.25, 1.25]) b.box(sx, 1.2, 0, 0.14, 2.4, 0.14, WOOD);
    b.box(0, 2.35, 0, 2.7, 0.14, 0.16, WOOD);
    for (const g of [ring, inner, rim, water]) g.dispose();
    this.add(b.build(), stoneMat, 'Zamzam');
  }

  private buildHouses(stoneMat: THREE.Material, q: QualityProfile): void {
    const b = new MeshBuilder();
    const rng = createRng(606);
    const wallTone = (h: House) => new THREE.Color().setRGB(0.88 + h.tone * 0.1, 0.86 + h.tone * 0.08, 0.84 + h.tone * 0.06);
    for (const h of houses()) {
      b.frame(h.x, h.baseY - 0.3, h.z, h.rot);
      const tone = wallTone(h);
      const H = h.h + 0.3;
      b.box(0, H / 2, 0, h.w, H, h.d, tone, { grime: 0.3, top: false });
      // Flat earthen roof with a low parapet.
      b.box(0, H + 0.06, 0, h.w - 0.1, 0.12, h.d - 0.1, ROOF);
      const p = 0.45;
      b.box(0, H + p / 2, h.d / 2 - 0.12, h.w, p, 0.24, tone);
      b.box(0, H + p / 2, -h.d / 2 + 0.12, h.w, p, 0.24, tone);
      b.box(h.w / 2 - 0.12, H + p / 2, 0, 0.24, p, h.d - 0.48, tone);
      b.box(-h.w / 2 + 0.12, H + p / 2, 0, 0.24, p, h.d - 0.48, tone);
      // Ends of roof beams.
      if (q.level !== 'low') {
        for (let bx = -h.w / 2 + 0.7; bx < h.w / 2 - 0.4; bx += 0.9) b.box(bx, H - 0.25, h.d / 2 + 0.12, 0.13, 0.13, 0.26, WOOD);
      }
      // Door (front, +z) and small windows.
      const doorX = (rng() - 0.5) * (h.w - 2.4);
      b.box(doorX, 1.05 + 0.3, h.d / 2 + 0.01, 1.0, 2.1, 0.06, WOOD);
      b.box(doorX, 2.25 + 0.3, h.d / 2 + 0.02, 1.3, 0.14, 0.1, WOOD);
      if (h.w > 7) b.box(-doorX * 0.6 + (doorX > 0 ? -1.4 : 1.4), 2.3, h.d / 2 + 0.01, 0.5, 0.45, 0.04, OPENING);
      b.box(h.w / 2 + 0.01, 2.4, (rng() - 0.5) * (h.d - 2), 0.04, 0.4, 0.5, OPENING);
      // A small upper room on the roof.
      if (h.upper > 0) {
        const uw = Math.min(h.upper, h.w - 1);
        const ud = Math.min(h.upper * 0.9, h.d - 1);
        const ux = (h.w - uw) / 2 - 0.3;
        b.box(ux, H + 1.2, -(h.d - ud) / 2 + 0.3, uw, 2.4, ud, tone, { top: false });
        b.box(ux, H + 2.45, -(h.d - ud) / 2 + 0.3, uw + 0.1, 0.12, ud + 0.1, ROOF);
        b.box(ux, H + 1.0, -(h.d - ud) / 2 + 0.3 + ud / 2 + 0.01, 0.8, 1.6, 0.05, WOOD);
      }
      // A walled yard in front, with a gateway.
      if (h.yard > 0) {
        const yh = 1.7;
        const zc = h.d / 2 + h.yard / 2;
        const gate = 1.6;
        const sideW = (h.w - gate) / 2;
        b.box(-h.w / 2 + 0.15, yh / 2, zc, 0.3, yh, h.yard, tone, { grime: 0.3 });
        b.box(h.w / 2 - 0.15, yh / 2, zc, 0.3, yh, h.yard, tone, { grime: 0.3 });
        b.box(-h.w / 2 + sideW / 2, yh / 2, h.d / 2 + h.yard - 0.15, sideW, yh, 0.3, tone, { grime: 0.3 });
        b.box(h.w / 2 - sideW / 2, yh / 2, h.d / 2 + h.yard - 0.15, sideW, yh, 0.3, tone, { grime: 0.3 });
      }
    }
    this.add(b.build(), stoneMat, 'Dwellings');
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}
