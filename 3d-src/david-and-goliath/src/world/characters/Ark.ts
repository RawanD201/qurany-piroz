import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { damp, easeInOutSine } from '../../core/math';
import type { ArkState, FrameContext } from '../../core/types';
import { ARK_TRACK, LOCATIONS, pointOnPolyline } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

/** Seconds the ark takes on the last stretch of its track into the settlement. */
export const ARK_ARRIVAL_SECONDS = 44;
/** Arc length along ARK_TRACK where the arrival begins (on the slope outside the eastern gate). */
const ARRIVE_FROM_U = ARK_TRACK.length - 96;

function tinted(g: THREE.BufferGeometry, hex: number): THREE.BufferGeometry {
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  if (ng.attributes.uv) ng.deleteAttribute('uv');
  const c = new THREE.Color(hex);
  const n = ng.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return ng;
}

/**
 * The ark (al-tabut), the sign of Talut's kingship: "there shall come unto you
 * the ark … the angels bearing it" (2:248). The Quran does not describe its
 * appearance; it is shown here as a plain chest under a covering cloth, with
 * carrying poles (an artistic reconstruction). The angels are NOT depicted:
 * the ark moves within a soft column of light, a symbolic convention.
 */
export class Ark {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly body: THREE.Mesh;
  private readonly column: THREE.Mesh;
  private readonly hit: THREE.Mesh;
  private readonly light: THREE.PointLight;
  private readonly colU: { uIntensity: THREE.IUniform<number>; uTime: THREE.IUniform<number> };
  private _state: ArkState = 'hidden';
  private t = 0;
  private glow = 0;
  private glowTarget = 0;
  private readonly pos = new THREE.Vector3();
  private heading = 0;

  constructor(
    shared: SharedUniforms,
    private readonly ground: (x: number, z: number) => number,
    private readonly platformTop: number,
  ) {
    this.object.name = 'Ark';
    // Chest (about 1.25 × 0.75 × 0.75 m), covered with a cloth that hangs over its sides; two poles.
    const chest = tinted(new THREE.BoxGeometry(1.25, 0.72, 0.75), 0x8a6a40);
    chest.translate(0, 0.36, 0);
    const cover = tinted(new THREE.BoxGeometry(1.36, 0.1, 0.86), 0x6a7a92);
    cover.translate(0, 0.77, 0);
    const drapeF = tinted(new THREE.BoxGeometry(1.36, 0.42, 0.03), 0x627290);
    drapeF.translate(0, 0.55, 0.43);
    const drapeB = drapeF.clone();
    drapeB.translate(0, 0, -0.86);
    const poleA = tinted(new THREE.CylinderGeometry(0.035, 0.035, 3.0, 6), 0x5a4026);
    poleA.rotateZ(Math.PI / 2);
    poleA.translate(0, 0.26, 0.44);
    const poleB = poleA.clone();
    poleB.translate(0, 0, -0.88);
    const parts = [chest, cover, drapeF, drapeB, poleA, poleB];
    const geo = mergeGeometries(parts, false) as THREE.BufferGeometry;
    for (const p of parts) p.dispose();
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
    mat.name = 'Ark';
    this.body = new THREE.Mesh(geo, mat);
    this.body.castShadow = true;

    this.colU = { uIntensity: { value: 0 }, uTime: shared.uTime };
    const colMat = new THREE.ShaderMaterial({
      name: 'ArkLight',
      uniforms: this.colU,
      vertexShader: /* glsl */ `
        varying vec3 vP;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vP = position;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        uniform float uTime;
        varying vec3 vP;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          // No edge to be seen: it fades out toward its sides, and upwards.
          float rim = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
          float h = clamp(vP.y / 5.0, 0.0, 1.0);
          float fade = (1.0 - h) * (1.0 - h) * smoothstep(0.0, 0.25, vP.y + 0.2);
          float ripple = 0.85 + 0.15 * sin(vP.y * 3.0 - uTime * 1.2);
          float a = rim * fade * ripple * uIntensity * 0.75;
          if (a < 0.003) discard;
          vec3 col = mix(vec3(1.0, 0.86, 0.6), vec3(1.0, 0.97, 0.9), rim);
          gl_FragColor = vec4(col * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    const colGeo = new THREE.CylinderGeometry(1.5, 1.9, 5, 24, 1, true);
    colGeo.translate(0, 2.3, 0);
    this.column = new THREE.Mesh(colGeo, colMat);
    this.column.name = 'ArkLight';
    this.column.renderOrder = 34;
    this.column.frustumCulled = false;

    this.hit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.4), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.userData.hotspot = 'ark';
    this.light = new THREE.PointLight(0xffe2b0, 0, 24, 1.6);
    this.object.add(this.body, this.column, this.hit, this.light);
    this.pickables.push(this.hit);
    this.setState('hidden');
  }

  get state(): ArkState {
    return this._state;
  }

  /** The way its poles point: (sin, cos). */
  get yaw(): number {
    return this.heading + Math.PI / 2;
  }

  setState(s: ArkState, _instant = true): void {
    this._state = s;
    this.t = 0;
    if (s === 'hidden') {
      this.glow = 0;
      this.glowTarget = 0;
    } else if (s === 'arriving') {
      this.placeOnTrack(0);
      this.glow = 0;
      this.glowTarget = 1;
    } else {
      this.pos.set(LOCATIONS.arkRest.x, this.platformTop, LOCATIONS.arkRest.z);
      this.heading = Math.PI / 2;
      this.glowTarget = 0.18;
      this.glow = _instant ? 0.18 : this.glow;
    }
  }

  private placeOnTrack(t: number): void {
    const u = ARRIVE_FROM_U + (ARK_TRACK.length - ARRIVE_FROM_U) * easeInOutSine(t);
    const p = pointOnPolyline(ARK_TRACK, u);
    const g = this.ground(p.x, p.z);
    // Carried at about hip height; it settles onto the platform at the end.
    const carry = 1.0 * (1 - Math.max(0, (t - 0.94) / 0.06));
    this.pos.set(p.x, Math.max(g + carry, t > 0.94 ? this.platformTop : -1e9), p.z);
    this.heading = Math.atan2(-p.tx, -p.tz) + Math.PI / 2;
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.pos).setY(this.pos.y + 0.6);
  }

  update(ctx: FrameContext): void {
    if (this._state === 'arriving') {
      this.t += ctx.dt / ARK_ARRIVAL_SECONDS;
      if (this.t >= 1) this.setState('atRest', false);
      else this.placeOnTrack(this.t);
    }
    this.glow += (this.glowTarget - this.glow) * damp(this._state === 'atRest' ? 0.35 : 1.2, ctx.realDt);
    const visible = this._state !== 'hidden';
    this.body.visible = visible;
    this.hit.visible = visible;
    this.body.position.copy(this.pos);
    this.body.rotation.y = this.heading;
    this.hit.position.copy(this.pos).setY(this.pos.y + 0.9);
    this.column.position.set(this.pos.x, this.pos.y - (this._state === 'atRest' ? 0.4 : 1.0), this.pos.z);
    this.colU.uIntensity.value = this.glow;
    this.column.visible = visible && this.glow > 0.01;
    this.light.position.copy(this.pos).setY(this.pos.y + 1.4);
    this.light.intensity = this.glow * 30;
    this.light.visible = visible && this.glow > 0.01;
  }

  dispose(): void {
    for (const o of [this.body, this.column, this.hit]) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
    this.light.dispose();
    this.object.removeFromParent();
  }
}
