import * as THREE from 'three';
import { clamp01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, HotspotId, QualityProfile, WorldSystem } from '../../core/types';
import {
  ANCHOR_LINES,
  BRIDGE,
  FRAME,
  FREE_ZONE,
  HUB,
  HUB_RADIUS,
  RETREAT_MOUTH,
  SPOKES,
  TEARS,
  distToSegment,
  frameRadius,
  insideFrame,
  spokeAngles,
  tearOpening,
  type Vec2,
} from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_WEB_MOTION } from '../webMath';

/** Kinds of thread, numbered as the shader's widthOf()/alphaOf() expect. */
export const ThreadKind = { Frame: 0, Radius: 1, Aux: 2, Capture: 3, Hub: 4, Signal: 5 } as const;
export type ThreadKind = (typeof ThreadKind)[keyof typeof ThreadKind];

type P3 = [number, number, number];

/** One step of the spinning: the spider goes from a to b, laying a thread of `kind` or just walking. */
interface Move {
  a: P3;
  b: P3;
  kind: ThreadKind | null;
  /** The spider stays at a while the thread drifts out to b (the bridge, carried on the breeze). */
  drift?: boolean;
  o0: number;
  o1: number;
}

interface Segment {
  a: P3;
  b: P3;
  kind: ThreadKind;
  t0: number;
  t1: number;
  /** Build progress at which the thread is taken away again (the temporary spiral); 2 = never. */
  removeAt: number;
}

/** Turns of the temporary (auxiliary) and of the sticky (capture) spiral. */
const AUX_TURNS = 7;
const CAPTURE_TURNS = 34;

/** Time weight per centimetre of each move: how long it takes, relative to the others. */
const WEIGHT: Record<ThreadKind | 'walk', number> = {
  walk: 0.45,
  [ThreadKind.Frame]: 1.0,
  [ThreadKind.Radius]: 0.75,
  [ThreadKind.Aux]: 0.5,
  [ThreadKind.Capture]: 0.33,
  [ThreadKind.Hub]: 1.6,
  [ThreadKind.Signal]: 0.7,
};

const at = (p: Vec2, z = 0): P3 => [p.x, p.y, z];
const polar = (r: number, theta: number): P3 => [HUB.x + Math.cos(theta) * r, HUB.y + Math.sin(theta) * r, 0];
const len3 = (a: P3, b: P3) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/** The outer edge of the sticky spiral along a direction. */
export function captureOuter(theta: number): number {
  return frameRadius(theta) * 0.93 - 0.6;
}

/**
 * Builds the spinning, step by step, in the order an orb weaver works: the
 * bridge carried on the breeze; the first spoke and the frame tied to the
 * anchors; the spokes out from the hub; the hub; a temporary spiral outwards;
 * the sticky spiral inwards (taking the temporary one away as it goes); and
 * last the signal thread to her retreat.
 */
function planSpinning(): { moves: Move[]; segments: Segment[] } {
  const moves: Move[] = [];
  const add = (a: P3, b: P3, kind: ThreadKind | null, drift = false) => moves.push({ a, b, kind, drift, o0: 0, o1: 0 });
  const hub = at(HUB);
  const F = FRAME.map((p) => at(p));

  // The bridge drifts across from the post to the twig, then she walks out along it.
  add(at(BRIDGE[0]), at(BRIDGE[1]), ThreadKind.Frame, true);
  add(at(BRIDGE[0]), F[0], null);
  // The first spoke, dropped from the bridge to the bottom corner: the "Y".
  add(F[0], hub, ThreadKind.Radius);
  add(hub, F[3], ThreadKind.Radius);
  // The frame and its moorings.
  const [, , lineTwigMid, lineStalk, linePostLow, linePost58] = ANCHOR_LINES;
  add(F[3], at(lineStalk[1]), ThreadKind.Frame);
  add(at(lineStalk[1]), F[3], null);
  add(F[3], F[2], ThreadKind.Frame);
  add(F[2], at(lineTwigMid[1]), ThreadKind.Frame);
  add(at(lineTwigMid[1]), F[2], null);
  add(F[2], F[1], ThreadKind.Frame);
  add(F[1], F[0], null);
  add(F[0], F[4], ThreadKind.Frame);
  add(F[4], at(linePostLow[1]), ThreadKind.Frame);
  add(at(linePostLow[1]), F[4], null);
  add(F[4], at(linePost58[1]), ThreadKind.Frame);
  add(at(linePost58[1]), F[4], null);
  add(F[4], F[3], ThreadKind.Frame);
  add(F[3], hub, null);

  // The spokes, alternating sides as orb weavers do, each walked out and back.
  const angles = spokeAngles();
  const order: number[] = [];
  for (let k = 0; k < SPOKES / 2; k++) order.push(k, k + SPOKES / 2);
  for (const i of order) {
    const end = polar(frameRadius(angles[i]), angles[i]);
    add(hub, end, ThreadKind.Radius);
    add(end, hub, null);
  }

  // The hub: a few small loops around the centre.
  const rng = createRng(29);
  let prev = polar(0.35, 0);
  for (let s = 1; s <= 54; s++) {
    const r = 0.35 + (HUB_RADIUS - 0.35) * (s / 54) + (rng() - 0.5) * 0.18;
    const p = polar(r, (s / 18) * Math.PI * 2 + (rng() - 0.5) * 0.2);
    add(prev, p, ThreadKind.Hub);
    prev = p;
  }

  // The temporary spiral, outwards from the free zone.
  const spiralPoint = (turn: number, i: number, inner: number, outerOf: (theta: number) => number, turns: number, outward: boolean): P3 => {
    const theta = angles[i];
    const s = (turn + i / SPOKES) / turns;
    const outer = outerOf(theta);
    const r = outward ? inner + (outer - inner) * s : inner + (outer - inner) * (1 - s);
    return polar(r, theta);
  };
  add(prev, spiralPoint(0, 0, FREE_ZONE + 0.8, (t) => captureOuter(t) * 0.9, AUX_TURNS, true), null);
  const auxStart = moves.length;
  prev = spiralPoint(0, 0, FREE_ZONE + 0.8, (t) => captureOuter(t) * 0.9, AUX_TURNS, true);
  for (let k = 0; k < AUX_TURNS; k++) {
    for (let i = k === 0 ? 1 : 0; i < SPOKES; i++) {
      const p = spiralPoint(k, i, FREE_ZONE + 0.8, (t) => captureOuter(t) * 0.9, AUX_TURNS, true);
      add(prev, p, ThreadKind.Aux);
      prev = p;
    }
  }
  const auxEnd = moves.length;

  // The sticky spiral, inwards from the edge to the free zone.
  const capPoint = (k: number, i: number): P3 => {
    const p = spiralPoint(k, i, FREE_ZONE, captureOuter, CAPTURE_TURNS, false);
    // A little irregularity, as in a real web.
    const j = (createRng(k * 97 + i * 7 + 3)() - 0.5) * 0.14;
    return [p[0] + Math.cos(angles[i]) * j, p[1] + Math.sin(angles[i]) * j, 0];
  };
  add(prev, capPoint(0, 0), null);
  const capStart = moves.length;
  prev = capPoint(0, 0);
  for (let k = 0; k < CAPTURE_TURNS; k++) {
    for (let i = k === 0 ? 1 : 0; i < SPOKES; i++) {
      const p = capPoint(k, i);
      add(prev, p, ThreadKind.Capture);
      prev = p;
    }
  }
  const capEnd = moves.length;

  // Back to the hub, then the signal thread to the retreat, and back to wait.
  add(prev, hub, null);
  const mouth: P3 = [RETREAT_MOUTH.x, RETREAT_MOUTH.y, RETREAT_MOUTH.z];
  add(hub, mouth, ThreadKind.Signal);
  add(mouth, hub, null);

  // Timing: each move takes a share of the whole proportional to its weighted length.
  const weights = moves.map((m) => (m.drift ? 70 : len3(m.a, m.b) * WEIGHT[m.kind ?? 'walk']));
  const total = weights.reduce((s, w) => s + w, 0);
  let acc = 0;
  moves.forEach((m, i) => {
    m.o0 = acc / total;
    acc += weights[i];
    m.o1 = acc / total;
  });

  const segments: Segment[] = [];
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    if (m.kind === null) continue;
    segments.push({ a: m.a, b: m.b, kind: m.kind, t0: m.o0, t1: m.o1, removeAt: 2 });
  }
  // The temporary spiral goes as the sticky one passes it: a turn of the temporary spiral at
  // radius r is taken away when the sticky spiral, at the same spoke, comes inside r.
  const capMoves = moves.slice(capStart, capEnd);
  for (let i = auxStart; i < auxEnd; i++) {
    const m = moves[i];
    const r = Math.hypot((m.a[0] + m.b[0]) / 2 - HUB.x, (m.a[1] + m.b[1]) / 2 - HUB.y);
    const theta = Math.atan2(m.b[1] - HUB.y, m.b[0] - HUB.x);
    let removeAt = capMoves[capMoves.length - 1].o1;
    for (const c of capMoves) {
      const cr = Math.hypot(c.b[0] - HUB.x, c.b[1] - HUB.y);
      const ct = Math.atan2(c.b[1] - HUB.y, c.b[0] - HUB.x);
      if (cr < r - 0.4 && Math.abs(Math.atan2(Math.sin(ct - theta), Math.cos(ct - theta))) < Math.PI / SPOKES + 0.01) {
        removeAt = c.o1;
        break;
      }
    }
    const seg = segments.find((s) => s.a === m.a && s.b === m.b);
    if (seg) seg.removeAt = removeAt;
  }
  return { moves, segments };
}

const VERT = /* glsl */ `
  ${GLSL_WEB_MOTION}
  attribute vec3 aA;
  attribute vec3 aB;
  attribute float aSide;
  attribute float aEnd;
  attribute vec3 aTime;
  attribute float aKind;
  attribute float aSeed;
  uniform vec2 uViewport;
  uniform float uNear;
  varying float vSide;
  varying float vOrder;
  varying vec3 vTime;
  varying float vKind;
  varying float vSeed;
  varying vec3 vWorld;
  varying vec3 vTangent;
  varying float vDist;

  float widthOf(float k) {
    if (k < 0.5) return 1.7;
    if (k < 1.5) return 1.3;
    if (k < 2.5) return 1.05;
    if (k < 3.5) return 1.05;
    if (k < 4.5) return 1.1;
    return 1.25;
  }

  void main() {
    vec3 A = aA + webOffset(aA.xy);
    vec3 B = aB + webOffset(aB.xy);
    vec4 vA = viewMatrix * vec4(A, 1.0);
    vec4 vB = viewMatrix * vec4(B, 1.0);
    // Clip the thread to the near plane so threads passing beside the camera stay correct.
    float nz = -uNear * 1.05;
    if (vA.z > nz && vB.z > nz) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    if (vA.z > nz) vA = mix(vB, vA, (vB.z - nz) / (vB.z - vA.z));
    if (vB.z > nz) vB = mix(vA, vB, (vA.z - nz) / (vA.z - vB.z));
    vec4 cA = projectionMatrix * vA;
    vec4 cB = projectionMatrix * vB;
    vec2 sA = cA.xy / cA.w * uViewport * 0.5;
    vec2 sB = cB.xy / cB.w * uViewport * 0.5;
    vec2 d = sB - sA;
    float l = length(d);
    vec2 dir = l > 1e-4 ? d / l : vec2(1.0, 0.0);
    vec2 n = vec2(-dir.y, dir.x);
    vec4 c = mix(cA, cB, aEnd);
    float w = widthOf(aKind);
    c.xy += n * aSide * w / (uViewport * 0.5) * c.w;
    // Extend a little along the thread so joints between segments have no gaps.
    c.xy += dir * (aEnd * 2.0 - 1.0) * 0.5 / (uViewport * 0.5) * c.w;
    gl_Position = c;
    vSide = aSide;
    vOrder = mix(aTime.x, aTime.y, aEnd);
    vTime = aTime;
    vKind = aKind;
    vSeed = aSeed;
    vWorld = mix(A, B, aEnd);
    vTangent = normalize(B - A);
    vDist = -mix(vA.z, vB.z, aEnd);
  }
`;

const FRAG = /* glsl */ `
  uniform float uBuild;
  uniform vec4 uTear0;
  uniform vec4 uTear1;
  uniform float uDew;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uNight;
  uniform vec3 uCameraPos;
  uniform float uHighlight;
  varying float vSide;
  varying float vOrder;
  varying vec3 vTime;
  varying float vKind;
  varying float vSeed;
  varying vec3 vWorld;
  varying vec3 vTangent;
  varying float vDist;

  float alphaOf(float k) {
    if (k < 0.5) return 0.9;
    if (k < 1.5) return 0.78;
    if (k < 2.5) return 0.55;
    if (k < 3.5) return 0.78;
    if (k < 4.5) return 0.72;
    return 0.72;
  }

  bool torn(vec4 tear) {
    if (tear.z <= 0.0) return false;
    // Each thread breaks at its own distance from the middle of the hole: a ragged edge.
    float r = tear.z * (0.72 + 0.56 * fract(vSeed * 7.31));
    return distance(vWorld.xy, tear.xy) < r;
  }

  void main() {
    if (vOrder > uBuild + 1e-5) discard;
    if (uBuild >= vTime.z) discard;
    if (vKind > 0.5 && vKind < 4.5 && (torn(uTear0) || torn(uTear1))) discard;
    float edge = 1.0 - smoothstep(0.35, 1.0, abs(vSide));
    vec3 T = normalize(vTangent);
    vec3 V = normalize(uCameraPos - vWorld);
    vec3 L = normalize(uSunDir);
    vec3 H = normalize(L + V);
    // A thin fibre: it glints where the thread lies across the half vector (Kajiya–Kay).
    float th = dot(T, H);
    float sinTH = sqrt(max(0.0, 1.0 - th * th));
    float spec = pow(sinTH, 90.0) * 2.4 + pow(sinTH, 14.0) * 0.18;
    float tl = dot(T, L);
    float diff = sqrt(max(0.0, 1.0 - tl * tl));
    vec3 silk = vec3(0.86, 0.87, 0.9);
    vec3 col = silk * (uSkyColor * 0.42 + uSunColor * diff * 0.35);
    // Diffraction colours along the glints of a sunlit web (subtle).
    vec3 rainbow = 0.5 + 0.5 * cos(6.2831 * (dot(T, V) * 2.6 + vec3(0.0, 0.33, 0.67)));
    col += uSunColor * spec * mix(vec3(1.0), rainbow, 0.35) * (1.0 - uNight * 0.8);
    col *= 1.0 + uDew * 0.35;
    col = mix(col, vec3(1.0, 0.86, 0.45), uHighlight * 0.35);
    // Threads are far thinner than a pixel: fade them with distance, but keep the glints.
    float cover = clamp(26.0 / max(vDist, 1.0), 0.14, 1.0);
    float a = alphaOf(vKind) * edge * clamp(cover + spec * 0.6 + uDew * 0.15, 0.0, 1.0);
    a *= 1.0 + uHighlight * 0.6;
    float f = 1.0 - exp(-pow(uFogDensity * vDist, 2.0));
    col = mix(col, uFogColor, f);
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const DEW_VERT = /* glsl */ `
  ${GLSL_WEB_MOTION}
  attribute vec3 aCenter;
  attribute vec2 aCorner;
  attribute float aSize;
  attribute vec2 aTime;
  attribute float aSeed;
  uniform float uDew;
  uniform vec2 uViewport;
  varying vec2 vUv;
  varying float vOrder;
  varying float vRemove;
  varying vec3 vWorld;
  varying float vDist;
  varying float vSeed;
  varying float vPx;
  void main() {
    vec3 c = aCenter + webOffset(aCenter.xy);
    // Hanging drops sit a little below their thread.
    float r = aSize * mix(0.22, 1.0, uDew);
    c.y -= r * 0.35;
    vec4 mv = viewMatrix * vec4(c, 1.0);
    // At least about a pixel across, so that distant drops sparkle instead of vanishing.
    float px = r / max(-mv.z, 0.01) * projectionMatrix[1][1] * uViewport.y * 0.5;
    float rr = px < 0.9 ? r * 0.9 / max(px, 1e-3) : r;
    mv.xy += aCorner * rr;
    gl_Position = projectionMatrix * mv;
    vUv = aCorner;
    vOrder = aTime.x;
    vRemove = aTime.y;
    vWorld = c;
    vDist = -mv.z;
    vSeed = aSeed;
    vPx = px;
  }
`;

const DEW_FRAG = /* glsl */ `
  uniform float uBuild;
  uniform float uDew;
  uniform vec4 uTear0;
  uniform vec4 uTear1;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uNight;
  uniform vec3 uCameraPos;
  varying vec2 vUv;
  varying float vOrder;
  varying float vRemove;
  varying vec3 vWorld;
  varying float vDist;
  varying float vSeed;
  varying float vPx;
  bool torn(vec4 tear) {
    if (tear.z <= 0.0) return false;
    return distance(vWorld.xy, tear.xy) < tear.z * (0.72 + 0.56 * fract(vSeed * 3.17));
  }
  void main() {
    if (vOrder > uBuild || uBuild >= vRemove) discard;
    if (torn(uTear0) || torn(uTear1)) discard;
    float d2 = dot(vUv, vUv);
    if (d2 > 1.0) discard;
    // A tiny lens: it shows the world upside down, darker at the rim, with a bright
    // caustic opposite the sun and a glint.
    vec3 n = vec3(vUv, sqrt(1.0 - d2));
    vec3 L = normalize(uSunDir);
    float rim = smoothstep(0.45, 1.0, d2);
    vec3 sky = uSkyColor * 0.95 + vec3(0.05);
    vec3 ground = vec3(0.13, 0.17, 0.08);
    vec3 col = mix(sky, ground, 0.5 + 0.5 * n.y);
    col = mix(col, col * 0.4, rim);
    vec2 sunSide = normalize(vec2(L.x, L.y) + 1e-4);
    float caustic = smoothstep(0.5, 0.0, length(vUv + sunSide * 0.45));
    col += uSunColor * caustic * 0.8;
    float glint = smoothstep(0.14, 0.0, length(vUv - sunSide * 0.42));
    col += uSunColor * glint * 3.5 * (1.0 - uNight * 0.85);
    float a = clamp(0.2 + 0.55 * rim + caustic * 0.35 + glint, 0.0, 1.0) * (1.0 - smoothstep(0.85, 1.0, d2)) * mix(0.45, 1.0, uDew);
    a *= clamp(vPx / 1.4, 0.35, 1.0);
    float f = 1.0 - exp(-pow(uFogDensity * vDist, 2.0));
    col = mix(col, uFogColor, f);
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface OrbWebOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
}

/**
 * The orb web: every thread in the order it is spun, drawn as thin screen-space
 * ribbons (silk is far thinner than a pixel), with glue and dew drops on the
 * sticky spiral. `build` reveals it as she spins; `damage` opens the tears.
 */
export class OrbWeb implements WorldSystem {
  readonly object = new THREE.Group();
  private readonly moves: Move[];
  private readonly segments: Segment[];
  private readonly threadMat: THREE.ShaderMaterial;
  private readonly dewMat: THREE.ShaderMaterial;
  private readonly threads: THREE.Mesh;
  private readonly drops: THREE.Mesh;
  private readonly uniforms: Record<string, THREE.IUniform>;
  private _build = 1;
  private _damage = 0;
  private _dew = 0;
  /** Seconds the hover highlight is held. */
  private highlight = 0;

  constructor(opts: OrbWebOptions) {
    this.object.name = 'OrbWeb';
    const plan = planSpinning();
    this.moves = plan.moves;
    this.segments = plan.segments;
    const sh = opts.shared;
    this.uniforms = {
      uTime: sh.uTime,
      uBillow: sh.uBillow,
      uPluck0: sh.uPluck0,
      uPluck1: sh.uPluck1,
      uSunDir: sh.uSunDir,
      uSunColor: sh.uSunColor,
      uSkyColor: sh.uSkyColor,
      uFogColor: sh.uFogColor,
      uFogDensity: sh.uFogDensity,
      uNight: sh.uNight,
      uCameraPos: sh.uCameraPos,
      uViewport: { value: new THREE.Vector2(1280, 720) },
      uNear: { value: 0.05 },
      uBuild: { value: 1 },
      uDew: { value: 0 },
      uTear0: { value: new THREE.Vector4() },
      uTear1: { value: new THREE.Vector4() },
      uHighlight: { value: 0 },
    };

    this.threadMat = new THREE.ShaderMaterial({
      name: 'Silk',
      uniforms: this.uniforms,
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
    });
    this.threads = new THREE.Mesh(this.threadGeometry(), this.threadMat);
    this.threads.frustumCulled = false;
    this.threads.renderOrder = 10;
    this.threads.name = 'Threads';

    this.dewMat = new THREE.ShaderMaterial({
      name: 'Dew',
      uniforms: this.uniforms,
      vertexShader: DEW_VERT,
      fragmentShader: DEW_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    });
    this.drops = new THREE.Mesh(this.dewGeometry(opts.quality.dewScale), this.dewMat);
    this.drops.frustumCulled = false;
    this.drops.renderOrder = 11;
    this.drops.name = 'Dew';
    this.object.add(this.threads, this.drops);
  }

  private threadGeometry(): THREE.BufferGeometry {
    const n = this.segments.length;
    const A = new Float32Array(n * 4 * 3);
    const B = new Float32Array(n * 4 * 3);
    const side = new Float32Array(n * 4);
    const end = new Float32Array(n * 4);
    const time = new Float32Array(n * 4 * 3);
    const kind = new Float32Array(n * 4);
    const seed = new Float32Array(n * 4);
    const index: number[] = [];
    const rng = createRng(4129);
    this.segments.forEach((s, i) => {
      const sd = rng();
      for (let v = 0; v < 4; v++) {
        const k = i * 4 + v;
        A.set(s.a, k * 3);
        B.set(s.b, k * 3);
        side[k] = v % 2 === 0 ? -1 : 1;
        end[k] = v < 2 ? 0 : 1;
        time.set([s.t0, s.t1, s.removeAt], k * 3);
        kind[k] = s.kind;
        seed[k] = sd;
      }
      const o = i * 4;
      index.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('aA', new THREE.BufferAttribute(A, 3));
    g.setAttribute('aB', new THREE.BufferAttribute(B, 3));
    g.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
    g.setAttribute('aTime', new THREE.BufferAttribute(time, 3));
    g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    // `position` is required by three.js; the shader places the vertices itself.
    g.setAttribute('position', new THREE.BufferAttribute(A, 3));
    g.setIndex(index);
    return g;
  }

  /** Glue and dew drops: close together on the sticky spiral, sparse on the spokes and the frame. */
  private dewGeometry(scale: number): THREE.BufferGeometry {
    const rng = createRng(3301);
    const centres: number[] = [];
    const sizes: number[] = [];
    const times: number[] = [];
    const seeds: number[] = [];
    for (const s of this.segments) {
      if (s.kind === ThreadKind.Aux || s.kind === ThreadKind.Hub) continue;
      const len = len3(s.a, s.b);
      const spacing = (s.kind === ThreadKind.Capture ? 0.36 : 1.2) / Math.max(0.15, scale);
      const count = Math.floor(len / spacing + rng());
      for (let i = 0; i < count; i++) {
        const u = (i + rng()) / Math.max(1, count);
        centres.push(s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, s.a[2] + (s.b[2] - s.a[2]) * u);
        const big = rng() < 0.07 ? 1.9 : 1;
        sizes.push((s.kind === ThreadKind.Capture ? 0.028 + rng() * 0.045 : 0.04 + rng() * 0.06) * big);
        times.push(s.t0 + (s.t1 - s.t0) * u, s.removeAt);
        seeds.push(rng());
      }
    }
    const n = sizes.length;
    const corner = [-1, -1, 1, -1, -1, 1, 1, 1];
    const aCenter = new Float32Array(n * 12);
    const aCorner = new Float32Array(n * 8);
    const aSize = new Float32Array(n * 4);
    const aTime = new Float32Array(n * 8);
    const aSeed = new Float32Array(n * 4);
    const index = new Uint32Array(n * 6);
    for (let i = 0; i < n; i++) {
      for (let v = 0; v < 4; v++) {
        aCenter.set(centres.slice(i * 3, i * 3 + 3), (i * 4 + v) * 3);
        aCorner[(i * 4 + v) * 2] = corner[v * 2];
        aCorner[(i * 4 + v) * 2 + 1] = corner[v * 2 + 1];
        aSize[i * 4 + v] = sizes[i];
        aTime[(i * 4 + v) * 2] = times[i * 2];
        aTime[(i * 4 + v) * 2 + 1] = times[i * 2 + 1];
        aSeed[i * 4 + v] = seeds[i];
      }
      index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2], i * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('aCenter', new THREE.BufferAttribute(aCenter, 3));
    g.setAttribute('aCorner', new THREE.BufferAttribute(aCorner, 2));
    g.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
    g.setAttribute('aTime', new THREE.BufferAttribute(aTime, 2));
    g.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
    g.setAttribute('position', new THREE.BufferAttribute(aCenter, 3));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    return g;
  }

  get build(): number {
    return this._build;
  }

  set build(v: number) {
    this._build = clamp01(v);
    this.uniforms.uBuild.value = this._build >= 1 ? 1.01 : this._build;
  }

  get damage(): number {
    return this._damage;
  }

  set damage(v: number) {
    this._damage = clamp01(v);
    (this.uniforms.uTear0.value as THREE.Vector4).set(TEARS[0].x, TEARS[0].y, TEARS[0].r * tearOpening(0, this._damage), 0);
    (this.uniforms.uTear1.value as THREE.Vector4).set(TEARS[1].x, TEARS[1].y, TEARS[1].r * tearOpening(1, this._damage), 0);
  }

  get dew(): number {
    return this._dew;
  }

  set dew(v: number) {
    this._dew = clamp01(v);
    this.uniforms.uDew.value = this._dew;
  }

  /** Number of threads and drops (for the tests and the about panel). */
  get counts(): { threads: number; drops: number } {
    return { threads: this.segments.length, drops: (this.drops.geometry.getAttribute('aSize') as THREE.BufferAttribute).count / 4 };
  }

  /** Brightens the threads while the web is hovered in free mode. */
  setHighlighted(on: boolean): void {
    this.highlight = on ? 1 : 0;
  }

  /**
   * Where the spinning spider is at build progress `t`: writes her rest position
   * on the web into `out` and returns the direction she faces (radians in the web
   * plane, 0 = +x).
   */
  builderAt(t: number, out: THREE.Vector3): number {
    const moves = this.moves;
    let lo = 0;
    let hi = moves.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (moves[mid].o1 < t) lo = mid + 1;
      else hi = mid;
    }
    const m = moves[lo];
    const u = m.o1 > m.o0 ? clamp01((t - m.o0) / (m.o1 - m.o0)) : 1;
    if (m.drift) {
      out.set(m.a[0], m.a[1], m.a[2]);
      return Math.atan2(m.b[1] - m.a[1], m.b[0] - m.a[0]);
    }
    out.set(m.a[0] + (m.b[0] - m.a[0]) * u, m.a[1] + (m.b[1] - m.a[1]) * u, m.a[2] + (m.b[2] - m.a[2]) * u);
    return Math.atan2(m.b[1] - m.a[1], m.b[0] - m.a[0]);
  }

  /** True while the spider is laying a thread (not walking back) at progress t. */
  spinningAt(t: number): boolean {
    if (t <= 0 || t >= 1) return false;
    const m = this.moves.find((x) => x.o0 <= t && t <= x.o1);
    return !!m && m.kind !== null;
  }

  /** Which part of the web a point of its plane belongs to, or null if it is not on the web. */
  classify(x: number, y: number): HotspotId | null {
    if (this._build < 0.02) return null;
    for (let i = 0; i < TEARS.length; i++) {
      const tr = TEARS[i];
      if (tearOpening(i, this._damage) > 0.3 && Math.hypot(x - tr.x, y - tr.y) < tr.r * tearOpening(i, this._damage)) return 'tear';
    }
    const r = Math.hypot(x - HUB.x, y - HUB.y);
    const theta = Math.atan2(y - HUB.y, x - HUB.x);
    if (!insideFrame(x, y)) {
      for (const [a, b] of [BRIDGE, ...ANCHOR_LINES]) if (distToSegment(x, y, a, b) < 1.4) return 'frame';
      return null;
    }
    if (this._build < 0.6) return 'web';
    if (r < FREE_ZONE * 0.7) return 'hub';
    const outer = captureOuter(theta);
    if (r > outer + 0.8) {
      for (let i = 0; i < FRAME.length; i++) if (distToSegment(x, y, FRAME[i], FRAME[(i + 1) % FRAME.length]) < 1.6) return 'frame';
      return 'radii';
    }
    if (r < FREE_ZONE) return 'hub';
    // Near a spoke, or between them on the spiral.
    let near = Infinity;
    for (const a of spokeAngles()) near = Math.min(near, Math.abs(Math.atan2(Math.sin(theta - a), Math.cos(theta - a))) * r);
    return near < 0.55 ? 'radii' : 'spiral';
  }

  /** The web's size, for the information panels: [spokes, turns of the sticky spiral]. */
  static get shape(): { spokes: number; turns: number } {
    return { spokes: SPOKES, turns: CAPTURE_TURNS };
  }

  update(ctx: FrameContext): void {
    const vp = this.uniforms.uViewport.value as THREE.Vector2;
    const el = ctx.camera;
    // The viewport size in pixels comes from the renderer via setViewport(); the near plane from the camera.
    this.uniforms.uNear.value = el.near;
    if (vp.x <= 0) vp.set(1280, 720);
    const u = this.uniforms.uHighlight;
    u.value += (this.highlight - (u.value as number)) * Math.min(1, ctx.realDt * 8);
  }

  /** Called by the App when the drawing buffer changes size (pixels). */
  setViewport(width: number, height: number): void {
    (this.uniforms.uViewport.value as THREE.Vector2).set(width, height);
  }

  dispose(): void {
    this.threads.geometry.dispose();
    this.drops.geometry.dispose();
    this.threadMat.dispose();
    this.dewMat.dispose();
    this.object.removeFromParent();
  }
}
