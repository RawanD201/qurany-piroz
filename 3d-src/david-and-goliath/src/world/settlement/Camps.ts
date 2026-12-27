import * as THREE from 'three';
import type { FrameContext } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { campfires, tents } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

/** A ridge tent of unit size (1 wide, 1 long, 1 high), open at neither end. */
function tentGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const tri = (a: number[], b: number[], c: number[], ua: number[], ub: number[], uc: number[]) => {
    pos.push(...a, ...b, ...c);
    uv.push(...ua, ...ub, ...uc);
  };
  const hw = 0.5;
  const hd = 0.5;
  // Sloping sides (cloth reaches a little beyond the poles and down to the ground).
  const L = [-hw, 0, -hd];
  const L2 = [-hw, 0, hd];
  const R = [hw, 0, -hd];
  const R2 = [hw, 0, hd];
  const T1 = [0, 1, -hd];
  const T2 = [0, 1, hd];
  tri(L, L2, T2, [0, 0], [4, 0], [4, 2]);
  tri(L, T2, T1, [0, 0], [4, 2], [0, 2]);
  tri(R2, R, T1, [0, 0], [4, 0], [4, 2]);
  tri(R2, T1, T2, [0, 0], [4, 2], [0, 2]);
  // End walls.
  tri(L2, R2, T2, [0, 0], [2, 0], [1, 2]);
  tri(R, L, T1, [0, 0], [2, 0], [1, 2]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/**
 * The two camps: tents and campfires. Their shapes, colours and arrangement
 * are reconstruction; the Quran does not describe either camp.
 */
export class Camps {
  readonly object = new THREE.Group();
  /** Tents of Talut's camp [0] and of Jalut's camp [1]. */
  private readonly tentMeshes: THREE.InstancedMesh[] = [];
  private readonly fireMesh: THREE.InstancedMesh;
  private readonly stoneMesh: THREE.InstancedMesh;
  private readonly flameMat: THREE.ShaderMaterial;
  private readonly flameUniforms: { uLevel: THREE.IUniform<number> };
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];
  /** 0..1 how visible the campfires are (lit at dawn, dusk and night). */
  fireLevel = 0;
  readonly fires: Array<{ x: number; y: number; z: number; camp: 0 | 1 }>;

  constructor(opts: { shared: SharedUniforms; grid: HeightGrid; cloth: THREE.Texture }) {
    this.object.name = 'Camps';
    const g = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    const list = tents();
    const geo = tentGeometry();
    const mat = new THREE.MeshStandardMaterial({ map: opts.cloth, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
    mat.name = 'Tents';
    this.geos.push(geo);
    this.mats.push(mat);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const pal = [
      [0xd8ccb0, 0xcfc2a2, 0xc4b694, 0xe0d6be],
      [0x6a4a3a, 0x5c4034, 0x74503c, 0x4e3a30],
    ];
    for (const camp of [0, 1] as const) {
      const own = list.filter((t) => t.camp === camp);
      const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, own.length));
      mesh.name = camp === 0 ? 'TalutCampTents' : 'JalutCampTents';
      const cs = pal[camp];
      own.forEach((t, i) => {
        q.setFromAxisAngle(up, t.rot);
        const y = Math.min(g(t.x - t.w / 2, t.z - t.d / 2), g(t.x + t.w / 2, t.z + t.d / 2), g(t.x, t.z)) - 0.15;
        m.compose(new THREE.Vector3(t.x, y, t.z), q, new THREE.Vector3(t.w, t.h, t.d));
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, new THREE.Color(cs[i % cs.length]));
      });
      mesh.count = own.length;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      this.tentMeshes.push(mesh);
    }

    // Campfires: a ring of stones and a flame sprite.
    this.fires = campfires().map((f) => ({ ...f, y: g(f.x, f.z) }));
    const stoneGeo = new THREE.TorusGeometry(0.75, 0.18, 5, 10);
    stoneGeo.rotateX(Math.PI / 2);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5a5248, roughness: 1 });
    this.geos.push(stoneGeo);
    this.mats.push(stoneMat);
    this.stoneMesh = new THREE.InstancedMesh(stoneGeo, stoneMat, this.fires.length);
    this.fires.forEach((f, i) => {
      m.makeTranslation(f.x, f.y + 0.08, f.z);
      this.stoneMesh.setMatrixAt(i, m);
    });
    this.stoneMesh.computeBoundingSphere();

    const flameGeo = new THREE.PlaneGeometry(1.4, 1.9).translate(0, 0.75, 0);
    this.geos.push(flameGeo);
    this.flameUniforms = { uLevel: { value: 0 } };
    this.flameMat = new THREE.ShaderMaterial({
      name: 'Campfire',
      uniforms: { uTime: opts.shared.uTime, ...this.flameUniforms },
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        varying float vSeed;
        void main() {
          vUv = uv;
          vec4 c = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vSeed = fract(c.x * 0.37 + c.z * 0.71);
          vec4 mv = modelViewMatrix * c;
          float fl = 0.85 + 0.25 * sin(uTime * 11.0 + vSeed * 40.0) + 0.1 * sin(uTime * 19.0 + vSeed * 9.0);
          mv.xy += position.xy * vec2(1.0, fl);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uLevel;
        varying vec2 vUv;
        varying float vSeed;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          p.x *= 1.5 + p.y * 0.6;
          float wob = sin(p.y * 6.0 - uTime * 8.0 + vSeed * 20.0) * 0.12 * (p.y + 1.0);
          float d = length(vec2(p.x + wob, (p.y + 0.4) * 0.75));
          float core = 1.0 - smoothstep(0.0, 0.55, d);
          float halo = (1.0 - smoothstep(0.2, 1.0, d)) * 0.35;
          vec3 col = mix(vec3(1.0, 0.35, 0.08), vec3(1.0, 0.85, 0.5), core);
          float a = clamp(core + halo, 0.0, 1.0) * uLevel;
          if (a < 0.01) discard;
          gl_FragColor = vec4(col * a * 2.0, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.fireMesh = new THREE.InstancedMesh(flameGeo, this.flameMat, this.fires.length);
    this.fires.forEach((f, i) => {
      m.makeTranslation(f.x, f.y, f.z);
      this.fireMesh.setMatrixAt(i, m);
    });
    this.fireMesh.frustumCulled = false;
    this.fireMesh.renderOrder = 31;
    this.object.add(...this.tentMeshes, this.stoneMesh, this.fireMesh);
  }

  /** Show or hide a camp's tents (a camp appears once its army exists in the account). */
  setVisible(camp: 0 | 1, visible: boolean): void {
    const mesh = this.tentMeshes[camp];
    if (mesh) mesh.visible = visible;
  }

  /** `daylight` 0..1 from the time of day: fires show when it is dim. */
  update(ctx: FrameContext, daylight: number): void {
    const target = Math.max(0, Math.min(1, (0.75 - daylight) * 2.2));
    this.fireLevel += (target - this.fireLevel) * Math.min(1, ctx.realDt * 1.5);
    this.flameUniforms.uLevel.value = this.fireLevel;
    this.fireMesh.visible = this.fireLevel > 0.02;
  }

  dispose(): void {
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.flameMat.dispose();
    for (const t of this.tentMeshes) t.dispose();
    this.fireMesh.dispose();
    this.stoneMesh.dispose();
    this.object.removeFromParent();
  }
}
