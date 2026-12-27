/**
 * Prints that people and animals leave in the earth. Each is a small patch lying
 * on the ground that darkens what is under it: hoof, paw, pad or sandal, pressed
 * in, with a rim that catches the light. A new print wipes out what it is
 * trodden on; old ones wear away. The oldest are reused.
 */
import {
  AddEquation,
  CustomBlending,
  DstColorFactor,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  OneFactor,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
  ZeroFactor,
  type IUniform,
} from 'three';

export const PRINT = { sandal: 0, cloven: 1, hoof: 2, paw: 3, pad: 4, camel: 5 } as const;
export type PrintKind = keyof typeof PRINT;

/** The patch is this much larger than the print, for the rim. */
const MARGIN = 1.35;
/** Prints closer together than this replace each other (metres). */
const CELL = 0.12;

const VERT = /* glsl */ `
attribute vec4 aPrint; // kind, time it was made, strength, which side (−1 / +1)
uniform float uTime;
varying vec2 vAt;
varying float vKind;
varying float vHold;
varying vec2 vSun;
uniform vec3 uSunDir;
void main() {
  vAt = vec2(position.x * aPrint.w, position.z) * ${MARGIN.toFixed(2)} * 2.0;
  vKind = aPrint.x;
  float life = 150.0;
  vec4 world = instanceMatrix * vec4(position, 1.0);
  float far = distance(world.xyz, cameraPosition);
  vHold = aPrint.z * (1.0 - smoothstep(life * 0.45, life, uTime - aPrint.y)) * (1.0 - smoothstep(38.0, 62.0, far));
  // Direction of the light in the print's own frame.
  vec3 s = transpose(mat3(instanceMatrix)) * uSunDir;
  vSun = normalize(s.xz + vec2(1e-4)) * vec2(aPrint.w, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
  if (vHold <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

const FRAG = /* glsl */ `
uniform float uHazed;
uniform vec3 uSunDir;
varying vec2 vAt;
varying float vKind;
varying float vHold;
varying vec2 vSun;

float oval(vec2 p, vec2 c, vec2 r) { p = (p - c) / r; return (length(p) - 1.0) * min(r.x, r.y); }
float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }

/** Distance to the outline (negative inside); y runs forward, the print is 2 long. */
float outline(vec2 p) {
  if (vKind < 0.5) { // sandal: ball, instep and heel; the inner side is hollow
    float d = join(oval(p, vec2(0.0, 0.46), vec2(0.37, 0.52)), oval(p, vec2(0.02, -0.64), vec2(0.28, 0.34)), 0.42);
    return max(d, -oval(p, vec2(-0.5, -0.12), vec2(0.27, 0.42)));
  }
  if (vKind < 1.5) { // two pointed toes
    vec2 q = vec2(abs(p.x), p.y);
    q.x -= 0.4 - 0.1 * p.y;
    float w = 0.34 * (1.0 - 0.32 * smoothstep(-0.2, 1.0, p.y));
    return oval(q, vec2(0.0), vec2(w, 0.98));
  }
  if (vKind < 2.5) { // round hoof with a notch behind
    float d = oval(p, vec2(0.0, 0.0), vec2(0.86, 0.98));
    return max(d, 0.17 - abs(p.x) - max(0.0, p.y + 0.62) * 0.55);
  }
  if (vKind < 3.5) { // pad and four toes
    float d = join(oval(p, vec2(0.0, -0.42), vec2(0.62, 0.36)), oval(p, vec2(0.0, -0.14), vec2(0.36, 0.3)), 0.2);
    vec2 q = vec2(abs(p.x), p.y);
    d = min(d, oval(q, vec2(0.25, 0.62), vec2(0.19, 0.29)));
    return min(d, oval(q, vec2(0.65, 0.26), vec2(0.18, 0.27)));
  }
  if (vKind < 4.5) return oval(p, vec2(0.0), vec2(0.9, 0.97)); // an elephant's sole
  // a camel's: broad and soft, parted in front
  float d = oval(vec2(abs(p.x), p.y), vec2(0.34, 0.0), vec2(0.52, 0.94));
  return max(d, 0.07 - abs(p.x) - max(0.0, 0.32 - p.y) * 0.4);
}

/** Height of the earth: pressed down inside, pushed up around the edge. */
float earth(vec2 p, float soft) {
  float d = outline(p);
  float floorAt = -smoothstep(soft, -0.16, d);
  // A hoof bears on its rim, an elephant's sole is cracked.
  if (vKind > 1.5 && vKind < 2.5) floorAt *= 0.55 + 0.45 * smoothstep(-0.45, -0.12, d);
  if (vKind > 3.5 && vKind < 4.5) floorAt *= 0.86 + 0.14 * smoothstep(0.0, 0.25, abs(sin(p.x * 7.0 + sin(p.y * 5.0)) * sin(p.y * 6.0 + p.x * 3.0)));
  return floorAt + 0.32 * smoothstep(0.34, 0.06, d) * smoothstep(-0.06, 0.08, d);
}

void main() {
  float soft = clamp(fwidth(vAt.y) * 1.2, 0.03, 0.5);
  float h = earth(vAt, soft);
  float slope = (earth(vAt + vSun * 0.09, soft) - h) / 0.09;
  // Full sun rakes across the print; under cloud it is only darker inside.
  float sun = (1.0 - uHazed) * clamp(1.4 - uSunDir.y, 0.4, 1.0);
  float f = 1.0 + min(h, 0.0) * 0.34 + max(h, 0.0) * 0.22 - clamp(slope, -1.6, 1.6) * mix(0.05, 0.13, sun);
  gl_FragColor = vec4(vec3(mix(1.0, clamp(f, 0.3, 1.35), vHold)), 1.0);
  #include <colorspace_fragment>
}
`;

export interface PrintUniforms {
  uTime: IUniform<number>;
  uSunDir: IUniform<Vector3>;
}

export class Footprints {
  /** 0 in full light .. 1 when the sun is hidden or it is night. */
  readonly hazed: IUniform<number> = { value: 0 };
  readonly mesh: InstancedMesh;
  private readonly info: InstancedBufferAttribute;
  private readonly capacity: number;
  private next = 0;
  private used = 0;
  /** Which print lies in each small square of ground, and the square each print lies in. */
  private readonly byCell = new Map<number, number>();
  private readonly cellOf: Float64Array;
  private changed = false;

  private readonly m = new Matrix4();
  private readonly q = new Quaternion();
  private readonly turnBy = new Quaternion();
  private readonly n = new Vector3();
  private readonly at = new Vector3();
  private readonly size = new Vector3();
  private readonly up = new Vector3(0, 1, 0);

  constructor(
    capacity: number,
    u: PrintUniforms,
    /** Height of the ground. */
    private readonly ground: (x: number, z: number) => number,
    /** How well the ground takes a print there: 0 on stone .. 1 in sand and dust. */
    private readonly soft: (x: number, z: number) => number = () => 1,
  ) {
    this.capacity = capacity;
    this.cellOf = new Float64Array(capacity).fill(NaN);
    // Lies in the ground, forward along +Z as the figures do.
    const geo = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.info = new InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(DynamicDrawUsage);
    geo.setAttribute('aPrint', this.info);
    const material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: { uTime: u.uTime, uSunDir: u.uSunDir, uHazed: this.hazed },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
      // Multiplies the ground, whatever its colour and light.
      blending: CustomBlending,
      blendEquation: AddEquation,
      blendSrc: DstColorFactor,
      blendDst: ZeroFactor,
      blendSrcAlpha: ZeroFactor,
      blendDstAlpha: OneFactor,
    });
    this.mesh = new InstancedMesh(geo, material, capacity);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.name = 'footprints';
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.renderOrder = 1;
  }

  /** Presses a print into the ground. `half`: half its length in metres. */
  press(kind: PrintKind, x: number, z: number, yaw: number, half: number, strength: number, left: boolean, time: number): void {
    const hold = strength * this.soft(x, z);
    if (hold < 0.05) return;
    const cell = Math.round(x / CELL) * 65536 + Math.round(z / CELL);
    let i = this.byCell.get(cell) ?? -1;
    if (i < 0) {
      i = this.next;
      this.next = (this.next + 1) % this.capacity;
      this.used = Math.max(this.used, i + 1);
      const was = this.cellOf[i];
      if (!Number.isNaN(was) && this.byCell.get(was) === i) this.byCell.delete(was);
      this.byCell.set(cell, i);
      this.cellOf[i] = cell;
    }
    const y = this.ground(x, z);
    this.n.set(this.ground(x - 0.3, z) - this.ground(x + 0.3, z), 0.6, this.ground(x, z - 0.3) - this.ground(x, z + 0.3)).normalize();
    this.q.setFromUnitVectors(this.up, this.n).multiply(this.turnBy.setFromAxisAngle(this.up, yaw));
    this.at.set(x, y, z).addScaledVector(this.n, 0.012);
    this.size.set(half * 2 * MARGIN, 1, half * 2 * MARGIN);
    this.mesh.setMatrixAt(i, this.m.compose(this.at, this.q, this.size));
    this.info.setXYZW(i, PRINT[kind], time, hold, left ? -1 : 1);
    this.changed = true;
  }

  clear(): void {
    this.byCell.clear();
    this.cellOf.fill(NaN);
    this.next = 0;
    this.used = 0;
    this.changed = true;
  }

  update(): void {
    this.mesh.count = this.used;
    this.mesh.visible = this.used > 0;
    if (!this.changed) return;
    this.changed = false;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.info.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.dispose();
  }
}
