/** Doves wheeling over the roofs and palms nearest the visitor by day, and a few kites circling high above. */
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, DoubleSide, Euler } from 'three';
import { TAU, mulberry32 } from '../core/math';
import type { FrameContext } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { SETTLEMENTS } from '../world/map/geography';
import { terrainHeight } from '../world/terrainHeight';

interface Bird {
  flock: number;
  /** Place within the flock. */
  ox: number;
  oy: number;
  oz: number;
  seed: number;
  size: number;
}

interface Flock {
  x: number;
  z: number;
  y: number;
  /** Above the ground. */
  up: number;
  r: number;
  speed: number;
  kite: boolean;
  phase: number;
}

/** One unit long, looking along +z; wings bend at x = 0. */
function shape(): BufferGeometry {
  const p: number[] = [];
  const tri = (...v: number[]): void => void p.push(...v);
  // Body, tail, and each wing in two parts.
  tri(0, 0.03, 0.5, -0.09, 0, 0.1, 0.09, 0, 0.1, -0.09, 0, 0.1, 0, 0.02, -0.35, 0.09, 0, 0.1);
  tri(0, 0.01, -0.25, -0.13, 0, -0.55, 0.13, 0, -0.55);
  for (const s of [-1, 1]) tri(0.05 * s, 0, 0.28, 0.05 * s, 0, -0.12, 0.55 * s, 0, 0.16, 0.55 * s, 0, 0.16, 0.05 * s, 0, -0.12, 0.5 * s, 0, -0.14, 0.55 * s, 0, 0.16, 0.5 * s, 0, -0.14, 1.05 * s, 0, -0.2);
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3));
  return g;
}

export class Birds {
  readonly mesh: InstancedMesh;
  private readonly birds: Bird[] = [];
  private readonly flocks: Flock[] = [];
  private readonly beat: InstancedBufferAttribute;
  private readonly material: ShaderMaterial;
  private readonly m = new Matrix4();
  private readonly q = new Quaternion();
  private readonly e = new Euler();
  private readonly v = new Vector3();
  private readonly s = new Vector3();

  constructor(count: number, private readonly u: SharedUniforms) {
    const rng = mulberry32(3307);
    for (const [y, r, kite] of [[34, 60, false], [30, 46, false], [40, 70, false], [26, 38, false], [150, 170, true], [170, 190, true]] as const) this.flocks.push({ x: 1e6, z: 1e6, y, r, up: y, speed: kite ? 8.5 : 11 + rng() * 3, kite, phase: rng() * TAU });
    for (let i = 0; i < count; i++) {
      const flock = i < 6 ? 4 + (i % 2) : Math.floor(rng() * 4);
      const k = this.flocks[flock].kite ? 60 : 7;
      this.birds.push({ flock, ox: (rng() - 0.5) * k, oy: (rng() - 0.5) * k * 0.45, oz: (rng() - 0.5) * k * 1.6, seed: rng(), size: this.flocks[flock].kite ? 0.85 : 0.34 });
    }
    const geo = shape();
    this.beat = new InstancedBufferAttribute(new Float32Array(count * 2), 2).setUsage(DynamicDrawUsage);
    geo.setAttribute('aBeat', this.beat);
    this.material = new ShaderMaterial({
      uniforms: { ...UniformsUtils.clone(UniformsLib.fog), uLit: { value: new Color() } },
      vertexShader: /* glsl */ `
        attribute vec2 aBeat;
        varying float vUp;
        #include <fog_pars_vertex>
        void main() {
          vec3 p = position;
          float w = abs(p.x);
          // The wing's tip follows its shoulder.
          float a = sin(aBeat.x) * aBeat.y, b = sin(aBeat.x - 0.9) * aBeat.y;
          p.y += min(w, 0.5) * a * 1.1 + max(w - 0.5, 0.0) * (a * 0.5 + b);
          vUp = 0.5 + 0.5 * a;
          vec4 mvPosition = viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uLit;
        varying float vUp;
        #include <common>
        #include <fog_pars_fragment>
        void main() {
          gl_FragColor = vec4(uLit * (0.7 + 0.5 * vUp), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
      fog: true,
      side: DoubleSide,
    });
    // Haze belongs to the scene's own light: mixed in before the picture is graded.
    this.material.fragmentShader = this.material.fragmentShader.replace(/\s*#include <fog_fragment>/, '').replace('#include <tonemapping_fragment>', '#include <fog_fragment>\n          #include <tonemapping_fragment>');
    this.mesh = new InstancedMesh(geo, this.material, count);
    this.mesh.name = 'birds';
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  }

  update(ctx: FrameContext): void {
    const { time, sky } = ctx;
    this.mesh.visible = sky.sun.alt > -0.03;
    if (!this.mesh.visible) return;
    this.follow(ctx.camera.position);
    const sun = this.u.uKeyColor.value;
    (this.material.uniforms.uLit.value as Color).setRGB(0.05 + sun.r * 0.035, 0.047 + sun.g * 0.035, 0.045 + sun.b * 0.036);
    this.birds.forEach((b, i) => {
      const f = this.flocks[b.flock];
      const wind = f.phase + (time * f.speed) / f.r;
      // Circles that drift and breathe, so that no round is like the last.
      const r = f.r * (1 + 0.24 * Math.sin(wind * 0.37 + f.phase)) + b.ox;
      const a = wind + b.oz / f.r;
      const x = f.x + Math.cos(a) * r + 18 * Math.sin(wind * 0.21);
      const z = f.z + Math.sin(a) * r * 0.8 + 14 * Math.cos(wind * 0.17);
      // Well over the roofs and the palms, also where the land rises.
      const y = Math.max(f.y + b.oy + 5 * Math.sin(wind * 0.6 + b.seed), terrainHeight(x, z) + 19 + b.oy * 0.3);
      const yaw = Math.atan2(-Math.sin(a), Math.cos(a) * 0.8);
      this.q.setFromEuler(this.e.set(0, yaw, f.kite ? -0.3 : -0.42, 'YXZ'));
      this.mesh.setMatrixAt(i, this.m.compose(this.v.set(x, y, z), this.q, this.s.setScalar(b.size)));
      // Pigeons beat and glide by turns; kites hardly move a wing.
      const rest = f.kite ? 0.08 : 0.25 + 0.75 * Math.max(0, Math.sin(time * 0.7 + b.seed * 9 + f.phase));
      this.beat.setXY(i, time * (f.kite ? 3 : 30) + b.seed * TAU, rest * (f.kite ? 1 : 0.95));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.beat.needsUpdate = true;
  }

  /** A flock left far behind belongs, from then on, to one of the quarters near the visitor. */
  private follow(eye: Vector3): void {
    this.flocks.forEach((f, i) => {
      if (Math.hypot(f.x - eye.x, f.z - eye.z) < 900) return;
      const near = [...SETTLEMENTS].sort((a, b) => Math.hypot(a.x - eye.x, a.z - eye.z) - Math.hypot(b.x - eye.x, b.z - eye.z));
      const s = near[i % 3];
      const far = Math.hypot(s.x - eye.x, s.z - eye.z) > 800;
      const a = i * 2.4;
      [f.x, f.z] = far ? [eye.x + Math.cos(a) * 180, eye.z + Math.sin(a) * 180] : [s.x + Math.cos(a) * s.r * 0.5, s.z + Math.sin(a) * s.r * 0.5];
      f.y = terrainHeight(f.x, f.z) + f.up;
    });
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.dispose();
  }
}
