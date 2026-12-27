import * as THREE from 'three';
import { FORD_Z, RIVER_HALF, RIVER_LEVEL, fordness, riverX, terrainHeight } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

const COLUMNS = 10;
const STEP = 5;
const LENGTH = 2600;

/**
 * The river (an artistic reconstruction — Quran 2:249 says only "a river").
 * One flat strip along the river's centre line at the water level; the shader
 * makes the surface flow southwards, reflect the sky, show the bed through
 * shallow water, and ripple white over the stones of the ford.
 */
export class River {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;

  constructor(shared: SharedUniforms) {
    const rows = Math.round((LENGTH * 2) / STEP) + 1;
    const pos = new Float32Array(rows * COLUMNS * 3);
    const depth = new Float32Array(rows * COLUMNS);
    const across = new Float32Array(rows * COLUMNS);
    const ford = new Float32Array(rows * COLUMNS);
    const half = RIVER_HALF + 2.5;
    for (let r = 0; r < rows; r++) {
      const z = -LENGTH + r * STEP;
      const cx = riverX(z);
      for (let c = 0; c < COLUMNS; c++) {
        const t = c / (COLUMNS - 1);
        const x = cx - half + t * half * 2;
        const k = r * COLUMNS + c;
        pos[k * 3] = x;
        pos[k * 3 + 1] = RIVER_LEVEL;
        pos[k * 3 + 2] = z;
        depth[k] = Math.max(-0.5, RIVER_LEVEL - terrainHeight(x, z));
        across[k] = t * 2 - 1;
        ford[k] = fordness(z);
      }
    }
    const idx: number[] = [];
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < COLUMNS - 1; c++) {
        const a = r * COLUMNS + c;
        const b = a + 1;
        const d = a + COLUMNS;
        const e = d + 1;
        idx.push(a, d, b, b, d, e);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aDepth', new THREE.BufferAttribute(depth, 1));
    geo.setAttribute('aAcross', new THREE.BufferAttribute(across, 1));
    geo.setAttribute('aFord', new THREE.BufferAttribute(ford, 1));
    geo.setIndex(idx);
    geo.computeBoundingSphere();

    this.material = new THREE.ShaderMaterial({
      name: 'River',
      uniforms: {
        uTime: shared.uTime,
        uSunDir: shared.uSunDir,
        uSunColor: shared.uSunColor,
        uSkyColor: shared.uSkyColor,
        uHorizon: shared.uHorizonColor,
        uZenith: shared.uZenithColor,
        uFogColor: shared.uFogColor,
        uFogDensity: shared.uFogDensity,
        uNight: shared.uNight,
        uFordZ: { value: FORD_Z },
      },
      vertexShader: /* glsl */ `
        attribute float aDepth;
        attribute float aAcross;
        attribute float aFord;
        varying vec3 vWorld;
        varying float vDepth;
        varying float vAcross;
        varying float vFord;
        void main() {
          vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
          vDepth = aDepth;
          vAcross = aAcross;
          vFord = aFord;
          gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform vec3 uHorizon;
        uniform vec3 uZenith;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform float uNight;
        varying vec3 vWorld;
        varying float vDepth;
        varying float vAcross;
        varying float vFord;

        float h21(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        // Height of the rippled surface; the current runs towards +z, faster mid-stream.
        float surf(vec2 p) {
          float speed = 0.45 + 0.5 * (1.0 - vAcross * vAcross);
          vec2 q = p + vec2(0.0, -uTime * speed);
          float h = vnoise(q * 0.42) * 0.55;
          h += vnoise(q * 1.1 + vec2(7.1, 3.3)) * 0.3;
          h += vnoise((p + vec2(uTime * 0.12, -uTime * speed * 1.4)) * 2.3) * 0.15;
          return h;
        }
        void main() {
          vec3 toCam = cameraPosition - vWorld;
          float dist = length(toCam);
          vec3 V = toCam / dist;
          float e = 0.15;
          float h0 = surf(vWorld.xz);
          float hx = surf(vWorld.xz + vec2(e, 0.0));
          float hz = surf(vWorld.xz + vec2(0.0, e));
          // Ripples fade with distance so far water does not sparkle.
          float rough = mix(0.12, 0.38, vFord) * (1.0 - smoothstep(60.0, 600.0, dist) * 0.7);
          vec3 N = normalize(vec3(-(hx - h0) / e * rough, 1.0, -(hz - h0) / e * rough));
          // Sky reflection (approximate, a little muted) and Fresnel.
          vec3 R = reflect(-V, N);
          float up = clamp(R.y, 0.0, 1.0);
          vec3 sky = mix(uHorizon, uZenith, pow(up, 0.6)) * 0.78;
          float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
          // Water body: olive-green and earthy, darker where deep; the bed shows through the shallows.
          float d = clamp(vDepth, 0.0, 2.5);
          vec3 shallow = vec3(0.20, 0.19, 0.13);
          vec3 deep = vec3(0.045, 0.075, 0.06);
          vec3 body = mix(shallow, deep, smoothstep(0.1, 1.6, d));
          body *= uSkyColor * 0.6 + uSunColor * 0.6 * max(0.0, uSunDir.y);
          vec3 col = mix(body, sky, clamp(fres, 0.0, 1.0) * 0.5);
          // Sun glints.
          vec3 H = normalize(V + normalize(uSunDir));
          float spec = pow(max(dot(N, H), 0.0), 220.0) * 1.4 * step(0.0, uSunDir.y);
          col += uSunColor * spec * (1.0 - uNight);
          // A little white water over the stones of the ford.
          float foamN = vnoise(vec2(vWorld.x * 1.3, vWorld.z * 0.9 - uTime * 1.3)) * vnoise(vWorld.xz * 0.6 + uTime * 0.15);
          float foam = smoothstep(0.5, 0.8, foamN) * vFord * 0.5;
          col = mix(col, vec3(0.75, 0.76, 0.72) * (uSkyColor * 0.6 + uSunColor * 0.5), foam);
          float alpha = mix(0.5, 0.94, smoothstep(0.05, 1.2, d));
          alpha = max(alpha, fres * 0.8);
          // Soft edge where the water meets the bank.
          alpha *= smoothstep(-0.02, 0.12, vDepth);
          // Fog (matches THREE.FogExp2).
          float fogF = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
          col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.name = 'River';
    this.mesh.renderOrder = 5;
    this.mesh.frustumCulled = false;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}
