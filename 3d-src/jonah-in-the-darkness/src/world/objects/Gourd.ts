import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { FrameContext, WorldSystem } from '../../core/types';
import { REST, terrainHeight } from '../layout';
import { type Body, bough } from '../solids';

/**
 * "And We caused a tree of gourd to grow above him" (37:146). The Quran says
 * yaqtin; commentators generally understand a gourd — a trailing plant with
 * broad leaves. Its shape, size and the way it grows here are artistic: a few
 * vines arch over the resting light and unfold their leaves.
 */

const VINES = 7;

interface Vine {
  curve: THREE.CatmullRomCurve3;
  delay: number;
}

export class Gourd implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly growU = { uGrow: { value: 0 } };
  private readonly meshes: THREE.Mesh[] = [];
  readonly centre = new THREE.Vector3();
  /** The arch of its vines and leaves; its runners along the sand are stepped over. */
  readonly solids: Body[] = [];

  constructor() {
    this.object.name = 'GourdPlant';
    const rng = createRng(3707);
    const base = new THREE.Vector3(REST.x, 0, REST.z);
    const ground = (x: number, z: number) => terrainHeight(x, z);
    this.centre.set(REST.x, ground(REST.x, REST.z) + 0.8, REST.z);

    // Vines: from a root a little inland, up and over the resting place, down towards the sea.
    const vines: Vine[] = [];
    for (let i = 0; i < VINES; i++) {
      const zo = -1.2 + (2.4 * i) / (VINES - 1) + (rng() - 0.5) * 0.2;
      const h = 1.05 + rng() * 0.35 - Math.abs(zo) * 0.25;
      const pts = [
        [1.25, 0.02, 0.15 * zo],
        [0.9, h * 0.7, zo * 0.6],
        [0.2, h, zo * 0.95],
        [-0.7, h * 0.82, zo * 1.15],
        [-1.45, h * 0.35, zo * 1.25],
        [-1.9, 0.05, zo * 1.3],
      ].map(([x, y, z]) => {
        const wx = base.x + x;
        const wz = base.z + z;
        return new THREE.Vector3(wx, ground(wx, wz) + y, wz);
      });
      vines.push({ curve: new THREE.CatmullRomCurve3(pts), delay: i * 0.035 });
      this.solids.push(...bough(vines[i].curve, 8, 0.42));
    }
    // Runners along the sand.
    for (let i = 0; i < 4; i++) {
      const a = rng() * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k < 5; k++) {
        const r = 1.1 + k * 0.6;
        const wx = base.x + 1.2 + Math.cos(a + k * 0.25) * r * 0.8;
        const wz = base.z + Math.sin(a + k * 0.25) * r;
        pts.push(new THREE.Vector3(wx, ground(wx, wz) + 0.04, wz));
      }
      vines.push({ curve: new THREE.CatmullRomCurve3(pts), delay: 0.2 + i * 0.05 });
    }

    // Stems: tubes revealed progressively along their length.
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4f6a2e, roughness: 0.8 });
    stemMat.name = 'GourdStems';
    stemMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.growU);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aT;\nvarying float vT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = aT;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uGrow;\nvarying float vT;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vT > uGrow) discard;');
    };
    for (const v of vines) {
      const g = new THREE.TubeGeometry(v.curve, 40, 0.024, 5, false);
      const p = g.attributes.position;
      const t = new Float32Array(p.count);
      // TubeGeometry lays out rings of (radial + 1) vertices along the path.
      const ring = 6;
      for (let i = 0; i < p.count; i++) t[i] = v.delay + Math.floor(i / ring) / 40 * (1 - v.delay) * 0.95;
      g.setAttribute('aT', new THREE.BufferAttribute(t, 1));
      const m = new THREE.Mesh(g, stemMat);
      this.object.add(m);
      this.meshes.push(m);
    }

    // Leaves: broad, rounded and lobed; they unfold in turn as the vines grow.
    const leafGeo = new THREE.PlaneGeometry(1, 1, 4, 4);
    leafGeo.translate(0, 0.5, 0);
    const lp = leafGeo.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const x = lp.getX(i);
      const y = lp.getY(i);
      lp.setZ(i, -0.18 * (x * x * 2 + (y - 0.5) * (y - 0.5)));
    }
    leafGeo.computeVertexNormals();
    const leaves: Array<{ m: THREE.Matrix4; t: number }> = [];
    const dummy = new THREE.Object3D();
    const tangent = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    for (const v of vines) {
      const n = 12;
      for (let k = 1; k < n; k++) {
        const u = k / n;
        const p = v.curve.getPoint(u);
        v.curve.getTangent(u, tangent);
        const side = new THREE.Vector3().crossVectors(tangent, up).normalize().multiplyScalar(k % 2 ? 1 : -1);
        dummy.position.copy(p).addScaledVector(side, 0.04);
        // Leaves lie along the canopy, facing outwards and up (broad side to the light and the sky).
        const outward = p.clone().sub(this.centre).setY(0).normalize().multiplyScalar(0.6).add(up).normalize();
        dummy.lookAt(dummy.position.clone().add(outward));
        dummy.rotateZ(rng() * Math.PI * 2);
        dummy.rotateX((rng() - 0.5) * 0.5);
        dummy.scale.setScalar(0.38 + rng() * 0.26);
        dummy.updateMatrix();
        leaves.push({ m: dummy.matrix.clone(), t: v.delay + u * (1 - v.delay) * 0.95 });
      }
    }
    const leafT = new Float32Array(leaves.length);
    leaves.forEach((l, i) => (leafT[i] = l.t));
    leafGeo.setAttribute('aT', new THREE.InstancedBufferAttribute(leafT, 1));
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x6f9c40, roughness: 0.7, side: THREE.DoubleSide, alphaTest: 0.5, transparent: false });
    leafMat.name = 'GourdLeaves';
    leafMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.growU);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aT;\nuniform float uGrow;\nvarying vec2 vLeafUv;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvLeafUv = uv;\nfloat g = smoothstep(aT, aT + 0.16, uGrow);\ntransformed *= g;',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vLeafUv;')
        .replace(
          '#include <alphatest_fragment>',
          /* glsl */ `{
            vec2 q = vLeafUv * 2.0 - vec2(1.0, 0.9);
            float ang = atan(q.x, q.y);
            float r = length(q);
            // Rounded, gently lobed outline with a notch at the stem.
            float edge = 0.92 * (1.0 - 0.12 * pow(abs(cos(ang * 2.5)), 3.0)) * smoothstep(0.0, 0.35, abs(abs(ang) - 3.14159) * 0.5 + 0.05);
            if (r > edge) discard;
            float vein = 1.0 - smoothstep(0.0, 0.04, abs(fract(ang * 1.6 + 0.5) - 0.5) * r);
            diffuseColor.rgb *= 0.85 + 0.25 * (1.0 - r) - vein * 0.12;
          }`,
        );
    };
    const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, leaves.length);
    leaves.forEach((l, i) => leafMesh.setMatrixAt(i, l.m));
    leafMesh.instanceMatrix.needsUpdate = true;
    leafMesh.computeBoundingSphere();
    leafMesh.frustumCulled = false;
    leafMesh.name = 'GourdLeafMesh';
    this.object.add(leafMesh);
    this.meshes.push(leafMesh);

    // A few pale flowers among the leaves.
    const flowerGeo = new THREE.CircleGeometry(0.07, 5);
    const flowerT: number[] = [];
    const flowerMats: THREE.Matrix4[] = [];
    for (let i = 0; i < 10; i++) {
      const v = vines[Math.floor(rng() * VINES)];
      const u = 0.35 + rng() * 0.55;
      const p = v.curve.getPoint(u);
      dummy.position.copy(p).add(new THREE.Vector3(0, 0.08, 0));
      dummy.rotation.set(-Math.PI / 2 + (rng() - 0.5) * 0.6, rng() * 6, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      flowerMats.push(dummy.matrix.clone());
      flowerT.push(Math.min(0.98, v.delay + u * (1 - v.delay) * 0.95 + 0.12));
    }
    flowerGeo.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(flowerT), 1));
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf2e6a6, roughness: 0.6, side: THREE.DoubleSide });
    flowerMat.name = 'GourdFlowers';
    flowerMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.growU);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aT;\nuniform float uGrow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed *= smoothstep(aT, aT + 0.1, uGrow);');
    };
    const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerMats.length);
    flowerMats.forEach((m, i) => flowers.setMatrixAt(i, m));
    flowers.instanceMatrix.needsUpdate = true;
    flowers.frustumCulled = false;
    this.object.add(flowers);
    this.meshes.push(flowers);

    const proxy = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
    proxy.position.copy(this.centre);
    proxy.scale.set(2.0, 1.2, 1.9);
    proxy.userData.hotspot = 'gourd';
    this.object.add(proxy);
    this.pickables.push(proxy);
  }

  setGrowth(g: number): void {
    this.growU.uGrow.value = g;
    this.object.visible = g > 0.001;
  }

  update(_ctx: FrameContext): void {
    /* driven by setGrowth */
  }

  dispose(): void {
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    });
    this.object.removeFromParent();
  }
}
