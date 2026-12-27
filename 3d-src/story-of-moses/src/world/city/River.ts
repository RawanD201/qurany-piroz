import * as THREE from 'three';
import { RIVER_HALF_WIDTH, RIVER_Y, riverZ } from '../layout';
import { GLSL_COMMON, GLSL_FOG, GLSL_OUTPUT, GLSL_SHARED_UNIFORMS, GLSL_SKY } from '../shaders/chunks';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_WAVES } from '../water/waves';
import { FLOOR_Y, POOL } from './plan';

const VERT = /* glsl */ `
attribute vec2 aBank; // metres from the nearer bank, 1 where the water flows
varying vec3 vWorld;
varying vec2 vBank;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vBank = aBank;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SKY}
${GLSL_FOG}
${GLSL_WAVES}
uniform float uRed;
varying vec3 vWorld;
varying vec2 vBank;
void main() {
  vec3 toCam = uCameraPos - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 1e-3);
  vec2 p = vWorld.xz;
  float foot = max(length(fwidth(p)), 1e-4);
  float flow = vBank.y;
  // The current carries the ripples along; eddies turn beside the banks.
  vec2 q = p - vec2(0.9, 0.0) * uTime * flow;
  vec4 broad = texture2D(uNoiseTex, q * vec2(0.0045, 0.011));
  float rough = mix(0.05, 0.13 + uWind.z * 0.12 + uStorm * 0.14, flow) * (0.55 + 0.9 * broad.r);
  vec2 g = rippleSlope(q, foot, dist, rough);
  vec2 long1 = texture2D(uWaterTex, q * vec2(0.012, 0.031)).rg - 0.5;
  g += long1 * 0.09 * flow * (1.0 - smoothstep(6.0, 30.0, foot));
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 L = normalize(uLightDir);
  float F = 0.02 + 0.98 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
  F *= mix(1.0, 0.72, smoothstep(80.0, 900.0, dist));
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.02;
  vec3 refl = skyColor(R, uQuality > 0.4 ? 1.0 : 0.0);
  // The far bank with its trees lies dark in the water at low angles.
  float bankK = (1.0 - smoothstep(0.03, 0.16, R.y)) * flow;
  refl = mix(refl, vec3(0.1, 0.11, 0.06) * (uAmbientSky + uLightColor * 0.12), bankK * 0.6);
  // Brown-green with the silt it carries, clearer in the shallows.
  float deep = smoothstep(0.0, 26.0, vBank.x);
  vec3 body = mix(vec3(0.16, 0.14, 0.08), vec3(0.062, 0.078, 0.05), deep) * (0.8 + 0.4 * broad.g);
  body = mix(body, vec3(0.03, 0.085, 0.07), 1.0 - flow);
  // One of the signs was blood (7:133). Only the colour of the water hints at it, in drifting stains.
  float stain = smoothstep(0.0, 0.7, uRed * 1.5 - 0.6 + texture2D(uNoiseTex, q * 0.006 + 0.31).r * 0.9) * step(0.001, uRed);
  body = mix(body, vec3(0.2, 0.018, 0.012), stain * uRed * 0.9);
  refl *= mix(vec3(1.0), vec3(0.95, 0.42, 0.34), stain * uRed * 0.8);
  vec3 light = uAmbientSky * 0.6 + uLightColor * max(L.y, 0.0) * 0.3;
  vec3 col = mix(body * light, refl, F);
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  col += uLightColor * min(pow(ndh, 420.0) * 2.4 + pow(ndh, 40.0) * 0.05, 4.0) * smoothstep(-0.02, 0.05, L.y) * (1.0 - uStorm * 0.85);
  // Lines of froth near the banks.
  float lace = foamLace(q * vec2(0.7, 1.6), dist);
  float froth = foamCover((1.0 - smoothstep(0.0, 2.4, vBank.x)) * 0.5 * flow, lace) * 0.5;
  col = mix(col, vec3(0.5, 0.47, 0.38) * light, froth);
  float edge = smoothstep(0.0, 1.6, vBank.x);
  gl_FragColor = vec4(applyFog(col, vWorld), mix(0.45, 1.0, edge));
  ${GLSL_OUTPUT}
}
`;

/** The river below the city and the pool in the palace garden. */
export class River {
  readonly object = new THREE.Group();
  private readonly material: THREE.ShaderMaterial;
  private readonly red = { value: 0 };
  private target = 0;
  private rate = 1;

  constructor(shared: SharedUniforms) {
    this.object.name = 'River';
    this.material = new THREE.ShaderMaterial({ name: 'River', uniforms: { ...shared, uRed: this.red }, vertexShader: VERT, fragmentShader: FRAG, transparent: true });
    const xs: number[] = [];
    for (let x = -7000; x < 5200; x += x > -1900 && x < 100 ? 14 : 90) xs.push(x);
    const across = [-1.3, -1.1, -1, -0.92, -0.8, -0.55, -0.25, 0, 0.25, 0.55, 0.8, 0.92, 1, 1.1, 1.3];
    const pos: number[] = [];
    const bank: number[] = [];
    const idx: number[] = [];
    xs.forEach((x, i) => {
      across.forEach((k, j) => {
        pos.push(x, RIVER_Y, riverZ(x) + k * RIVER_HALF_WIDTH);
        bank.push((1.02 - Math.abs(k)) * RIVER_HALF_WIDTH, 1);
        if (i && j) {
          const a = i * across.length + j;
          const w = across.length;
          idx.push(a - w - 1, a - w, a - 1, a - w, a, a - 1);
        }
      });
    });
    this.add(pos, bank, idx, 'river');
    const { x0, x1, z0, z1 } = POOL;
    const y = FLOOR_Y + 0.28;
    this.add([x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1], [9, 0, 9, 0, 9, 0, 9, 0], [0, 2, 1, 0, 3, 2], 'pool');
  }

  private add(pos: number[], bank: number[], idx: number[], name: string): void {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aBank', new THREE.Float32BufferAttribute(bank, 2));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, this.material);
    m.name = name;
    m.renderOrder = 9;
    m.userData.hotspot = 'city';
    this.object.add(m);
  }

  /** 0 = its own colour .. 1 = the red of the sign. */
  setRed(amount: number, seconds: number): void {
    this.target = amount;
    this.rate = 1 / Math.max(0.05, seconds);
  }

  update(dt: number): void {
    const d = this.target - this.red.value;
    this.red.value += Math.sign(d) * Math.min(Math.abs(d), this.rate * dt);
  }

  dispose(): void {
    for (const m of this.object.children) (m as THREE.Mesh).geometry.dispose();
    this.material.dispose();
  }
}
