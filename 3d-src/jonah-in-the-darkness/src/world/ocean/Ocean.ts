import * as THREE from 'three';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import { terrainHeight } from '../layout';
import { GLSL_SKY, type SkyUniforms } from '../environment/Sky';
import type { WaterUniforms } from '../environment/TimeOfDay';
import { GLSL_WAVES } from './waves';

/** Region covered by the baked shore-depth map (the coast, the shelf and the harbour). */
export const SHORE_MAP = { minX: 250, minZ: -2300, sizeX: 1250, sizeZ: 3300, resX: 160, resZ: 420 };

/** Bakes the terrain height near the coast into a half-float texture (water depth = -height). */
export function createShoreTexture(): THREE.DataTexture {
  const { minX, minZ, sizeX, sizeZ, resX, resZ } = SHORE_MAP;
  const data = new Uint16Array(resX * resZ * 4);
  for (let j = 0; j < resZ; j++) {
    const z = minZ + ((j + 0.5) / resZ) * sizeZ;
    for (let i = 0; i < resX; i++) {
      const x = minX + ((i + 0.5) / resX) * sizeX;
      const h = Math.max(-60, Math.min(30, terrainHeight(x, z)));
      const k = (j * resX + i) * 4;
      data[k] = THREE.DataUtils.toHalfFloat(h);
      data[k + 1] = 0;
      data[k + 2] = 0;
      data[k + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  const tex = new THREE.DataTexture(data, resX, resZ, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  tex.userData.shared = true;
  return tex;
}

/** `float shoreDepth(vec2 p)` — water depth at p (large in the open sea). */
export const GLSL_SHORE = /* glsl */ `
uniform sampler2D uShore;
uniform vec4 uShoreBounds;
float shoreDepth(vec2 p) {
  vec2 uv = (p - uShoreBounds.xy) / uShoreBounds.zw;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return uv.x < 0.0 ? 400.0 : (uv.x > 1.0 ? -10.0 : 400.0);
  return -texture2D(uShore, uv).r;
}
`;

function radialGrid(rings: number, segments: number, rMin: number, rMax: number): THREE.BufferGeometry {
  const g = Math.pow(rMax / rMin, 1 / (rings - 1));
  const pos: number[] = [0, 0, 0];
  for (let i = 0; i < rings; i++) {
    const r = rMin * Math.pow(g, i);
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * Math.PI * 2;
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
  }
  const idx: number[] = [];
  for (let s = 0; s < segments; s++) idx.push(0, 1 + ((s + 1) % segments), 1 + s);
  for (let i = 0; i < rings - 1; i++) {
    const a0 = 1 + i * segments;
    const b0 = 1 + (i + 1) * segments;
    for (let s = 0; s < segments; s++) {
      const s1 = (s + 1) % segments;
      idx.push(a0 + s, a0 + s1, b0 + s, a0 + s1, b0 + s1, b0 + s);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return geo;
}

export interface OceanOptions {
  sky: SkyUniforms;
  water: WaterUniforms;
  quality: QualityProfile;
  shore: THREE.DataTexture;
  time: THREE.IUniform<number>;
}

/**
 * The sea surface: a camera-centred radial grid displaced by Gerstner waves.
 * From above: sky reflection (Fresnel), moon or sun glitter, body colour,
 * foam on crests and at the shore, and the warm glow of the light after it has
 * entered the water. From below: Snell's window and total internal reflection.
 */
export class Ocean implements WorldSystem {
  readonly object: THREE.Mesh;
  readonly uniforms: {
    uWaveTime: THREE.IUniform<number>;
    uWaveScale: THREE.IUniform<number>;
    uUnderwater: THREE.IUniform<number>;
    uSubLightPos: THREE.IUniform<THREE.Vector3>;
    uSubLight: THREE.IUniform<number>;
    uDetail: THREE.IUniform<number>;
  };

  constructor(opts: OceanOptions) {
    this.uniforms = {
      uWaveTime: { value: 0 },
      uWaveScale: { value: 1 },
      uUnderwater: { value: 0 },
      uSubLightPos: { value: new THREE.Vector3(0, -100, 0) },
      uSubLight: { value: 0 },
      uDetail: { value: opts.quality.detail ? 1 : 0 },
    };
    const geo = radialGrid(opts.quality.oceanRings, opts.quality.oceanSegments, 0.5, 9000);
    const mat = new THREE.ShaderMaterial({
      name: 'Ocean',
      uniforms: {
        ...(opts.sky as unknown as Record<string, THREE.IUniform>),
        ...(opts.water as unknown as Record<string, THREE.IUniform>),
        ...this.uniforms,
        uTime: opts.time,
        uShore: { value: opts.shore },
        uShoreBounds: { value: new THREE.Vector4(SHORE_MAP.minX, SHORE_MAP.minZ, SHORE_MAP.sizeX, SHORE_MAP.sizeZ) },
      },
      vertexShader: /* glsl */ `
        uniform float uWaveTime;
        uniform float uWaveScale;
        ${GLSL_WAVES}
        ${GLSL_SHORE}
        varying vec3 vWorld;
        varying vec2 vRest;
        varying float vDepth;
        varying float vScale;
        varying float vJac;
        varying float vHeight;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec2 p = wp.xz;
          float dist = length(p - cameraPosition.xz);
          float depth = shoreDepth(p);
          // Waves calm down in the shallows.
          float scale = uWaveScale * smoothstep(0.0, 7.0, depth);
          vec3 disp;
          vec3 n;
          float jac;
          gerstnerWaves(p, uWaveTime, scale, dist, disp, n, jac);
          wp.xyz += disp;
          vWorld = wp.xyz;
          vRest = p;
          vDepth = depth;
          vScale = scale;
          vJac = jac;
          vHeight = disp.y;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uWaveTime;
        uniform float uUnderwater;
        uniform vec3 uSubLightPos;
        uniform float uSubLight;
        uniform float uDetail;
        uniform vec3 uDeep;
        uniform vec3 uScatter;
        uniform vec3 uKeyDir;
        uniform vec3 uKeyColor;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform vec3 uUwFog;
        uniform float uUwDensity;
        ${GLSL_SKY}
        ${GLSL_WAVES}
        varying vec3 vWorld;
        varying vec2 vRest;
        varying float vDepth;
        varying float vScale;
        varying float vJac;
        varying float vHeight;

        float h21(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        float vn(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        // Small capillary ripples (normal only).
        vec2 ripples(vec2 p, float t) {
          vec2 g = vec2(0.0);
          vec3 dirs[5];
          dirs[0] = vec3(0.86, 0.5, 2.63);
          dirs[1] = vec3(-0.34, 0.94, 1.71);
          dirs[2] = vec3(0.6, -0.8, 1.13);
          dirs[3] = vec3(0.99, 0.12, 0.77);
          dirs[4] = vec3(-0.78, 0.62, 0.53);
          // Patchy: the ripples come and go with the wind over the water.
          float gust = 0.35 + 0.65 * vn(p * 0.045 + t * 0.03);
          for (int i = 0; i < 5; i++) {
            float k = 6.2831 / dirs[i].z;
            float w = sqrt(9.81 * k);
            float c = cos(k * dot(dirs[i].xy, p) - w * t + float(i) * 1.7 + vn(p * 0.2 + float(i)) * 2.0);
            g += dirs[i].xy * c * (0.035 / (1.0 + float(i) * 0.35));
          }
          return g * gust;
        }

        void main() {
          vec3 toCam = cameraPosition - vWorld;
          float dist = length(toCam);
          vec3 V = toCam / dist;
          vec3 disp;
          vec3 n;
          float jac;
          // Per-pixel normals; short waves fade out before they would shimmer (moire).
          gerstnerWaves(vRest, uWaveTime, vScale, dist * 1.3, disp, n, jac);
          float near = 1.0 - smoothstep(25.0, 160.0, dist);
          vec2 rip = ripples(vRest, uWaveTime) * near * (0.4 + 0.6 * uDetail) * (uUnderwater > 0.5 ? 0.0 : 1.0);
          n = normalize(vec3(n.x - rip.x, n.y, n.z - rip.y));
          if (uUnderwater > 0.5) n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.5));
          // Distant water looks smoother.
          n = normalize(mix(n, vec3(0.0, 1.0, 0.0), smoothstep(400.0, 4000.0, dist) * 0.55));

          vec3 col;
          vec3 fogC;
          float fogF;
          if (uUnderwater > 0.5) {
            // Looking up from below: Snell's window, total internal reflection outside it.
            vec3 I = -V;
            vec3 T = refract(I, -n, 1.333);
            fogC = uUwFog;
            fogF = 1.0 - exp(-pow(uUwDensity * dist, 2.0));
            if (dot(T, T) < 1e-4) {
              // Total internal reflection: the water itself (same colour as the fog).
              col = uUwFog;
              fogF = 1.0;
            } else {
              float edge = smoothstep(0.0, 0.3, T.y);
              vec3 sky = skyColor(T, 0.0, uTime) * 0.8 + uKeyColor * pow(max(dot(T, uKeyDir), 0.0), 40.0) * 0.5;
              col = mix(uUwFog, max(sky, uUwFog), edge);
            }
          } else {
            float cosV = max(dot(n, V), 0.0);
            float fres = 0.02 + 0.98 * pow(1.0 - cosV, 5.0);
            vec3 R = reflect(-V, n);
            R.y = abs(R.y);
            vec3 refl = skyColor(R, 0.0, uTime);
            // Body colour: deep water, brighter where wave crests catch the light from behind.
            float crest = clamp(disp.y * 0.6 + 0.4, 0.0, 1.0);
            float back = pow(max(dot(-V, uKeyDir) * 0.5 + 0.5, 0.0), 3.0);
            vec3 body = uDeep + uScatter * (0.18 + 0.5 * crest * (0.4 + back));
            float shallow = 1.0 - smoothstep(0.0, 9.0, vDepth);
            body = mix(body, uScatter * 1.7 + vec3(0.03, 0.03, 0.02) * dot(uKeyColor, vec3(0.33)), shallow * 0.7);
            col = mix(body, refl, fres);
            // Glitter of the moon or the sun.
            vec3 H = normalize(V + uKeyDir);
            float nh = max(dot(n, H), 0.0);
            float lift = smoothstep(-0.05, 0.1, uKeyDir.y);
            col += uKeyColor * (pow(nh, 900.0) * 9.0 + pow(nh, 120.0) * 0.35) * lift;
            // Foam: on steep crests and along the shore.
            float fn = vn(vRest * 0.45 + uWaveTime * 0.05) * 0.6 + vn(vRest * 1.7 - uWaveTime * 0.08) * 0.4;
            float crestFoam = smoothstep(0.62, 0.28, jac) * smoothstep(0.35, 0.75, fn);
            float wash = 0.5 + 0.5 * sin(uWaveTime * 0.9 - vRest.x * 0.12 + fn * 2.0);
            float shoreFoam = (1.0 - smoothstep(0.0, 0.7 + wash * 0.9, vDepth)) * smoothstep(0.25, 0.6, fn + wash * 0.3);
            float foam = clamp(crestFoam + shoreFoam, 0.0, 1.0);
            vec3 foamCol = (uKeyColor * 0.35 + skyColor(vec3(0.0, 1.0, 0.0), 0.0, uTime) * 0.9 + uScatter * 0.4);
            col = mix(col, foamCol, foam * 0.85);
            // The light glowing up through the water after it entered the sea.
            if (uSubLight > 0.001) {
              vec3 d = vWorld - uSubLightPos;
              float depthL = max(0.5, -uSubLightPos.y);
              float r2 = dot(d.xz, d.xz) / (0.5 + depthL * depthL * 0.3);
              float flicker = 0.8 + 0.2 * fn;
              col += vec3(1.0, 0.82, 0.55) * exp(-r2) * uSubLight * 0.22 * (1.0 - fres) * flicker;
            }
            fogC = uFogColor;
            fogF = 1.0 - exp(-pow(uFogDensity * dist, 2.0));
          }
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          // Fog in output space, exactly as three applies scene fog to every other material.
          gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(fogC, 1.0)).rgb, fogF);
        }
      `,
      side: THREE.DoubleSide,
      fog: false,
    });
    this.object = new THREE.Mesh(geo, mat);
    this.object.name = 'Ocean';
    this.object.frustumCulled = false;
    this.object.renderOrder = -10;
  }

  update(ctx: FrameContext): void {
    // Follow the camera in whole metres so the grid does not swim.
    this.object.position.set(Math.round(ctx.camera.position.x), 0, Math.round(ctx.camera.position.z));
  }

  dispose(): void {
    this.object.geometry.dispose();
    (this.object.material as THREE.Material).dispose();
    this.object.removeFromParent();
  }
}
