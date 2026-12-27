import * as THREE from 'three';
import type { QualityProfile } from '../../core/types';
import { PASSAGE_LENGTH, WATER_EDGE_S } from '../layout';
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
import { GLSL_WAVES } from './waves';

/**
 * The two sheer faces of parted water on either side of the passage.
 *
 * The Quran says each part was "as a mountain vast" (26:63). The height, shape,
 * motion and look of these faces are ARTISTIC choices: cliffs of deep, clear
 * water with an uneven crest, bays and spurs like a mountainside, light coming
 * through from above, veils of white water running down from the crest and a
 * boiling foot.
 *
 * Geometry: each wall is a strip parameterised by (s, v, side), stored in the
 * position attribute (x = s, y = v, z = side). The vertex shader builds the
 * shape from the live sea state, so opening and closing need no CPU work.
 */

/** Slow, broad bulging of a face. q = (along-wall metres, height metres). */
const GLSL_TURB = /* glsl */ `
float wallTurb(vec2 q, float t) {
  vec2 w = vec2(vnoise3(vec3(q * 0.035, t * 0.22)), vnoise3(vec3(q.yx * 0.05 + 5.2, t * 0.2))) - 0.5;
  float big = vnoise3(vec3(q.x * 0.06 + w.x * 2.0, q.y * 0.034 + t * 0.55 + w.y * 1.6, t * 0.22));
  return big * 0.72 + vnoise3(vec3(q.x * 0.15, q.y * 0.075 + t * 1.1, t * 0.5)) * 0.28;
}
`;

const WALL_FN = /* glsl */ `
/** Wall point at along-coordinate s, height parameter v (0 floor .. 1 crest). */
vec3 wallPoint(float s, float v, float side) {
  // Heights and widths come from the full-height part of the passage, so the walls
  // stand at full height right up to the end cliffs.
  float sP = s;
  // 0 at the ends of the walls (where they meet the end faces), 1 from 30 m inside.
  float endK = smoothstep(WATER_EDGE_S, WATER_EDGE_S + 30.0, min(sP, PASSAGE_LENGTH - sP));
  s = clamp(s, WATER_EDGE_S + SHORE_RAMP + 0.05, PASSAGE_LENGTH - WATER_EDGE_S - SHORE_RAMP - 0.05);
  float o = seaOpen(s);
  float c = seaClose(s);
  float W0 = PASSAGE_HALF_WIDTH * o;
  float bay = wallBay(sP, side);
  float rollK = min(bay / CREST_ROLL, 1.0);
  bay -= CREST_ROLL * rollK;
  float bottomX = W0 * (1.0 - c) + bay;
  // While closing, the crest leads: it curls inwards and meets the other side first.
  float topX = crestHalfWidth(s) + bay;
  float floorY = passageFloorY(s) - 2.5;
  float topY = heapHeight(s, side, corridorHalfWidth(s) + bay + CREST_ROLL * rollK) + 0.25;
  topY += crestHeave(sP, side);
  float y = mix(floorY, topY, v);
  float x = mix(bottomX, topX, smoothstep(0.0, 1.0, v));
  // The crest rolls back into the heaped water behind it.
  float yr = clamp((y - (topY - 9.0)) / 9.0, 0.0, 1.0);
  x += CREST_ROLL * rollK * (1.0 - sqrt(max(1.0 - yr * yr, 0.0)));
  // Churning foot spreading a little into the passage.
  float up = max(y - floorY - 2.0, 0.0);
  x -= (2.2 + 2.0 * vnoise(vec2(s * 0.12 + side * 9.0, uTime * 0.7))) * exp(-up * 0.55) * o * (1.0 - c) * endK;
  // Heaving: broad bulges in and out of the face, and upright folds like the ribs of a cliff.
  float sv = smoothstep(0.0, 0.08, v) * (1.0 - smoothstep(0.9, 1.0, v));
  float heave = (wallTurb(vec2(s + side * 41.0, y), uTime) - 0.5) * 6.0;
  heave += (vnoise(vec2(s * 0.085 + side * 13.0 + y * 0.012, uTime * 0.1)) - 0.5) * 4.2;
  x += heave * sv * o * (1.0 - c) * endK;
  // Collapse to an invisible line where the sea is not parted.
  float alive = step(0.0008, o * (1.0 - c * c * c));
  y = mix(floorY, y, alive);
  x = mix(0.0, x, alive);
  return vec3(corridorCenterX(sP) + side * x, y, -sP);
}
`;

const VERT = /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SEA}
${GLSL_TURB}
${WALL_FN}
varying vec3 vWorld;
varying vec3 vNormal;
varying float vS;
varying float vSide;
varying float vTop;
varying float vFloor;
varying float vU;
varying float vInside;
varying vec3 vAlong;
void main() {
  float s = position.x;
  float v = position.y;
  float side = position.z;
  vec3 P = wallPoint(s, v, side);
  vec3 Ps1 = wallPoint(s + 1.2, v, side);
  vec3 Pv1 = wallPoint(s, min(v + 0.012, 1.0), side);
  vec3 Pv0 = wallPoint(s, max(v - 0.012, 0.0), side);
  vec3 N = cross(Ps1 - P, Pv1 - Pv0);
  N = length(N) > 1e-6 ? normalize(N) * -side : vec3(-side, 0.0, 0.0);
  vNormal = N;
  vWorld = P;
  float sH = clamp(s, WATER_EDGE_S + SHORE_RAMP + 0.05, PASSAGE_LENGTH - WATER_EDGE_S - SHORE_RAMP - 0.05);
  vS = sH;
  vSide = side;
  vTop = wallTopY(sH) * crestShape(sH, side);
  vFloor = passageFloorY(s);
  vU = s + side * 41.0;
  vInside = smoothstep(WATER_EDGE_S, WATER_EDGE_S + 24.0, min(s, PASSAGE_LENGTH - s));
  vAlong = vec3(0.0, 0.0, -1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`;

/**
 * Sheer faces where the parted water ends near each shore, facing the beach.
 * position = (u across the heaped water 0..1, v height 0..1, 0); aCap = (side, end):
 * end = +1 at the departure shore, -1 at the far shore.
 */
const VERT_CAP = /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SEA}
${GLSL_TURB}
${WALL_FN}
attribute vec2 aCap;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vS;
varying float vSide;
varying float vTop;
varying float vFloor;
varying float vU;
varying float vInside;
varying vec3 vAlong;

/**
 * Outline of an end, in (lateral distance from the passage centre, depth d into the sea
 * from the face's base line). u = 0 is the end of the passage wall at d = END_ROUND;
 * the outline turns through a quarter circle of radius END_ROUND to d = 0, then runs
 * straight out across the heaped water.
 */
void capOutline(float u, float W, out float lat, out float d, out float cT, out float sT, out float arcLen) {
  float span = RIDGE_PLATEAU + RIDGE_FALLOFF;
  float R = END_ROUND;
  float arc = 1.5707963 * R;
  float total = arc + span - R;
  float uA = arc / total;
  float th = 1.5707963 * clamp(u / uA, 0.0, 1.0);
  cT = cos(th);
  sT = sin(th);
  lat = W + R - R * cT + max(u - uA, 0.0) * total;
  d = R - R * sT;
  arcLen = u * total;
}

vec3 capPoint(float u, float v, float side, float endDir, out float top, out float floorY) {
  float sWeld = endDir > 0.0 ? WATER_EDGE_S : PASSAGE_LENGTH - WATER_EDGE_S;
  float sBase = sWeld - endDir * END_ROUND;
  float sIn = sWeld + endDir * (SHORE_RAMP + 2.0);
  float o = seaOpen(sIn);
  float c = seaClose(sIn);
  float lat;
  float d;
  float cT;
  float sT;
  float arcLen;
  capOutline(u, corridorHalfWidth(sIn), lat, d, cT, sT, arcLen);
  // As the sea closes the face leans back over the slope behind it and is soon swallowed by it:
  // from then on the surface of the sea itself runs down to the beach.
  float slump = slumpLength(sWeld);
  top = heapHeight(sIn + endDir * slump, side, lat) * (1.0 - 0.75 * smoothstep(5.0, 26.0, slump));
  // Where the heap runs out the face ends below the surface.
  top += mix(-4.5, 0.6, smoothstep(0.5, 8.0, top));
  float sPt = sBase + endDir * d;
  float cx = corridorCenterX(sPt);
  floorY = min(terrainHeightTex(vec2(cx + side * lat, -sPt)), 0.0) - 1.2;
  // Weld the start of the outline to the end of the passage wall (same function, same points).
  vec3 Wend = wallPoint(sWeld, v, side);
  float weld = 1.0 - smoothstep(0.0, 0.035, u);
  floorY = mix(floorY, passageFloorY(sIn) - 2.5, weld);
  float y = mix(floorY, top, v);
  lat = mix(lat, side * (Wend.x - cx), weld);
  y = mix(y, Wend.y, weld);
  // The crest rolls over and back into the sea (towards the heaped water behind), so the
  // top meets the raised sea surface instead of ending in a knife edge.
  float Bv = min(END_ROUND, 0.6 * max(top - floorY, 0.0));
  float yr = clamp((y - (top - Bv)) / max(Bv, 1e-3), 0.0, 1.0);
  float roll = 1.0 - sqrt(max(1.0 - yr * yr, 0.0));
  d += roll * (END_ROUND + 0.8 + slump) * sT;
  // Heave: spurs and bulges out of the face (never back into the water behind it).
  float heave = clamp((wallTurb(vec2(arcLen, y), uTime) - 0.35) * 5.0, 0.0, 3.0);
  heave += vnoise(vec2(arcLen * 0.045 + side * 3.0 + endDir * 7.0, uTime * 0.06)) * 7.0;
  float away = smoothstep(0.02, 0.12, u);
  float sv = (1.0 - smoothstep(0.7, 0.97, v)) * away;
  heave *= sv * o * (1.0 - c);
  lat -= heave * cT;
  d -= heave * sT;
  float alive = step(0.5, top - 0.6);
  // Where there is no heap the face stays buried in the ground.
  y = mix(floorY - 30.0, y, alive);
  return vec3(cx + side * lat, y, -(sBase + endDir * d));
}

void main() {
  float u = position.x;
  float v = position.y;
  float side = aCap.x;
  float endDir = aCap.y;
  float top;
  float floorY;
  float t2;
  float f2;
  vec3 P = capPoint(u, v, side, endDir, top, floorY);
  vec3 Pu = capPoint(min(u + 0.004, 1.0), v, side, endDir, t2, f2);
  vec3 Pu0 = capPoint(max(u - 0.004, 0.0), v, side, endDir, t2, f2);
  vec3 Pv = capPoint(u, min(v + 0.008, 1.0), side, endDir, t2, f2);
  vec3 Pv0 = capPoint(u, max(v - 0.008, 0.0), side, endDir, t2, f2);
  float lat;
  float d;
  float cT;
  float sT;
  float arcLen;
  float sWeld = endDir > 0.0 ? WATER_EDGE_S : PASSAGE_LENGTH - WATER_EDGE_S;
  float sIn = sWeld + endDir * (SHORE_RAMP + 2.0);
  capOutline(u, corridorHalfWidth(sIn), lat, d, cT, sT, arcLen);
  // Outward direction of the outline (towards the beach and the passage) in world space.
  vec3 outward = vec3(-side * cT, 0.0, endDir * sT);
  vec3 N = cross(Pu - Pu0, Pv - Pv0);
  N = length(N) > 1e-6 ? normalize(N) : outward;
  if (dot(N, outward) < 0.0) N = -N;
  vNormal = N;
  vWorld = P;
  vS = sIn;
  vSide = side;
  vTop = top;
  vFloor = floorY + 1.2;
  // Texture coordinate and flow direction continue seamlessly from the passage wall.
  vU = sWeld + side * 41.0 - endDir * arcLen;
  vAlong = -endDir * vec3(side * sT, 0.0, endDir * cT);
  vInside = 0.0;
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
${GLSL_WAVES}
varying vec3 vWorld;
varying vec3 vNormal;
varying float vS;
varying float vSide;
varying float vTop;
varying float vFloor;
varying float vU;
varying float vInside; // 1 between the two faces, 0 on the ends that look at the beach
varying vec3 vAlong;
uniform float uCalmFlow;

void main() {
  vec3 toCam = uCameraPos - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 1e-3);
  vec3 N0 = normalize(vNormal);
  bool outer = dot(N0, V) < 0.0;
  if (outer) N0 = -N0;

  float y = vWorld.y;
  float belowCrest = max(vTop - y, 0.0);
  float aboveFloor = max(y - vFloor, 0.0);
  vec3 L = normalize(uLightDir);
  float sunK = luminance3(uLightColor);
  float c = seaClose(vS);
  float t = uTime * (1.0 - 0.6 * uCalmFlow);
  vec2 q = vec2(vU, y);
  float foot = max(length(fwidth(q)), 1e-4);
  float near = 1.0 - smoothstep(25.0, 150.0, dist);

  // --- White water -------------------------------------------------------------------
  // Veils run down from the crest, long in some places and short in others, drawn out into
  // threads as they fall; between them the water is clear.
  vec4 broad = texture2D(uNoiseTex, vec2(q.x * 0.0092, q.y * 0.0031 + t * 0.004));
  vec4 bend = texture2D(uNoiseTex, vec2(q.x * 0.021 + 0.4, q.y * 0.012 + t * 0.013));
  vec2 qf = q + vec2((bend.r - 0.5) * 9.0, 0.0);
  float threads = texture2D(uFoamTex, vec2(qf.x / 34.0, qf.y / 95.0 + t * 0.085)).b * 0.55 + texture2D(uFoamTex, vec2(qf.x / 12.0 + 0.37, qf.y / 44.0 + t * 0.19)).b * 0.45;
  float laceA = texture2D(uFoamTex, vec2(qf.x / 15.0, qf.y / 41.0 + t * 0.17)).r;
  float laceB = texture2D(uFoamTex, vec2(qf.x / 4.4 + 0.71, qf.y / 11.0 + t * 0.55)).r;
  float pattern = threads * 0.5 + laceA * 0.27 + mix(0.4, laceB, near) * 0.23;
  // The ends, open to the beach, are torn into falling water almost from top to bottom.
  float reach = mix(2.5, 30.0, smoothstep(0.42, 0.74, broad.r)) + (1.0 - vInside) * (7.0 + 26.0 * smoothstep(0.35, 0.62, broad.g));
  float veil = exp(-belowCrest / reach);
  float footH = 1.6 + 6.0 * bend.g * bend.g;
  float boil = 1.0 - smoothstep(0.0, footH * 1.6, aboveFloor);
  // Where the water beats against the ground the foam churns every way instead of falling in threads.
  float churn = texture2D(uWaterTex, vec2(q.x / 9.5 + bend.r, q.y / 7.0 - t * 0.09)).b * 0.55 + texture2D(uWaterTex, vec2(q.x / 3.1 - t * 0.05, q.y / 2.6 + t * 0.16)).b * 0.45;
  pattern = mix(pattern, churn * 1.08, smoothstep(0.1, 0.7, boil));
  // The falling faces break up into broad patches of white water.
  float burst = texture2D(uWaterTex, vec2(q.x / 31.0 + bend.r * 0.6, q.y / 24.0 + t * 0.06)).b * 0.68 + churn * 0.32;
  pattern = mix(pattern, burst, smoothstep(0.1, 0.6, c));
  float amount = max(veil * (0.62 + 0.4 * broad.b), boil * 0.95);
  amount = max(amount, smoothstep(0.5, 0.75, broad.g) * 0.36);
  amount = clamp(max(amount, c * 0.9), 0.0, 1.0);
  float edge = mix(0.84, 0.16, amount);
  float white = smoothstep(edge, edge + 0.3, pattern) * smoothstep(0.02, 0.2, amount);
  // The crest of an end lies back into the sea and looks like it; when the sea swallows the end
  // it tears into lace.
  float lying = 0.0;
  if (vInside < 0.01) {
    lying = smoothstep(0.2, 0.75, N0.y);
    white *= 1.0 - 0.75 * lying;
    float torn = smoothstep(3.0, 24.0, slumpLength(vS));
    if (torn > 0.0) {
      if (burst < 0.12 + torn * 0.75) discard;
      white = max(white, smoothstep(0.0, 0.25, torn) * smoothstep(0.35, 0.0, burst - 0.12 - torn * 0.75));
    }
  }
  // Air beaten into the water around the foam turns it milky.
  float aer = smoothstep(edge - 0.3, edge + 0.12, pattern) * (1.0 - white) * smoothstep(0.1, 0.6, amount);

  // --- Relief ------------------------------------------------------------------------
  vec2 r1 = texture2D(uWaterTex, vec2(q.x / 26.0, q.y / 44.0 + t * 0.05)).rg - 0.5;
  vec2 r2 = texture2D(uWaterTex, vec2(q.x / 8.5 + 0.2, q.y / 17.0 + t * 0.21)).rg - 0.5;
  vec2 r3 = texture2D(uWaterTex, vec2(q.x / 2.6 + 0.5, q.y / 5.0 + t * 0.7)).rg - 0.5;
  // Broad folds, as in a hanging curtain, so that even from afar the face never looks smooth.
  vec2 r0 = texture2D(uWaterTex, vec2(q.x / 83.0 + 0.11, q.y / 210.0 + t * 0.012)).rg - 0.5;
  vec2 slope = r0 * vec2(2.6, 0.7) * (1.6 - 0.6 * vInside) + r1 * 1.5 * (1.0 - smoothstep(2.0, 9.0, foot)) + r2 * 1.0 * (1.0 - smoothstep(0.7, 3.0, foot)) + r3 * 0.7 * near;
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 along = normalize(vAlong - N0 * dot(vAlong, N0));
  vec3 N = normalize(N0 + along * slope.x + up * slope.y);

  // --- Light -------------------------------------------------------------------------
  float vis = wallShadow(vWorld + N0 * 1.0, L);
  float lightAbove = smoothstep(-0.05, 0.1, L.y);
  float backlit = pow(max(dot(-V, L), 0.0), 2.5) * lightAbove;
  float ndl = max(dot(N, L), 0.0);
  float wrap = max(dot(N, L) * 0.5 + 0.5, 0.0);
  vec3 sky = uAmbientSky;
  // Between the faces less of the sky is seen, the deeper the less.
  float open = mix(1.0, clamp(1.0 - 0.6 * belowCrest / (belowCrest + 60.0), 0.0, 1.0), vInside);

  // Clear water: bright turquoise where it is thin at the crest, blue-green below, dark at the foot.
  float top = exp(-belowCrest / 11.0);
  float mid = exp(-belowCrest / 46.0);
  vec3 tint = mix(vec3(0.004, 0.026, 0.036), vec3(0.016, 0.115, 0.125), mid);
  tint = mix(tint, vec3(0.06, 0.29, 0.26), top * 0.75);
  tint = mix(tint, vec3(0.012, 0.075, 0.082), lying * 0.85);
  vec3 water = tint * (sky * 0.95 * open + uLightColor * (0.1 + 0.14 * ndl * vis) + 0.02);
  // Shafts of daylight sinking into the water from above, and slow clouds of bubbles inside it.
  vec3 ray = -V;
  float cosIn = max(dot(ray, -N0), 0.3);
  vec3 in1 = vWorld + ray * (5.0 / cosIn);
  float u1 = dot(in1, vAlong) + vSide * 41.0;
  float shaft = texture2D(uNoiseTex, vec2((u1 + in1.y * 0.22) * 0.0135 + t * 0.0012, 0.37 + t * 0.002)).r;
  shaft = smoothstep(0.5, 0.78, shaft) * exp(-belowCrest / 38.0) * (1.0 - lying);
  float cloud = smoothstep(0.52, 0.82, texture2D(uNoiseTex, vec2(u1 * 0.017, in1.y * 0.012 + t * 0.008)).g) * exp(-belowCrest / 60.0);
  float day = clamp(luminance3(sky) * 0.7 + sunK * 0.2, 0.0, 1.4);
  water += vec3(0.05, 0.26, 0.23) * (shaft * 0.5 + cloud * 0.22) * day;
  // Sun behind the water shines through its upper part.
  water += vec3(0.05, 0.3, 0.24) * uLightColor * backlit * (0.4 * top + 0.16 * mid);

  // Aerated water and foam.
  vec3 milky = vec3(0.2, 0.42, 0.4) * (sky * 0.75 * open + uLightColor * 0.16 * wrap * mix(1.0, vis, 0.7) + 0.02);
  vec3 foamC = vec3(0.86, 0.9, 0.9) * (sky * 0.8 * open * (0.7 + 0.3 * N.y) + uLightColor * (0.27 * ndl * vis + 0.035) + 0.015);
  foamC += vec3(0.4, 0.75, 0.68) * uLightColor * backlit * 0.12;
  foamC *= 0.7 + 0.3 * smoothstep(0.35, 0.85, pattern);
  vec3 col = mix(water, milky, aer * 0.6);
  col = mix(col, foamC, white * 0.88);

  // The wet face mirrors what stands before it: the opposite face, and the sky above it.
  vec3 R = reflect(-V, N);
  float rise = y + R.y / max(length(R.xz), 0.05) * PASSAGE_HALF_WIDTH * 2.0;
  float seesSky = mix(smoothstep(-0.06, 0.06, R.y), smoothstep(vTop - 12.0, vTop + 14.0, rise), vInside);
  vec3 low = mix(vec3(0.3, 0.24, 0.17) * (sky * 0.7 + uLightColor * 0.12), vec3(0.012, 0.085, 0.09) * (sky + uLightColor * 0.1), vInside);
  R.y = abs(R.y) + 0.02;
  vec3 mirror = mix(low, skyColor(R, uQuality > 0.4 ? 1.0 : 0.0), seesSky);
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  float clear = (1.0 - white) * (1.0 - 0.6 * aer);
  col = mix(col, mirror, min(F, 0.75) * 0.8 * clear);
  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  col += uLightColor * (pow(ndh, 260.0) * 1.1 + pow(ndh, 40.0) * 0.05) * vis * lightAbove * clear;

  if (outer) col *= 0.75;
  gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
  ${GLSL_OUTPUT}
}
`;

export class WaterWalls {
  readonly mesh: THREE.Mesh;
  /** Sheer faces where the parted water ends near each shore. */
  readonly caps: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private readonly capMaterial: THREE.ShaderMaterial;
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

    this.capMaterial = new THREE.ShaderMaterial({
      name: 'WaterWallCaps',
      uniforms: { ...shared, uCalmFlow: this.calmFlow },
      vertexShader: VERT_CAP,
      fragmentShader: FRAG,
      side: THREE.DoubleSide,
    });
    this.caps = new THREE.Mesh(WaterWalls.buildCapGeometry(quality), this.capMaterial);
    this.caps.name = 'WaterWallCaps';
    this.caps.renderOrder = 0;
    this.caps.frustumCulled = false;
    this.caps.userData.hotspot = 'waterWalls';
  }

  static buildCapGeometry(q: QualityProfile): THREE.BufferGeometry {
    const cols = Math.max(16, Math.round(84 / q.wallSpacing));
    const rows = Math.max(16, Math.round(40 / q.wallSpacing));
    const positions: number[] = [];
    const caps: number[] = [];
    const index: number[] = [];
    let base = 0;
    for (const endDir of [1, -1]) {
      for (const side of [-1, 1]) {
        for (let i = 0; i <= cols; i++) {
          // Denser columns near the passage, where the water is tallest.
          const u = Math.pow(i / cols, 1.3);
          for (let r = 0; r <= rows; r++) {
            positions.push(u, 0.5 - 0.5 * Math.cos((Math.PI * r) / rows), 0);
            caps.push(side, endDir);
          }
        }
        for (let i = 0; i < cols; i++) {
          for (let r = 0; r < rows; r++) {
            const a = base + i * (rows + 1) + r;
            const b = a + 1;
            const c = a + rows + 1;
            const d = c + 1;
            index.push(a, c, b, b, c, d);
          }
        }
        base += (cols + 1) * (rows + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aCap', new THREE.Float32BufferAttribute(caps, 2));
    geo.setIndex(index);
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -PASSAGE_LENGTH / 2), PASSAGE_LENGTH);
    return geo;
  }

  static buildGeometry(q: QualityProfile): THREE.BufferGeometry {
    const along = Math.max(240, Math.round(PASSAGE_LENGTH / (2.2 * q.wallSpacing)));
    const rows = Math.max(18, Math.round(52 / q.wallSpacing));
    // Denser rows near the floor and crest, where the foam detail is.
    const vs: number[] = [];
    for (let r = 0; r <= rows; r++) {
      const u = r / rows;
      vs.push(0.5 - 0.5 * Math.cos(Math.PI * u));
    }
    const perSide = (along + 1) * (rows + 1);
    const positions = new Float32Array(perSide * 2 * 3);
    const index = new Uint32Array(along * rows * 6 * 2);
    let base = 0;
    let p = 0;
    for (const side of [-1, 1]) {
      for (let i = 0; i <= along; i++) {
        // The walls start and end exactly where the parted water stands (at full height).
        const s0 = WATER_EDGE_S;
        const s = s0 + ((PASSAGE_LENGTH - 2 * s0) * i) / along;
        for (let r = 0; r <= rows; r++) {
          const k = (base + i * (rows + 1) + r) * 3;
          positions[k] = s;
          positions[k + 1] = vs[r];
          positions[k + 2] = side;
        }
      }
      for (let i = 0; i < along; i++) {
        for (let r = 0; r < rows; r++) {
          const a = base + i * (rows + 1) + r;
          const b = a + 1;
          const c = a + rows + 1;
          const d = c + 1;
          index[p++] = a; index[p++] = c; index[p++] = b;
          index[p++] = b; index[p++] = c; index[p++] = d;
        }
      }
      base += perSide;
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
    const oldCaps = this.caps.geometry;
    this.caps.geometry = WaterWalls.buildCapGeometry(q);
    oldCaps.dispose();
  }

  set visible(v: boolean) {
    this.mesh.visible = v;
    this.caps.visible = v;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.caps.geometry.dispose();
    this.capMaterial.dispose();
  }
}
