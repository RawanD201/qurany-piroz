import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { SharedUniforms } from '../sharedUniforms';

/** Height of the approaching dust (m). An artistic choice; the Quran gives no measurements. */
export const WALL_HEIGHT = 950;
/** Half-width of the dust wall across the wind (m). */
const HALF_WIDTH = 5200;

const GLSL_NOISE = /* glsl */ `
float dh(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float dn(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dh(i + vec3(0, 0, 0)), dh(i + vec3(1, 0, 0)), f.x), mix(dh(i + vec3(0, 1, 0)), dh(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(dh(i + vec3(0, 0, 1)), dh(i + vec3(1, 0, 1)), f.x), mix(dh(i + vec3(0, 1, 1)), dh(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float dfbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * dn(p);
    p = p * 2.02 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return s;
}
`;

/** Shared placement of the wall in the wind frame (GLSL). */
const GLSL_PLACE = /* glsl */ `
uniform float uFrontPos;
uniform float uBaseY;
uniform vec2 uWindDir;
vec3 wallPoint(float across, float behind, float y) {
  float bow = -across * across / 15000.0;
  float s = uFrontPos + bow - behind;
  vec2 perp = vec2(-uWindDir.y, uWindDir.x);
  vec2 xz = uWindDir * s + perp * across;
  return vec3(xz.x, uBaseY + y, xz.y);
}
`;

/**
 * The approaching wall of dust: two curved sheets standing on the desert at
 * the storm's leading edge, shaded as a billowing mass (domain-warped noise
 * lit by the low sun behind it, with a bright fringe where the dust is thin),
 * and a skirt of rolling dust along its base. Its form is an artistic
 * visualisation of "a dense cloud coming toward their valleys" (46:24); the
 * Quran does not describe its shape or structure. It fades once the camera
 * is behind the leading edge, where the fog and the particles take over.
 */
export class DustWall {
  readonly object = new THREE.Group();
  private readonly sheets: THREE.Mesh[] = [];
  private readonly skirt: THREE.Mesh;
  private readonly u: {
    uFrontPos: THREE.IUniform<number>;
    uOpacity: THREE.IUniform<number>;
    uBaseY: THREE.IUniform<number>;
    uWallLit: THREE.IUniform<THREE.Color>;
    uWallShade: THREE.IUniform<THREE.Color>;
  };

  constructor(shared: SharedUniforms, quality: 'low' | 'medium' | 'high') {
    this.object.name = 'DustWall';
    this.u = {
      uFrontPos: { value: -1e5 },
      uOpacity: { value: 0 },
      uBaseY: { value: 0 },
      uWallLit: { value: new THREE.Color(0.6, 0.4, 0.24) },
      uWallShade: { value: new THREE.Color(0.16, 0.1, 0.06) },
    };
    const common = {
      ...this.u,
      uTime: shared.uTime,
      uWindDir: shared.uWindDir,
      uSunDir: shared.uSunDir,
      uFogColor: shared.uFogColor,
      uFogDensity: shared.uFogDensity,
    };

    // ------------------------------------------------------------ the billowing sheets
    const segX = quality === 'low' ? 70 : 130;
    const segY = quality === 'low' ? 14 : 26;
    const layers = quality === 'low' ? 1 : 2;
    for (let k = 0; k < layers; k++) {
      const geo = new THREE.PlaneGeometry(2, 1, segX, segY).translate(0, 0.5, 0);
      const mat = new THREE.ShaderMaterial({
        name: `DustWall${k}`,
        uniforms: { ...common, uLayer: { value: k } },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uLayer;
          ${GLSL_PLACE}
          ${GLSL_NOISE}
          varying vec3 vWorld;
          varying vec2 vLocal;
          varying float vTop;
          void main() {
            float across = position.x * ${HALF_WIDTH.toFixed(1)};
            float h = position.y;
            float top = ${WALL_HEIGHT.toFixed(1)} * (0.72 + 0.4 * dfbm(vec3(across / 1100.0, 3.1 + uLayer, 0.0))) * (1.0 + 0.12 * uLayer);
            // The upper part leans forward over the base and billows towards the viewer.
            float bil = (dfbm(vec3(across / 520.0, h * 2.2 - uTime * 0.012, 1.7 + uLayer * 4.0)) - 0.5) * 220.0;
            float behind = uLayer * 240.0 - h * h * 150.0 + bil * (0.25 + h);
            vec3 world = wallPoint(across, behind, -40.0 + h * (top + 120.0));
            vWorld = world;
            vLocal = vec2(across, h * (top + 120.0));
            vTop = top;
            gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform float uTime;
          uniform float uLayer;
          uniform vec2 uWindDir;
          uniform vec3 uSunDir;
          uniform vec3 uWallShade;
          uniform vec3 uWallLit;
          uniform vec3 uFogColor;
          uniform float uFogDensity;
          ${GLSL_NOISE}
          varying vec3 vWorld;
          varying vec2 vLocal;
          varying float vTop;
          float billow(vec2 p) {
            vec3 q = vec3(p, uLayer * 7.0);
            vec2 w = vec2(dfbm(q + vec3(0.0, -uTime * 0.02, 1.3)), dfbm(q + vec3(5.2, 1.3 - uTime * 0.02, 2.8)));
            return dfbm(vec3(p + 1.8 * w, uLayer * 7.0 + uTime * 0.008));
          }
          void main() {
            // Billow space: about 230 m per unit, rising slowly.
            vec2 p = vec2(vLocal.x / 230.0, vLocal.y / 230.0 - uTime * 0.01);
            float n = billow(p);
            // Fake relief lighting from the noise gradient.
            float e = 0.06;
            float nx = billow(p + vec2(e, 0.0)) - n;
            float ny = billow(p + vec2(0.0, e)) - n;
            vec3 nrm = normalize(vec3(-nx * 9.0, -ny * 9.0, 1.0));
            // Sheet frame: x across, y up, z towards the viewer (downwind).
            vec2 perp = vec2(-uWindDir.y, uWindDir.x);
            vec3 L = normalize(vec3(dot(uSunDir.xz, perp), uSunDir.y, dot(uSunDir.xz, uWindDir)));
            float lambert = clamp(dot(nrm, L), 0.0, 1.0);
            float h = vLocal.y / max(vTop, 1.0);
            // Cauliflower top edge, eroded by the billows.
            float edge = 1.0 + 0.32 * (n - 0.5);
            float dens = 1.0 - smoothstep(edge - 0.16, edge, h);
            dens *= smoothstep(1.0, 0.82, abs(vLocal.x) / ${HALF_WIDTH.toFixed(1)});
            // Thin dust near the top glows when the sun is behind it.
            float behindSun = smoothstep(0.0, 0.6, -L.z);
            float fringe = (1.0 - smoothstep(edge - 0.3, edge - 0.02, h)) * smoothstep(edge - 0.45, edge - 0.05, h) * behindSun;
            vec3 col = mix(uWallShade, uWallLit, clamp(0.08 + 0.75 * lambert + 0.25 * h + 0.25 * (n - 0.5), 0.0, 1.0));
            col *= 0.75 + 0.45 * n;
            col += uWallLit * fringe * 0.35;
            float dist = length(vWorld - cameraPosition);
            float fogF = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist * 0.08);
            col = mix(col, uFogColor, clamp(fogF, 0.0, 0.35));
            float a = clamp(dens * (1.15 - 0.3 * uLayer), 0.0, 1.0) * uOpacity;
            if (a < 0.004) discard;
            gl_FragColor = vec4(col * a, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
        side: THREE.DoubleSide,
        fog: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 20 - k;
      mesh.name = `DustWall${k}`;
      this.sheets.push(mesh);
      this.object.add(mesh);
    }

    // ------------------------------------------------------------ the rolling skirt along the base
    const n = quality === 'low' ? 90 : quality === 'medium' ? 140 : 200;
    const rng = createRng(4624);
    const seeds = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      seeds[i * 4] = (i + rng()) / n;
      seeds[i * 4 + 1] = rng();
      seeds[i * 4 + 2] = rng();
      seeds[i * 4 + 3] = rng();
    }
    const pgeo = new THREE.InstancedBufferGeometry();
    pgeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    pgeo.setIndex([0, 1, 2, 0, 2, 3]);
    pgeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
    pgeo.instanceCount = n;
    pgeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const pmat = new THREE.ShaderMaterial({
      name: 'DustWallSkirt',
      uniforms: common,
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime;
        uniform float uOpacity;
        uniform vec3 uWallLit;
        uniform vec3 uWallShade;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        ${GLSL_PLACE}
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vSeed;
        void main() {
          float across = (aSeed.x * 2.0 - 1.0) * ${(HALF_WIDTH * 0.8).toFixed(1)};
          float size = 160.0 + aSeed.y * 220.0;
          float roll = fract(uTime * 0.025 + aSeed.z);
          vec3 world = wallPoint(across, -30.0 + roll * 60.0 + aSeed.w * 60.0, size * (0.15 + 0.3 * roll));
          vec4 mv = viewMatrix * vec4(world, 1.0);
          float ang = uTime * 0.05 * (aSeed.z - 0.5) + aSeed.y * 6.28;
          mat2 rot = mat2(cos(ang), sin(ang), -sin(ang), cos(ang));
          mv.xy += rot * position.xy * size * vec2(1.6, 1.0);
          gl_Position = projectionMatrix * mv;
          vUv = position.xy + 0.5;
          vSeed = aSeed.w * 7.0 + aSeed.x * 13.0;
          vColor = mix(uWallShade, uWallLit, 0.2 + 0.25 * aSeed.z);
          float dist = length(mv.xyz);
          float fogF = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist * 0.08);
          vColor = mix(vColor, uFogColor, clamp(fogF, 0.0, 0.35));
          vAlpha = uOpacity * sin(roll * 3.14159) * 0.55 * smoothstep(80.0, 260.0, dist);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        ${GLSL_NOISE}
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vSeed;
        void main() {
          vec2 c = vUv * 2.0 - 1.0;
          float r = length(c);
          float n = dfbm(vec3(c * 2.2 + vSeed, uTime * 0.03));
          float a = (1.0 - smoothstep(0.2 + 0.3 * n, 1.0, r)) * (0.5 + 0.5 * n) * vAlpha;
          if (a < 0.004) discard;
          gl_FragColor = vec4(vColor * (0.8 + 0.4 * n) * a, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      fog: false,
    });
    this.skirt = new THREE.Mesh(pgeo, pmat);
    this.skirt.frustumCulled = false;
    this.skirt.renderOrder = 21;
    this.skirt.name = 'DustWallSkirt';
    this.object.add(this.skirt);
  }

  /**
   * front: along-wind position of the leading edge; opacity: 0..1 (0 when
   * the camera is inside the storm); lit/shade: colours of the dust.
   */
  update(front: number, opacity: number, baseY: number, lit: THREE.Color, shade: THREE.Color): void {
    this.u.uFrontPos.value = front;
    this.u.uOpacity.value = opacity;
    this.u.uBaseY.value = baseY;
    this.u.uWallLit.value.copy(lit);
    this.u.uWallShade.value.copy(shade);
    this.object.visible = opacity > 0.003;
  }

  dispose(): void {
    for (const m of [...this.sheets, this.skirt]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.object.removeFromParent();
  }
}
