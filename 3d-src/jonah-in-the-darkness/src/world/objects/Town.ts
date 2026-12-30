import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import { JETTY, TOWN, coastX, inland, terrainHeight } from '../layout';
import { createWallTexture } from './textures';
import { addRelief } from '../../gfx/relief';
import { type Body, box as block, rod } from '../solids';

/**
 * The town of Yunus's people, seen only from a distance. The Quran does not
 * name it or describe it; 37:147 says he was sent to "a hundred thousand
 * (folk) or more". Later tradition (and the Bible) identifies it as Nineveh.
 * Its plan, size, houses, harbour and jetty are artistic reconstruction.
 */
export class Town implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  /** The houses and the jetty, which nobody can pass through. */
  readonly solids: Body[] = [];
  private readonly uLights = { value: 1 };
  private readonly lampMat: THREE.ShaderMaterial;
  private readonly textures: THREE.Texture[] = [];

  constructor(opts: { quality: QualityProfile; scale: THREE.IUniform<number> }) {
    this.object.name = 'Town';
    const rng = createRng(5150);
    const wallTex = createWallTexture(opts.quality.level === 'low' ? 64 : 128);
    this.textures.push(wallTex);

    // Houses: flat-roofed blocks on the slope above the harbour.
    const box = new THREE.BoxGeometry(1, 1, 1);
    box.translate(0, 0.5, 0);
    const count = opts.quality.townCount;
    const lit = new Float32Array(count);
    const houses = new THREE.InstancedMesh(box, addRelief(new THREE.MeshStandardMaterial({ map: wallTex, color: 0xb8a88e, roughness: 0.95 }), { kind: 'wall', level: opts.quality.level }), count);
    houses.name = 'Houses';
    const dummy = new THREE.Object3D();
    let n = 0;
    for (let tries = 0; tries < count * 8 && n < count; tries++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * TOWN.radius;
      const x = TOWN.x + Math.cos(a) * r * 1.1;
      const z = TOWN.z + Math.sin(a) * r * 1.4;
      if (inland(x, z) < 40) continue;
      if (Math.abs(z - JETTY.z) < 9 && x < coastX(z) + 70) continue; // the road up from the jetty
      const w = 5 + rng() * 7;
      const d = 5 + rng() * 7;
      const h = 3 + rng() * 3.5 + (rng() < 0.1 ? 3 : 0);
      const y = Math.min(terrainHeight(x - w / 2, z - d / 2), terrainHeight(x + w / 2, z + d / 2), terrainHeight(x, z)) - 0.6;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, Math.round(rng() * 4) * (Math.PI / 2) + (rng() - 0.5) * 0.25, 0);
      dummy.scale.set(w, h + 0.6, d);
      dummy.updateMatrix();
      houses.setMatrixAt(n, dummy.matrix);
      this.solids.push(block(x, y + (h + 0.6) / 2, z, w / 2, (h + 0.6) / 2, d / 2, dummy.rotation.y, true));
      lit[n] = rng() < 0.55 ? 0.6 + rng() * 0.4 : 0;
      n++;
    }
    houses.count = n;
    houses.instanceMatrix.needsUpdate = true;
    houses.computeBoundingSphere();
    box.setAttribute('aLit', new THREE.InstancedBufferAttribute(lit, 1));
    const mat = houses.material as THREE.MeshStandardMaterial;
    mat.name = 'HouseWalls';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uLights = this.uLights;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aLit;\nvarying float vLit;\nvarying vec3 vBox;\nvarying vec3 vBoxN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = aLit;\nvBox = position;\nvBoxN = normal;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uLights;\nvarying float vLit;\nvarying vec3 vBox;\nvarying vec3 vBoxN;')
        .replace(
          '#include <emissivemap_fragment>',
          /* glsl */ `#include <emissivemap_fragment>
          {
            // A few small lit windows on the walls at dusk and night.
            float side = 1.0 - abs(vBoxN.y);
            vec2 q = abs(vBoxN.x) > 0.5 ? vBox.zy : vBox.xy;
            vec2 cell = fract(vec2(q.x * 2.0 + 0.5, q.y * 1.6));
            float win = step(0.42, cell.x) * step(cell.x, 0.62) * step(0.35, cell.y) * step(cell.y, 0.62) * step(0.2, vBox.y) * step(vBox.y, 0.85);
            totalEmissiveRadiance += vec3(1.0, 0.62, 0.3) * win * side * vLit * uLights * 2.2;
          }`,
        );
    };

    // The jetty: a plank deck on posts.
    const len = JETTY.x0 - JETTY.x1;
    const wood = new THREE.MeshStandardMaterial({ color: 0x4b3a2a, roughness: 0.9 });
    wood.name = 'Jetty';
    const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.25, JETTY.width), wood);
    deck.position.set((JETTY.x0 + JETTY.x1) / 2, JETTY.deck - 0.12, JETTY.z);
    deck.name = 'JettyDeck';
    this.solids.push(block(deck.position.x, deck.position.y, deck.position.z, len / 2, 0.125, JETTY.width / 2, 0, true));
    const postGeo = new THREE.CylinderGeometry(0.16, 0.18, 1, 6);
    postGeo.translate(0, 0.5, 0);
    const posts = new THREE.InstancedMesh(postGeo, wood, Math.ceil(len / 4) * 2 + 2);
    let pc = 0;
    for (let x = JETTY.x1 + 0.5; x <= JETTY.x0; x += 4) {
      for (const side of [-1, 1]) {
        const z = JETTY.z + side * (JETTY.width / 2 - 0.15);
        const gy = Math.min(terrainHeight(x, z), 0) - 0.3;
        dummy.position.set(x, gy, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, JETTY.deck + 0.5 - gy, 1);
        dummy.updateMatrix();
        posts.setMatrixAt(pc++, dummy.matrix);
        this.solids.push(rod([x, gy, z], [x, JETTY.deck + 0.36, z], 0.18));
      }
    }
    posts.count = pc;
    posts.instanceMatrix.needsUpdate = true;
    posts.computeBoundingSphere();

    // Lamps: warm points along the jetty and in the town (dusk and night only).
    const lampPos: number[] = [];
    for (let x = JETTY.x1 + 2; x < JETTY.x0; x += 16) lampPos.push(x, JETTY.deck + 1.8, JETTY.z - JETTY.width / 2);
    for (let i = 0; i < Math.min(60, n); i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * TOWN.radius;
      const x = TOWN.x + Math.cos(a) * r;
      const z = TOWN.z + Math.sin(a) * r * 1.3;
      if (inland(x, z) < 40) continue;
      lampPos.push(x, terrainHeight(x, z) + 2.5 + rng() * 3, z);
    }
    const lampGeo = new THREE.BufferGeometry();
    lampGeo.setAttribute('position', new THREE.Float32BufferAttribute(lampPos, 3));
    this.lampMat = new THREE.ShaderMaterial({
      name: 'TownLamps',
      uniforms: { uLights: this.uLights, uScale: opts.scale },
      vertexShader: /* glsl */ `
        uniform float uScale;
        varying float vDist;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vDist = -mv.z;
          gl_PointSize = clamp(uScale * 1.2 / -mv.z, 2.0, 22.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uLights;
        varying float vDist;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = (exp(-d * d * 40.0) + exp(-d * d * 9.0) * 0.25) * uLights;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vec3(1.0, 0.7, 0.38) * a * 1.4, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });
    const lamps = new THREE.Points(lampGeo, this.lampMat);
    lamps.name = 'Lamps';
    lamps.frustumCulled = false;

    const proxy = new THREE.Mesh(new THREE.BoxGeometry(TOWN.radius * 2.2, 40, TOWN.radius * 2.8), new THREE.MeshBasicMaterial({ visible: false }));
    proxy.position.set(TOWN.x + 20, terrainHeight(TOWN.x, TOWN.z) + 10, TOWN.z);
    proxy.userData.hotspot = 'town';
    this.object.add(houses, deck, posts, lamps, proxy);
    this.pickables.push(proxy);
  }

  setLights(level: number): void {
    this.uLights.value = level;
  }

  update(_ctx: FrameContext): void {
    /* static */
  }

  dispose(): void {
    for (const t of this.textures) t.dispose();
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = (m as { material?: THREE.Material | THREE.Material[] }).material;
      if (mat) for (const x of Array.isArray(mat) ? mat : [mat]) x.dispose();
    });
    this.object.removeFromParent();
  }
}
