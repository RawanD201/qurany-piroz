/**
 * The waters beside the way, with the road of light that the moon lays on them: the
 * Red Sea and its gulfs, the Mediterranean, and in the rift, far below their level,
 * the Dead Sea, the river Jordan and the Sea of Galilee. Coasts and depths come from
 * the relief model: pale shallows over sand and coral near the shore, then the edge of
 * the reef, then the deep. Seen only from high in the air.
 */
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import type { FrameContext, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { toReal } from './geography';
import { JORDAN, JORDAN_LEVEL } from './jordan';
import { routePoint } from './layout';
import { SEA_LEVEL, broadAt, lakeLevel, newBroad } from './relief';
import { shoreAt } from './terrainHeight';

const VERT = /* glsl */ `
#include <fog_pars_vertex>
attribute vec3 aWater;
varying vec3 vWorld;
varying vec3 vWater;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vWater = aWater;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const FRAG = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D uNoiseTex;
uniform vec3 uMoonDir;
uniform vec3 uMoonColor;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyZenith;
uniform float uTime;
varying vec3 vWorld;
/** Share of water (the waterline lies near 0.5), depth in metres, 0 sea .. 1 salt lake. */
varying vec3 vWater;
void main() {
  vec3 v = cameraPosition - vWorld;
  float eye = length(v);
  v /= eye;
  vec2 p = vWorld.xz;
  vec2 q = vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8);
  vec4 broad = texture2D(uNoiseTex, p * 0.00061 + uTime * vec2(0.0004, 0.0002));
  // Swell, waves and ripples; the finer ones only where they can be told apart.
  vec2 slope = (texture2D(uNoiseTex, p * 0.0021 + uTime * vec2(0.0011, 0.0006)).rg - 0.5) * 0.15;
  slope += (texture2D(uNoiseTex, q * 0.0093 - uTime * vec2(0.0017, 0.002)).rg - 0.5) * 0.2;
  slope += (texture2D(uNoiseTex, p.yx * 0.041 + uTime * vec2(0.006, -0.004)).rg - 0.5) * 0.24 * (1.0 - smoothstep(500.0, 1900.0, eye));
  // Gusts roughen some stretches and leave others smooth.
  slope *= 0.62 + 0.8 * broad.r;
  float shore = vWater.x + (texture2D(uNoiseTex, q * 0.012).b - 0.5) * 0.05;
  float sheltered = smoothstep(0.5, 0.95, shore);
  slope *= 0.45 + 0.55 * sheltered;
  vec3 n = normalize(vec3(slope.x, 1.0, slope.y));
  float fres = 0.02 + 0.98 * pow(1.0 - max(dot(v, n), 0.0), 5.0);
  vec3 sky = mix(uSkyHorizon, uSkyZenith, clamp(reflect(-v, n).y * 1.3, 0.0, 1.0));

  // What the moon shows of the bottom: sand, dark heads of coral, then nothing.
  float depth = vWater.y * smoothstep(0.52, 1.0, shore) + 0.5;
  float clear = exp(-depth / 34.0);
  float coral = smoothstep(0.5, 0.64, texture2D(uNoiseTex, p * 0.0115 + 0.3).g * 0.65 + texture2D(uNoiseTex, q * 0.047).r * 0.35) * smoothstep(0.55, 0.68, shore) * (1.0 - vWater.z);
  vec3 bottom = mix(vec3(0.034, 0.106, 0.112), vec3(0.010, 0.036, 0.040), coral * 0.85);
  vec3 body = mix(vec3(0.0011, 0.0040, 0.0082), bottom * 0.36, clear);
  // The edge of the reef draws a pale line before the deep.
  body += vec3(0.008, 0.022, 0.024) * smoothstep(0.12, 0.5, clear) * (1.0 - smoothstep(0.5, 0.9, clear)) * (1.0 - vWater.z);
  vec3 col = body * (0.35 + dot(uMoonColor, vec3(0.9))) + sky * fres;

  // Glitter: how many of the small waves lean the way that shows the moon.
  vec3 h = normalize(v + normalize(vec3(uMoonDir.x, max(uMoonDir.y, 0.02), uMoonDir.z)));
  vec2 lean = h.xz / max(h.y, 0.05) - slope;
  float road = exp(-dot(lean, lean) / 0.045);
  float spark = 0.55 + 1.7 * smoothstep(0.58, 0.8, texture2D(uNoiseTex, q * 0.031 + uTime * 0.004).a);
  col += uMoonColor * road * spark * 0.95;

#ifdef DEEP
  float alpha = 1.0;
#else
  // Surf: waves that run up the shore one behind the other, and foam on the reef.
  float torn = texture2D(uNoiseTex, p * 0.05 + uTime * 0.006).b;
  float run = fract(shore * 26.0 + uTime * 0.11 + broad.g * 2.0);
  float surf = smoothstep(0.72, 0.98, run) * smoothstep(0.62, 0.5, shore) * smoothstep(0.32, 0.6, torn);
  surf = max(surf, smoothstep(0.53, 0.5, shore) * (0.45 + 0.7 * torn));
  // On the flat strand the water thins out in a ragged line.
  float strand = smoothstep(0.455, 0.492, shore + (torn - 0.5) * 0.03);
  // The Dead Sea has no surf, but a white rim of salt.
  float white = mix(surf, smoothstep(0.56, 0.5, shore) * (0.55 + 0.5 * torn), smoothstep(0.4, 1.0, vWater.z));
  col = mix(col, (uSkyZenith * 0.5 + uMoonColor * 0.34 + 0.012) * vec3(0.92, 1.0, 1.04), clamp(white, 0.0, 1.0) * 0.72);
  // The last hand's breadth of water lets the sand through.
  float alpha = strand * max(smoothstep(0.455, 0.56, shore), clamp(white, 0.0, 1.0) * 0.8);
#endif
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

/**
 * Squares of water wherever the relief model has some, small ones along the shores: the
 * open water, which hides what lies under it, and the shore, which shows it.
 */
function waters(finest: number): [open: BufferGeometry, shore: BufferGeometry] {
  const open: [pos: number[], water: number[]] = [[], []];
  const shore: [pos: number[], water: number[]] = [[], []];
  const b = newBroad();
  const seen = new Map<string, readonly [share: number, depth: number, lake: number, level: number]>();
  const at = (s: number, c: number): readonly [number, number, number, number] => {
    const key = `${s},${c}`;
    let v = seen.get(key);
    if (!v) {
      const real = toReal(s, c);
      broadAt(...real, b);
      const [x, z] = routePoint(s, c);
      const lake = b.lake > b.sea;
      const share = shoreAt(x, z, lake ? b.lake : b.sea);
      v = [share, lake ? 130 : b.deep, lake ? (real[0] > 1290 ? 0.35 : 1) : 0, lake ? lakeLevel(real[0]) : SEA_LEVEL];
      seen.set(key, v);
    }
    return v;
  };
  const square = (s: number, c: number, size: number, least: number): void => {
    const half = size / 2;
    let [lo, hi, level] = [1, 0, SEA_LEVEL];
    for (let k = 0; k < 9; k++) {
      const v = at(s + (k % 3) * half, c + Math.floor(k / 3) * half);
      if (v[0] > hi) [hi, level] = [v[0], v[3]];
      lo = Math.min(lo, v[0]);
    }
    if (hi < 0.05 || (size <= least && hi < 0.42)) return;
    if (lo < 0.97 && size > least) {
      for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) square(s + i * half, c + j * half, half, least);
      return;
    }
    const [pos, water] = lo > 0.72 ? open : shore;
    for (const [i, j] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
      const [x, z] = routePoint(s + i * size, c + j * size);
      const v = at(s + i * size, c + j * size);
      pos.push(x, level, z);
      water.push(v[0], v[1], v[2]);
    }
  };
  /** From `s0` to `s1` along the way and `c0` to `c1` across it. */
  const lay = (s0: number, s1: number, c0: number, c1: number, size: number, least: number): void => {
    for (let s = s0; s < s1; s += size) for (let c = c0; c < c1; c += size) square(s, c, size, least);
  };
  lay(-4000, 16000, -4000, 4000, 500, finest);
  lay(-4000, 16000, -8000, -4000, 500, finest * 2);
  lay(-9000, 24000, -22000, -8000, 1000, 250);
  lay(16000, 24000, -8000, 4000, 1000, 125);
  lay(-9000, -4000, -8000, 4000, 1000, 125);
  return [geometry(...open), geometry(...shore)];
}

/** The river, a ribbon that falls all the way. */
function river(): BufferGeometry {
  const pos: number[] = [];
  const water: number[] = [];
  const line: Array<[number, number, number, number, number]> = [];
  JORDAN.forEach(([x, z], i) => {
    const [ax, az] = JORDAN[Math.max(0, i - 1)];
    const [bx, bz] = JORDAN[Math.min(JORDAN.length - 1, i + 1)];
    const l = Math.hypot(bx - ax, bz - az) || 1;
    const w = 4.4 + 1.1 * Math.sin(i * 0.9);
    line.push([x, JORDAN_LEVEL[i], z, (-(bz - az) / l) * w, ((bx - ax) / l) * w]);
  });
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    for (const [p, side] of [[a, -1], [a, 1], [b, 1], [a, -1], [b, 1], [b, -1]] as const) {
      pos.push(p[0] + p[3] * side, p[1], p[2] + p[4] * side);
      water.push(0.72, 24, 0.35);
    }
  }
  return geometry(pos, water);
}

function geometry(pos: number[], water: number[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('aWater', new BufferAttribute(new Float32Array(water), 3));
  g.computeBoundingSphere();
  return g;
}

export class Sea implements SceneModule {
  readonly object = new Group();
  private readonly mats: ShaderMaterial[];

  constructor(u: SharedUniforms, low = false) {
    const mat = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        ...UniformsUtils.clone(UniformsLib.fog),
        fogColor: { value: new Color() },
        uNoiseTex: u.uNoiseTex,
        uMoonDir: u.uMoonDir,
        uMoonColor: u.uMoonColor,
        uSkyHorizon: u.uSkyHorizon,
        uSkyZenith: u.uSkyZenith,
        uTime: u.uTime,
      },
      fog: true,
      transparent: true,
      side: 2,
    });
    this.object.name = 'sea';
    // The open water is drawn first and solid: the ground beneath it need not be.
    const deep = mat.clone();
    Object.assign(deep.uniforms, mat.uniforms, { fogColor: deep.uniforms.fogColor });
    deep.defines = { DEEP: '' };
    deep.transparent = false;
    this.mats = [mat, deep];
    const [open, shore] = waters(low ? 62.5 : 31.25);
    for (const [g, of] of [[open, deep], [shore, mat], [river(), mat]] as const) {
      const m = new Mesh(g, of);
      if (of === deep) m.renderOrder = -1;
      m.name = 'sea';
      m.matrixAutoUpdate = false;
      this.object.add(m);
    }
  }

  update(ctx: FrameContext): void {
    // The hills hide it from everyone who stands on the ground.
    this.object.visible = ctx.camera.position.y > 60;
  }

  dispose(): void {
    this.object.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    for (const m of this.mats) m.dispose();
  }
}
