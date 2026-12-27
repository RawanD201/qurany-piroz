import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { FrameContext, WorldSystem } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';

/** Half-size of the box of falling drops around the camera (cm). */
const BOX = 140;

/**
 * Rain: short streaks falling through a box that follows the camera, slanted by
 * the wind. Drawn only while it rains.
 */
export class Rain implements WorldSystem {
  readonly object: THREE.LineSegments;
  private readonly mat: THREE.ShaderMaterial;
  private readonly geo: THREE.BufferGeometry;
  private readonly uCentre = { value: new THREE.Vector3() };

  constructor(private readonly shared: SharedUniforms, count: number) {
    const n = Math.max(200, Math.round(count));
    const rng = createRng(77);
    const seeds = new Float32Array(n * 2 * 4);
    const ends = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const s = [rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1, 0.7 + rng() * 0.6];
      for (let e = 0; e < 2; e++) {
        seeds.set(s, (i * 2 + e) * 4);
        ends[i * 2 + e] = e;
      }
    }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
    this.geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
    this.geo.setAttribute('aEnd', new THREE.BufferAttribute(ends, 1));
    this.mat = new THREE.ShaderMaterial({
      name: 'Rain',
      uniforms: {
        uTime: shared.uTime,
        uRain: shared.uRain,
        uWind: shared.uWind,
        uSkyColor: shared.uSkyColor,
        uCentre: this.uCentre,
      },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        attribute float aEnd;
        uniform float uTime;
        uniform float uWind;
        uniform vec3 uCentre;
        varying float vA;
        void main() {
          float speed = 620.0 * aSeed.w;
          // Drops are fixed in the world and wrap around the box that follows the camera.
          vec3 p = aSeed.xyz * ${BOX.toFixed(1)} * 7.0;
          p.y -= uTime * speed;
          vec3 wp = uCentre + mod(p - uCentre + ${BOX.toFixed(1)}, ${(BOX * 2).toFixed(1)}) - ${BOX.toFixed(1)};
          // Streak: a few centimetres long, slanted by the wind.
          vec3 dir = normalize(vec3(-0.35 * uWind, -1.0, 0.12 * uWind));
          wp += dir * aEnd * 3.2 * aSeed.w;
          vA = 1.0 - aEnd * 0.8;
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uRain;
        uniform vec3 uSkyColor;
        varying float vA;
        void main() {
          gl_FragColor = vec4(uSkyColor * 1.4 + 0.15, uRain * 0.32 * vA);
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
    });
    this.object = new THREE.LineSegments(this.geo, this.mat);
    this.object.frustumCulled = false;
    this.object.renderOrder = 30;
    this.object.name = 'Rain';
    this.object.visible = false;
  }

  update(ctx: FrameContext): void {
    const on = this.shared.uRain.value > 0.01;
    this.object.visible = on;
    if (!on) return;
    this.uCentre.value.copy(ctx.camera.position);
  }

  dispose(): void {
    this.geo.dispose();
    this.mat.dispose();
    this.object.removeFromParent();
  }
}
