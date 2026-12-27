import * as THREE from 'three';
import type { QualityProfile } from '../../core/types';
import { PASSAGE_LENGTH, WALL_HEIGHT, WORLD_HALF_EXTENT, terrainHeight } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_COMMON, GLSL_FOG, GLSL_OUTPUT, GLSL_SEA, GLSL_SHARED_UNIFORMS, GLSL_SKY } from '../shaders/chunks';
import { buildAxisRegions } from '../gridAxis';
import { GLSL_WAVES } from './waves';

const VERT = /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SEA}
${GLSL_WAVES}
varying vec3 vWorld;
varying float vDepth;
varying float vFoam;
varying float vLat;
varying float vS;
varying float vRidgeK;
varying float vAmp;
varying vec2 vHeap; // slope of everything but the waves

/** The raised water beside the passage, the torn and the falling sea, the swell after it and the ring of the strike. */
float extraHeight(vec2 p, out float foam) {
  float s = -p.y;
  float cx = corridorCenterX(s);
  float side = p.x < cx ? -1.0 : 1.0;
  float lat = abs(p.x - cx);
  float h = 0.0;
  foam = 0.0;
  if (uOpenFront <= 0.0 && uTurbulence <= 0.0 && uRipple.w <= 0.0) return h;
  if (uOpenFront > 0.0 && s > 0.0 && s < PASSAGE_LENGTH && lat < 640.0) {
    float o = openU(s);
    float c = closeU(s);
    float ramp = shoreRamp(s);
    float n = vnoise(vec2(s * 0.026 + side * 9.0, uTime * 0.6));
    // The same on both sides of the middle line, where the two sides have become one sea again.
    float whole = mix(vnoise(vec2(s * 0.026 - 9.0, uTime * 0.6)), vnoise(vec2(s * 0.026 + 9.0, uTime * 0.6)), smoothstep(-34.0, 34.0, p.x - cx));
    float soft = sqrt(lat * lat + 900.0) - 30.0;
    if (o <= 0.0) {
      // Ahead of the tear the sea swells up and whitens.
      float ahead = s - uOpenFront;
      float b = exp(-ahead / 110.0) * ramp * smoothstep(0.0, 160.0, uOpenFront);
      h += b * exp(-lat * lat / 2600.0) * (3.0 + 5.0 * whole);
      foam += b * exp(-lat / 34.0) * 1.3;
    } else {
      float d = lat - max(crestLine(s, side), 0.0);
      float back = max(d, 0.0);
      h += heapHeight(s, side, lat);
      // White water thrown over the crests and running down their backs while the sea is torn open.
      float torn = smoothstep(0.0, 0.1, o) * (1.0 - smoothstep(0.5, 1.0, o));
      foam += torn * ramp * exp(-back / 62.0) * (0.9 + 0.9 * n);
      // The sea thrust aside runs outward in a long swell.
      float ph = lat * 0.062 - uTime * 1.5 + n * 3.0;
      h += torn * ramp * 2.6 * sin(ph) * exp(-back / 210.0) * smoothstep(20.0, 90.0, d);
      if (c > 0.0) {
        float room = min(ramp * 1.4, 1.0);
        float falling = smoothstep(0.02, 0.22, c) * (1.0 - smoothstep(0.7, 1.0, c));
        foam += falling * exp(-back / 80.0) * (0.8 + 0.9 * n);
        // Where the two sides meet the water is thrown up, and sinks back in a broad mound.
        float burst = smoothstep(0.38, 0.52, c) * (1.0 - smoothstep(0.52, 0.86, c));
        h += burst * room * (7.0 + 17.0 * whole) * exp(-lat * lat / 520.0);
        float mound = smoothstep(0.45, 0.68, c) * (1.0 - smoothstep(0.7, 1.0, c));
        h += mound * room * 6.5 * exp(-lat * lat / 6000.0);
      }
    }
    // Behind the front: a field of foam that spreads and thins, and a heavy swell running out to both sides.
    float behind = uCloseFront - (PASSAGE_LENGTH - s) - CLOSE_BAND * 0.42;
    if (behind > 0.0) {
      float seen = smoothstep(0.0, 0.2, uTurbulence);
      float wide = 46.0 + behind * 0.055;
      foam += smoothstep(0.0, 110.0, behind) * exp(-behind / 1900.0) * exp(-pow(lat / wide, 2.0)) * (0.75 + 0.75 * whole) * seen * min(ramp * 2.0, 1.0);
      float room = smoothstep(1.0, 12.0, -terrainHeightTex(p));
      float ph = soft * 0.05 - behind * 0.0125 + whole * 2.6;
      h += sin(ph) * 4.2 * exp(-soft / 300.0) * smoothstep(0.0, 260.0, behind) * exp(-behind / 2100.0) * seen * room;
      h += (vnoise(p * 0.03 + vec2(0.0, uTime * 0.3)) - 0.5) * 5.0 * exp(-soft / 130.0) * smoothstep(0.0, 200.0, behind) * exp(-behind / 1700.0) * seen * room;
    }
  }
  // Ring ripple from the strike point
  if (uRipple.w > 0.0) {
    float age = uTime - uRipple.z;
    float r = length(p - uRipple.xy);
    float front = age * 24.0;
    float ring = exp(-pow((r - front) / 7.0, 2.0)) * uRipple.w * exp(-age * 0.3) * step(0.0, age);
    h += ring * 0.9;
    foam += ring * 0.7;
  }
  return h;
}

void main() {
  vec3 pos = position;
  vec2 p = pos.xz;
  float s = -p.y;
  float lat = abs(p.x - corridorCenterX(s));
  float ground = terrainHeightTex(p);

  // Waves shrink in shallow water and on the raised crest beside the passage.
  float depth0 = -ground;
  float top = wallTopY(s);
  float plateau = top > 0.1 ? ridgeHeight(s, lat) / top : 0.0;
  float amp = waveScale() * seaPatch(p) * clamp(depth0 / 7.0, 0.1, 1.0) * (1.0 - 0.75 * plateau);
  if (uMooring.z > 0.0) amp *= mix(0.16, 1.0, smoothstep(0.3, 1.0, length(p - uMooring.xy) / uMooring.z));
  float wave = waveHeight(p, amp);
  // Swash: small waves arriving on the beaches run up and back down the sand.
  float shallowK = 1.0 - smoothstep(0.0, 2.6, depth0);
  float towardShore = s < PASSAGE_LENGTH * 0.5 ? 1.0 : -1.0;
  float swPhase = dot(p, vec2(0.12, towardShore)) * 0.11 - uTime * 0.85 + vnoise(p * 0.02) * 4.0;
  wave += pow(0.5 + 0.5 * sin(swPhase), 3.0) * 0.22 * shallowK * (0.6 + 0.4 * uWind.z);

  float foam;
  float f1;
  const float e = 2.0;
  float hx = extraHeight(p, foam);
  vHeap = vec2(extraHeight(p + vec2(e, 0.0), f1) - hx, extraHeight(p + vec2(0.0, e), f1) - hx) / e;

  pos.y = wave + hx;
  vWorld = (modelMatrix * vec4(pos, 1.0)).xyz;
  vDepth = pos.y - ground;
  vFoam = clamp(foam, 0.0, 2.0);
  vLat = lat;
  vS = s;
  vRidgeK = top > 0.1 ? clamp(hx / max(top, 1.0), 0.0, 1.3) : 0.0;
  vAmp = amp;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}
`;

const FRAG = /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SEA}
${GLSL_SKY}
${GLSL_FOG}
${GLSL_WAVES}
varying vec3 vWorld;
varying float vDepth;
varying float vFoam;
varying float vLat;
varying float vS;
varying float vRidgeK;
varying float vAmp;
varying vec2 vHeap;

void main() {
  float hwNow = vS > 0.0 && vS < PASSAGE_LENGTH ? gapOpen(vS) : 0.0;
  float side = vWorld.x < corridorCenterX(vS) ? -1.0 : 1.0;
  float edgeFoam = 0.0;
  if (hwNow > 0.0 && vLat < 64.0) {
    float past = vLat - crestLine(vS, side);
    if (past < 0.0) discard;
    // Where the sea pours over in torrents (as in WaterWalls) its edge is white, elsewhere it bends down clear.
    float at = vS + side * 41.0;
    float place = texture2D(uNoiseTex, vec2(at * 0.0043, uTime * 0.0016 + 0.2)).r * 0.6 + texture2D(uNoiseTex, vec2(at * 0.0171, uTime * 0.004)).g * 0.4;
    float reach = 1.5 + 9.0 * texture2D(uNoiseTex, vec2(at * 0.031, past * 0.012 + uTime * 0.01)).b;
    edgeFoam = (1.0 - smoothstep(0.0, reach, past)) * smoothstep(0.42, 0.6, place) * smoothstep(1.0, 9.0, wallTopY(vS)) * 0.6;
  }

  vec3 toCam = uCameraPos - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 1e-3);
  vec2 p = vWorld.xz;
  float t = uTime;
  float foot = max(length(fwidth(p)), 1e-4);
  float depth = max(vDepth, 0.0);
  float steep = length(vHeap);

  // On the running slopes of the heap the small waves are lost in the churn.
  vec3 w = waveSlope(p, vAmp, steep > 0.3 ? max(foot, 4.7) : foot);
  vec2 g = w.xy + vHeap + rippleSlope(p, foot, dist, 0.2 + uWind.z * 0.22 + uStorm * 0.2);

  vec3 L = normalize(uLightDir);
  float sunK = luminance3(uLightColor);
  vec3 light = uAmbientSky * 0.55 + uLightColor * max(L.y, 0.0) * 0.27 * (1.0 - 0.6 * uStorm);

  // --- Foam -------------------------------------------------------------------------------
  float lace = foamLace(p, dist);
  vec4 broad = texture2D(uNoiseTex, p * 0.0077 + t * 0.0018);
  float amount = smoothstep(0.17, 0.42, w.z + (broad.r - 0.5) * 0.35) * smoothstep(0.25, 0.8, uWind.z) * 0.75;
  // Long streaks of old foam lying along the wind.
  vec2 wd = normalize(uWind.xy);
  float streak = texture2D(uNoiseTex, vec2(dot(p, wd) * 0.004, dot(p, vec2(-wd.y, wd.x)) * 0.034) + t * 0.0016).g;
  amount = max(amount, smoothstep(0.6, 0.8, streak) * uWind.z * 0.3);
  // Small breakers: lines of foam moving in toward the beach.
  float breaker = pow(0.5 + 0.5 * sin(depth * 2.6 + t * 0.85 + (broad.g - 0.5) * 9.0), 5.0);
  float shallow = smoothstep(0.05, 0.4, depth) * (1.0 - smoothstep(1.2, 3.4, depth));
  amount = max(amount, breaker * shallow * (0.5 + 0.35 * uWind.z));
  amount = max(amount, (1.0 - smoothstep(0.0, 0.3, depth)) * (0.45 + 0.3 * sin(t * 0.7 + broad.b * 12.0)));

  // The heaped water: white water breaks from the crest and runs down its back in ropes.
  float rk = clamp(vRidgeK, 0.0, 1.0);
  float churn = 0.0;
  if (rk > 0.004 || steep > 0.06) {
    vec2 down = steep > 1e-3 ? -vHeap / steep : vec2(side, 0.0);
    float wx = down.x * down.x;
    vec2 warp = (broad.rg - 0.5) * 22.0;
    vec2 qa = vec2(p.y, p.x * sign(down.x + 1e-4)) + warp;
    vec2 qb = vec2(p.x, p.y * sign(down.y + 1e-4)) + warp;
    // Along x and along z, blended only where the water runs down between the two.
    wx = smoothstep(0.3, 0.7, wx);
    float ropes = 0.0;
    float fine = 0.0;
    if (wx > 0.0) {
      ropes += textureGrad(uFoamTex, vec2(qa.x / 21.0, qa.y / 58.0 - t * 0.11), foot * vec2(0.048, 0.0), foot * vec2(0.0, 0.017)).r * wx;
      fine += textureGrad(uFoamTex, vec2(qa.x / 6.0, qa.y / 15.0 - t * 0.38) + 0.3, foot * vec2(0.166, 0.0), foot * vec2(0.0, 0.066)).r * wx;
    }
    if (wx < 1.0) {
      ropes += textureGrad(uFoamTex, vec2(qb.x / 21.0, qb.y / 58.0 - t * 0.11), foot * vec2(0.048, 0.0), foot * vec2(0.0, 0.017)).r * (1.0 - wx);
      fine += textureGrad(uFoamTex, vec2(qb.x / 6.0, qb.y / 15.0 - t * 0.38) + 0.3, foot * vec2(0.166, 0.0), foot * vec2(0.0, 0.066)).r * (1.0 - wx);
    }
    float body = texture2D(uNoiseTex, vec2(p.y * 0.006, p.x * 0.003 - side * t * 0.004)).b;
    churn = smoothstep(0.05, 0.5, steep) * smoothstep(0.0, 0.05, rk);
    float run = churn * smoothstep(0.38, 0.68, body + 0.22 * steep) * 0.62;
    float toe = smoothstep(0.004, 0.05, rk) * (1.0 - smoothstep(0.07, 0.25, rk)) * 0.5;
    float white = max(max(run, toe), smoothstep(0.8, 1.0, rk) * 0.32);
    float mixLace = ropes * 0.5 + fine * 0.5;
    lace = mix(lace, mixLace, smoothstep(0.02, 0.2, steep));
    amount = max(amount, white);
    // The heap is never smooth: broad facets, and small ones upon them.
    g += ((texture2D(uWaterTex, p * 0.021 + vec2(t * 0.006, -t * 0.004)).rg - 0.5) * 0.5 + (texture2D(uWaterTex, p * 0.083 - t * 0.011).rg - 0.5) * 0.32) * smoothstep(0.05, 0.5, rk) * (1.0 - smoothstep(2.0, 9.0, foot));
    // Lumps and hollows of running water.
    vec2 r = texture2D(uWaterTex, vec2(qa.x / 17.0, qa.y / 34.0 - t * 0.17)).rg - 0.5;
    g -= vec2(r.y * down.x, r.x) * 0.9 * churn * (1.0 - smoothstep(1.5, 6.0, foot));
  }
  amount = max(amount, clamp(vFoam, 0.0, 1.0) * (0.55 + 0.6 * broad.a));
  amount = max(amount, edgeFoam);
  float foam = foamCover(amount, lace) * (1.0 - smoothstep(900.0, 2600.0, dist) * 0.7);
  // In the thick of it the sea is white from end to end, and only its lumps show.
  float thick = smoothstep(0.62, 1.35, vFoam + (broad.r - 0.5) * 0.9);
  float cells = texture2D(uWaterTex, p * 0.034 + (broad.gb - 0.5) * 0.7 - t * 0.004).b * 0.5 + lace * 0.5;
  foam = max(foam, thick * smoothstep(mix(0.62, 0.16, thick), mix(0.86, 0.46, thick), cells));

  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));

  // --- Optics -----------------------------------------------------------------------------
  // Fresnel decides how much of the sky is mirrored; what is not reflected enters the water and
  // is absorbed along the (slanted) path to the sea bed. Output is premultiplied: the sea bed
  // drawn underneath shows through only where light really gets through.
  float cosV = clamp(dot(N, V), 0.0, 1.0);
  float F = 0.02 + 0.98 * pow(1.0 - cosV, 5.0);
  // Far away many small waves share a pixel: together they mirror less at grazing angles.
  F *= mix(1.0, 0.6, smoothstep(60.0, 1500.0, dist) * (0.4 + 0.6 * smoothstep(0.2, 0.7, uWind.z)));
  F *= 1.0 - 0.45 * churn;
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.02;
  // Clouds are looked up only where enough of them would be seen.
  vec3 refl = skyColor(R, uQuality > 0.4 && F > 0.045 ? 1.0 : 0.0);
  float path = depth / max(V.y, 0.16);
  // Red goes first, then green: shallows are turquoise, the deep is blue.
  vec3 through = exp(-path * vec3(0.42, 0.13, 0.12));
  vec3 bodyShallow = vec3(0.03, 0.2, 0.18);
  vec3 bodyDeep = vec3(0.005, 0.046, 0.068);
  vec3 body = mix(bodyShallow, bodyDeep, 1.0 - exp(-depth * 0.09)) * (0.86 + 0.28 * broad.b);
  // Air beaten into the water turns it paler and greener; so does a storm.
  body = mix(body, vec3(0.05, 0.155, 0.15), clamp(churn * 0.55 + rk * 0.25, 0.0, 0.8));
  // A steep slope is thin water with light behind it, like the faces of the passage.
  body = mix(body, vec3(0.035, 0.2, 0.185), smoothstep(0.45, 1.5, steep) * 0.75);
  body = mix(body, vec3(0.075, 0.115, 0.112), uStorm * 0.75);
  // Where the two sides have met, the sea is full of air: pale, and white in the thick of it.
  body = mix(body, vec3(0.17, 0.3, 0.28), clamp(vFoam - 0.12, 0.0, 1.0) * (0.35 + 0.5 * broad.r));
  body *= light;
  // Light carried through the thin tops of the waves and over the crest of the heap.
  float back = pow(clamp(dot(-V, L) * 0.5 + 0.5, 0.0, 1.0), 4.0) * smoothstep(-0.05, 0.1, L.y);
  body += vec3(0.03, 0.2, 0.17) * back * sunK * (clamp(w.z * 1.6, 0.0, 0.5) + rk * rk * 0.16);
  float gone = 1.0 - (through.r + through.g + through.b) / 3.0;
  vec3 col = refl * F + body * (1.0 - F) * (1.0 - through);
  float alpha = 1.0 - (1.0 - F) * (1.0 - gone);

  // Sun and moon glitter: a broad, broken path of light.
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float e = mix(620.0, 110.0, smoothstep(10.0, 900.0, dist));
  float spec = pow(ndh, e) * (e + 8.0) / 170.0 + pow(ndh, 30.0) * 0.035;
  // On the slopes of the raised water, and over the shallows, the sun breaks into points instead of one blinding patch.
  float broken = mix(1.0, 0.1 + 0.9 * smoothstep(0.52, 0.74, texture2D(uWaterTex, p * 0.21 + t * vec2(0.03, -0.05)).b), max(smoothstep(0.03, 0.2, steep), 1.0 - smoothstep(0.4, 5.0, depth)));
  col += uLightColor * min(spec, 3.2) * broken * smoothstep(-0.02, 0.05, L.y) * (1.0 - uStorm * 0.85) * (1.0 - foam);

  // Foam, shaded by the slope it lies on.
  float ndl = max(dot(N, L), 0.0);
  vec3 foamCol = vec3(0.82, 0.86, 0.86) * (uAmbientSky * 0.62 + uLightColor * (0.06 + 0.24 * ndl)) * (0.62 + 0.38 * lace);
  float fa = foam * 0.9;
  col = mix(col, foamCol, fa);
  alpha = mix(alpha, 1.0, fa);

  // Feather the very edge of the water against the sand.
  float edgeK = smoothstep(-0.03, 0.06, vDepth);
  col *= edgeK;
  alpha *= edgeK;

  // Haze (the sea bed underneath has its own).
  vec4 haze = hazeAt(vWorld);
  float cover = clamp(mix(alpha, 1.0, haze.a), 0.0, 1.0);
  gl_FragColor = vec4(mix(col, haze.rgb, haze.a) / max(cover, 1e-3), 1.0);
  ${GLSL_OUTPUT}
  gl_FragColor = vec4(gl_FragColor.rgb * cover, cover);
}
`;

/** The sea surface: one static adaptive grid, fine near the passage and shores. */
export class Ocean {
  readonly mesh = new THREE.Group();
  private readonly material: THREE.ShaderMaterial;

  constructor(shared: SharedUniforms, quality: QualityProfile) {
    this.material = new THREE.ShaderMaterial({
      name: 'Ocean',
      uniforms: { ...shared },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: true,
      premultipliedAlpha: true,
    });
    this.mesh.name = 'Ocean';
    this.build(quality);
  }

  /** One mesh per square of the sea, so that squares out of view cost nothing. */
  private build(q: QualityProfile): void {
    for (const geometry of Ocean.buildGeometry(q)) {
      const tile = new THREE.Mesh(geometry, this.material);
      tile.name = 'Ocean';
      tile.renderOrder = 10;
      tile.userData.hotspot = 'sea';
      this.mesh.add(tile);
    }
  }

  static buildGeometry(q: QualityProfile): THREE.BufferGeometry[] {
    const sp = q.waterSpacing;
    const L = PASSAGE_LENGTH;
    // x: fine across the passage, its walls and the heaped water beside it (the centre-line bows by up to CORRIDOR_BEND).
    const xs = buildAxisRegions([[-210, 280, 3 * sp], [920, 1010, 4 * sp]], 1.045, -WORLD_HALF_EXTENT, WORLD_HALF_EXTENT);
    const zs = buildAxisRegions(
      [
        [-(L + 120), -(L - 320), 3 * sp],
        [-(L - 320), -320, 7.5 * sp],
        [-320, 120, 3 * sp],
      ],
      1.06,
      -(L + WORLD_HALF_EXTENT),
      WORLD_HALF_EXTENT,
    );
    const nx = xs.length;
    const nz = zs.length;
    const positions = new Float32Array(nx * nz * 3);
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = (j * nx + i) * 3;
        positions[k] = xs[i];
        positions[k + 1] = 0;
        positions[k + 2] = zs[j];
      }
    }
    const position = new THREE.BufferAttribute(positions, 3);
    // Squares well inland lie under the ground for good.
    const buried = new Uint8Array(nx * nz);
    zs.forEach((z, j) => {
      if (z < 40 && z > -(L + 40)) return;
      xs.forEach((x, i) => {
        if (terrainHeight(x, z) > 7) buried[j * nx + i] = 1;
      });
    });
    const tiles: THREE.BufferGeometry[] = [];
    const cx = 5;
    const cz = 11;
    for (let bj = 0; bj < cz; bj++) {
      for (let bi = 0; bi < cx; bi++) {
        const [i0, i1] = [Math.floor((bi * (nx - 1)) / cx), Math.floor(((bi + 1) * (nx - 1)) / cx)];
        const [j0, j1] = [Math.floor((bj * (nz - 1)) / cz), Math.floor(((bj + 1) * (nz - 1)) / cz)];
        const index: number[] = [];
        for (let j = j0; j < j1; j++) {
          for (let i = i0; i < i1; i++) {
            const k = j * nx + i;
            if (buried[k] && buried[k + 1] && buried[k + nx] && buried[k + nx + 1]) continue;
            index.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
          }
        }
        if (!index.length) continue;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', position);
        geo.setIndex(new THREE.BufferAttribute(new Uint32Array(index), 1));
        // The shader raises the water by at most this much.
        geo.boundingBox = new THREE.Box3(new THREE.Vector3(xs[i0], -8, zs[j0]), new THREE.Vector3(xs[i1], WALL_HEIGHT * 1.9, zs[j1]));
        geo.boundingSphere = geo.boundingBox.getBoundingSphere(new THREE.Sphere());
        tiles.push(geo);
      }
    }
    return tiles;
  }

  setQuality(q: QualityProfile): void {
    this.clear();
    this.build(q);
  }

  private clear(): void {
    for (const tile of [...this.mesh.children]) {
      (tile as THREE.Mesh).geometry.dispose();
      tile.removeFromParent();
    }
  }

  dispose(): void {
    this.clear();
    this.material.dispose();
  }
}
