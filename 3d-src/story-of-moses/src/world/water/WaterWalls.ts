import * as THREE from 'three';
import type { QualityProfile } from '../../core/types';
import { PASSAGE_LENGTH } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import {
  GLSL_COMMON,
  GLSL_FOG,
  GLSL_OUTPUT,
  GLSL_SEA,
  GLSL_SHARED_UNIFORMS,
  GLSL_SKY,
  GLSL_WALL_SHADOW,
} from '../shaders/chunks';
import { GLSL_FACE } from './faceShape';

/**
 * The two faces of the parted water on either side of the passage.
 *
 * The Quran says each part was "as a mountain vast" (26:63). The height, shape, motion and
 * look of these faces are ARTISTIC choices: cliffs of deep water, over whose crest the sea
 * bends and falls in ropes and veils, with darker, clear water standing between them.
 *
 * Geometry: each face is a strip parameterised by (s, v, side), stored in the position
 * attribute. v runs from the bed (0) to the crest (1) and on into a ragged fringe of
 * splashing water (up to 2). The vertex shader builds the shape from the live sea state,
 * so parting and falling together need no CPU work.
 */
const VERT = /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SEA}
${GLSL_FACE}
varying vec3 vWorld;
varying vec3 vNormal;
varying float vS;
varying float vSide;
varying float vBelow;  // metres below the crest
varying float vAbove;  // metres above the water or ground at the foot
varying float vFringe; // 0 on the face, up to 1 at the top of the fringe
varying float vTorn;   // 1 while the face is being torn up or is falling
varying float vHigh;
void main() {
  float s = position.x;
  float v = min(position.y, 1.0);
  float fringe = max(position.y - 1.0, 0.0);
  float side = position.z;
  float alive = step(0.004, gapOpen(s)) * step(closeU(s), 0.62);
  vec3 P = facePoint(s, v, side);
  vec3 Ps = facePoint(s + 1.4, v, side);
  vec3 Pu = facePoint(s, min(v + 0.02, 1.0), side);
  vec3 Pd = facePoint(s, max(v - 0.02, 0.0), side);
  vec3 N = cross(Ps - P, Pu - Pd);
  vNormal = length(N) > 1e-6 ? normalize(N) * -side : vec3(-side, 0.0, 0.0);
  float bed = passageFloorY(s);
  vec3 crest = facePoint(s, 1.0, side);
  float high = crest.y - bed;
  float o = openU(s);
  float c = closeU(s);
  vTorn = max((1.0 - smoothstep(0.55, 0.98, o)), smoothstep(0.0, 0.16, c));
  if (fringe > 0.0) {
    float jump = vnoise(vec2(s * 0.09 + side * 31.0, uTime * 0.8)) * vnoise(vec2(s * 0.31 - side * 7.0, uTime * 1.7));
    P = crest + vec3(-side * (0.6 + 1.6 * fringe), 1.0, 0.0) * fringe * (1.2 + 11.0 * jump) * smoothstep(3.0, 30.0, high) * (1.0 - smoothstep(0.0, 0.2, c));
    P.x += uWind.x * fringe * 1.6;
  }
  P.y = mix(bed - 40.0, P.y, alive);
  vWorld = P;
  vS = s;
  vSide = side;
  vBelow = crest.y - P.y;
  vAbove = P.y - footLevel(s, side);
  vFringe = fringe;
  vHigh = high;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`;

const FRAG = /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SEA}
${GLSL_SKY}
${GLSL_FOG}
${GLSL_WALL_SHADOW}
varying vec3 vWorld;
varying vec3 vNormal;
varying float vS;
varying float vSide;
varying float vBelow;
varying float vAbove;
varying float vFringe;
varying float vTorn;
varying float vHigh;
uniform float uCalmFlow;

/** How much of the sun reaches the face: from across the passage, or grazing down over its own crest. */
float faceSun(vec3 p, vec3 L, float d) {
  if (L.y <= 0.0) return 0.0;
  float sunSide = L.x >= 0.0 ? 1.0 : -1.0;
  float slant = max(abs(L.x), 1e-3);
  if (vSide * sunSide > 0.0) return mix(1.0, mix(0.9, 0.45, smoothstep(0.0, 45.0, d)), smoothstep(0.0, 0.25, slant));
  float across = max(sunSide * (corridorCenterX(vS) - p.x) + corridorHalfWidth(vS), 0.0);
  float top = wallTopY(vS);
  return smoothstep(top - 2.0, top + 2.0, p.y + across / slant * L.y);
}

/** Seconds since the water at this depth below the crest went over it: it gathers speed, then falls evenly. */
float fallTime(float d) {
  return d < 24.0 ? sqrt(2.0 * (d + 1.6) / 5.2) : 3.138 + (d - 24.0) / 16.3;
}

void main() {
  vec3 toCam = uCameraPos - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 1e-3);
  vec3 N0 = normalize(vNormal);
  bool behind = dot(N0, V) < 0.0;
  if (behind) N0 = -N0;
  float d = max(vBelow, 0.0);
  float t = uTime * (1.0 - 0.6 * uCalmFlow);
  vec3 L = normalize(uLightDir);
  float x = vS + vSide * 41.0;
  float near = 1.0 - smoothstep(30.0, 170.0, dist);

  // --- Falling water -----------------------------------------------------------------
  // Each part of the pattern went over the crest at one moment and is drawn out as it falls.
  float over = t - fallTime(d);
  vec4 sway = texture2D(uNoiseTex, vec2(x * 0.011, d * 0.006 - t * 0.008));
  float wx = x + (sway.r - 0.5) * 5.0 * smoothstep(4.0, 60.0, d);
  vec4 f1 = texture2D(uFallsTex, vec2(wx / 47.0, over * 0.19));
  vec4 f2 = texture2D(uFallsTex, vec2(wx / 17.3 + 0.37, over * 0.41 + 0.2));
  vec4 f3 = near > 0.0 ? texture2D(uFallsTex, vec2(wx / 5.1 + 0.71, over * 1.02)) : vec4(0.4, 0.5, 0.5, 0.4);
  // Close by, the threads fray into drops.
  float close = 1.0 - smoothstep(12.0, 60.0, dist);
  float fray = close > 0.0 ? texture2D(uFallsTex, vec2(wx / 1.7 + 0.13, over * 2.3)).r * 0.6 + texture2D(uWaterTex, vec2(wx / 1.9, over * 3.1)).b * 0.4 : 0.45;
  float pattern = f1.r * 0.4 + f2.r * 0.34 + mix(f2.r, f3.r, near) * 0.26 + (fray - 0.45) * 0.34 * close;
  // In some places the sea pours over in white torrents, in others it stands dark and clear with a few threads.
  float place = texture2D(uNoiseTex, vec2(x * 0.0043, t * 0.0016 + 0.2)).r * 0.6 + texture2D(uNoiseTex, vec2(x * 0.0171, t * 0.004)).g * 0.4;
  float torrent = smoothstep(0.42, 0.6, place);
  float dens = mix(0.2, 0.8, torrent) * smoothstep(-2.0, mix(26.0, 9.0, torrent), d) + 0.1 * smoothstep(20.0, 80.0, d);
  dens = max(dens, vTorn * (0.62 + 0.3 * f1.a));
  // Close to the foot the threads burst and churn.
  float boil = 1.0 - smoothstep(0.0, 5.0 + 9.0 * sway.g, vAbove);
  float churn = texture2D(uWaterTex, vec2(x / 11.0 + sway.r, vWorld.y / 8.0 - t * 0.12)).b * 0.55 + texture2D(uWaterTex, vec2(x / 3.7 - t * 0.06, vWorld.y / 3.0 + t * 0.2)).b * 0.45;
  pattern = mix(pattern, churn, boil * 0.6);
  dens = max(dens, boil * 0.95);
  dens = clamp(dens, 0.0, 1.0);
  float edge = mix(0.86, 0.08, dens);
  float white = smoothstep(edge, edge + 0.34, pattern);
  // The very edge, where the sheet breaks over, is white as well, but not where it still lies flat.
  float lies = smoothstep(0.35, 0.85, N0.y);
  white = max(white, (1.0 - smoothstep(0.3, 1.6 + 2.6 * sway.b, d)) * smoothstep(0.12, 0.5, pattern + 0.2) * 0.9 * (1.0 - lies) * (0.4 + 0.6 * torrent));
  white *= 1.0 - 0.7 * lies * (1.0 - vTorn);
  float film = smoothstep(edge - 0.32, edge + 0.1, pattern); // water full of air around the threads

  if (vFringe > 0.0) {
    // Splashes leaping over the crest: torn to rags, thinner the higher they go.
    float rag = texture2D(uFoamTex, vec2(x / 9.0, vWorld.y / 7.0 - t * 0.5)).r * 0.5 + texture2D(uWaterTex, vec2(x / 3.3 + t * 0.1, vWorld.y / 2.6 - t * 0.9)).b * 0.6;
    if (rag < 0.42 + 0.55 * vFringe) discard;
    white = 1.0;
    film = 1.0;
  }

  // --- Relief ------------------------------------------------------------------------
  vec2 slope = (f1.gb - 0.5) * 1.5 + (f2.gb - 0.5) * 1.2 + (f3.gb - 0.5) * 0.9 * near;
  // The clear water between is hammered into small facets.
  vec2 facet = texture2D(uWaterTex, vec2(x / 21.0, vWorld.y / 27.0 + t * 0.1)).rg - 0.5;
  facet += (texture2D(uWaterTex, vec2(x / 6.1 + 0.2, vWorld.y / 9.0 + t * 0.34)).rg - 0.5) * 0.8;
  slope += facet * mix(0.9, 0.35, white);
  vec3 up = normalize(vec3(0.0, 1.0, 0.0) - N0 * N0.y);
  vec3 along = vec3(0.0, 0.0, -1.0);
  vec3 N = normalize(N0 + along * slope.x + up * slope.y * 0.7);

  // --- Light -------------------------------------------------------------------------
  float vis = faceSun(vWorld + N0 * 1.5, L, d);
  float sunUp = smoothstep(-0.03, 0.08, L.y);
  float ndl = max(dot(N, L), 0.0);
  vec3 sky = uAmbientSky;
  // Between the two faces less and less of the sky is seen the deeper down.
  float open = 0.38 + 0.62 / (1.0 + d / 42.0);
  open = mix(1.0, open, smoothstep(4.0, 40.0, vHigh));
  float through = pow(max(dot(-V, L), 0.0), 3.0) * sunUp;

  // Clear water: near black in the depth, sea green where it is thin over the lip.
  float thin = exp(-d / 7.0);
  float mid = exp(-d / 34.0);
  vec3 tint = mix(vec3(0.006, 0.03, 0.041), vec3(0.013, 0.07, 0.082), mid);
  // Where the sheet still lies flat it is the sea itself, seen from above.
  float flat_ = smoothstep(0.45, 0.92, N0.y);
  tint = mix(tint, vec3(0.03, 0.145, 0.142), thin * 0.75 * (1.0 - flat_));
  tint = mix(tint, vec3(0.008, 0.05, 0.068), flat_ * 0.8);
  vec3 water = tint * (sky * 1.05 * open + uLightColor * (0.1 + 0.22 * ndl * vis) + 0.015);
  water += vec3(0.03, 0.17, 0.15) * uLightColor * through * (thin * 0.7 + mid * 0.12);

  // Water full of air, and white water. Its hollows are shaded, its ropes catch the light.
  float round_ = 0.62 + 0.5 * smoothstep(0.25, 0.9, pattern);
  vec3 lit = sky * open * (0.72 + 0.28 * N.y) + uLightColor * (0.34 * ndl * vis + 0.05) + uLightColor * through * 0.1;
  vec3 airy = vec3(0.13, 0.25, 0.26) * (lit + 0.01);
  vec3 foamC = vec3(0.8, 0.86, 0.88) * (lit + 0.012) * round_;
  vec3 col = mix(water, airy, film * 0.75);
  col = mix(col, foamC, white * 0.93);

  // Only the clear water mirrors: the sky at the lip, the far face lower down.
  vec3 R = reflect(-V, N);
  float rise = vWorld.y + R.y / max(length(R.xz), 0.05) * PASSAGE_HALF_WIDTH * 2.0;
  float seesSky = smoothstep(-10.0, 14.0, rise - (vWorld.y + d));
  R.y = abs(R.y) + 0.02;
  vec3 mirror = mix(vec3(0.05, 0.1, 0.11) * (sky * open + uLightColor * 0.08), skyColor(R, 0.0), max(seesSky * 0.85, flat_));
  float F = 0.02 + 0.6 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  F = mix(F, 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 4.0), flat_);
  col = mix(col, mirror, F * (1.0 - white) * (1.0 - 0.7 * film));
  float ndh = max(dot(N, normalize(L + V)), 0.0);
  col += uLightColor * pow(ndh, 90.0) * 0.25 * vis * sunUp * (1.0 - white);

  // Mist hanging about the foot swallows the place where the water meets the ground.
  float veilH = min(vHigh * 0.24, 17.0) * (0.45 + 1.1 * texture2D(uNoiseTex, vec2(x * 0.009 - t * 0.004, t * 0.011)).g);
  float mist = exp(-max(vAbove, 0.0) / max(veilH * 0.55, 0.3)) * smoothstep(3.0, 22.0, vHigh);
  mist *= 0.5 + 0.5 * texture2D(uNoiseTex, vec2(x * 0.023 + t * 0.008, vWorld.y * 0.03 - t * 0.02)).r + 0.2;
  vec3 mistC = vec3(0.74, 0.8, 0.82) * (sky * mix(open, 1.0, 0.35) * 0.9 + uLightColor * (0.1 + 0.16 * vis));
  col = mix(col, mistC, clamp(mist, 0.0, 0.88));

  if (behind) col *= 0.85;
  gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
  ${GLSL_OUTPUT}
}
`;

export class WaterWalls {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  /** 1 slows the water's flow (reduced motion). */
  readonly calmFlow = { value: 0 };

  constructor(shared: SharedUniforms, quality: QualityProfile) {
    this.material = new THREE.ShaderMaterial({
      name: 'WaterWalls',
      uniforms: { ...shared, uCalmFlow: this.calmFlow },
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(WaterWalls.buildGeometry(quality), this.material);
    this.mesh.name = 'WaterWalls';
    // Before the ground: whatever the faces hide need not be drawn.
    this.mesh.renderOrder = 0;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.userData.hotspot = 'waterWalls';
  }

  static buildGeometry(q: QualityProfile): THREE.BufferGeometry {
    const rows = Math.max(16, Math.round(40 / q.wallSpacing));
    const vs: number[] = [];
    for (let r = 0; r <= rows; r++) {
      const u = r / rows;
      // Denser toward the crest, where the sheet bends over.
      vs.push(1 - Math.pow(1 - u, 1.6));
    }
    vs.push(1.34, 1.67, 2);
    // Finer near the shores, where the faces are low and seen from close by.
    const ss: number[] = [];
    const fine = 1.5 * q.wallSpacing;
    const coarse = 2.6 * q.wallSpacing;
    for (let s = 1; s < PASSAGE_LENGTH - 1; ) {
      ss.push(s);
      const d = Math.min(s, PASSAGE_LENGTH - s);
      s += fine + (coarse - fine) * Math.min(1, d / 420);
    }
    ss.push(PASSAGE_LENGTH - 1);
    const n = vs.length;
    const positions = new Float32Array(ss.length * n * 2 * 3);
    const index = new Uint32Array((ss.length - 1) * (n - 1) * 6 * 2);
    let k = 0;
    let p = 0;
    let base = 0;
    for (const side of [-1, 1]) {
      for (const s of ss) {
        for (const v of vs) {
          positions[k++] = s;
          positions[k++] = v;
          positions[k++] = side;
        }
      }
      for (let i = 0; i < ss.length - 1; i++) {
        for (let r = 0; r < n - 1; r++) {
          const a = base + i * n + r;
          index[p++] = a; index[p++] = a + n; index[p++] = a + 1;
          index[p++] = a + 1; index[p++] = a + n; index[p++] = a + n + 1;
        }
      }
      base += ss.length * n;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(new THREE.BufferAttribute(index, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -PASSAGE_LENGTH / 2), PASSAGE_LENGTH);
    return geo;
  }

  setQuality(q: QualityProfile): void {
    const old = this.mesh.geometry;
    this.mesh.geometry = WaterWalls.buildGeometry(q);
    old.dispose();
  }

  set visible(v: boolean) {
    this.mesh.visible = v;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
