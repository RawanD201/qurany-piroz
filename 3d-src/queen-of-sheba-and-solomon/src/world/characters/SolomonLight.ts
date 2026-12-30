import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { damp } from '../../core/math';
import { PERSON, type Body, type Embodied } from '../../controls/solid/bodies';
import type { FrameContext, SolomonState, WorldSystem } from '../../core/types';
import { PLACES } from '../layout';

function merged(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const ready = parts.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    for (const k of Object.keys(ng.attributes)) if (k !== 'position' && k !== 'normal') ng.deleteAttribute(k);
    return ng;
  });
  const geo = mergeGeometries(ready, false) as THREE.BufferGeometry;
  for (const p of ready) p.dispose();
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

const NONE: readonly Body[] = [];

/** A dignified robed outline, standing (no face, no features). */
function standingShape(): THREE.BufferGeometry {
  const prof: Array<[number, number]> = [
    [0.0, 0.0],
    [0.38, 0.0],
    [0.35, 0.4],
    [0.28, 0.95],
    [0.26, 1.24],
    [0.28, 1.42],
    [0.21, 1.53],
    [0.08, 1.58],
    [0.0, 1.58],
  ];
  const body = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 20);
  body.scale(1.12, 1, 0.82);
  const head = new THREE.SphereGeometry(0.125, 18, 14);
  head.scale(1, 1.1, 1);
  head.translate(0, 1.72, 0);
  const cap = new THREE.SphereGeometry(0.14, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45);
  cap.translate(0, 1.75, 0);
  return merged([body, head, cap]);
}

/** Seated on the seat of the dais (hips at 0.72 m, facing +z). */
function seatedShape(): THREE.BufferGeometry {
  const prof: Array<[number, number]> = [
    [0.0, 0.66],
    [0.32, 0.66],
    [0.28, 0.95],
    [0.26, 1.2],
    [0.28, 1.38],
    [0.21, 1.49],
    [0.08, 1.54],
    [0.0, 1.54],
  ];
  const torso = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 20);
  torso.scale(1.12, 1, 0.82);
  const lap = new THREE.BoxGeometry(0.56, 0.2, 0.62);
  lap.translate(0, 0.74, 0.26);
  const shins = new THREE.CylinderGeometry(0.26, 0.34, 0.68, 14);
  shins.scale(1.05, 1, 0.7);
  shins.translate(0, 0.34, 0.5);
  const head = new THREE.SphereGeometry(0.125, 18, 14);
  head.scale(1, 1.1, 1);
  head.translate(0, 1.68, 0.02);
  const cap = new THREE.SphereGeometry(0.14, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45);
  cap.translate(0, 1.71, 0.02);
  return merged([torso, lap, shins, head, cap]);
}

/**
 * Prophet Solomon is never depicted with a face or as a portrait. He is
 * represented by a calm, featureless figure of light — an artistic convention
 * of this experience, not a claim that he emitted light.
 */
export class SolomonLight implements WorldSystem, Embodied {
  readonly object = new THREE.Group();
  private readonly body: Body[] = [{ x: 0, z: 0, r: PERSON.r + 0.15, y0: 0, y1: 0 }];
  readonly pickables: THREE.Object3D[] = [];
  state: SolomonState = 'hidden';
  private readonly standing: THREE.Group;
  private readonly seated: THREE.Group;
  private readonly halo: THREE.Mesh;
  private readonly u = { uTime: { value: 0 }, uOpacity: { value: 0 } };
  private readonly haloU = { uOpacity: { value: 0 } };
  private readonly mats: THREE.Material[] = [];
  private opacity = 0;
  private pending: SolomonState | null = null;

  constructor() {
    this.object.name = 'SolomonLight';
    const inner = new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vV;
        varying float vY;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          vY = position.y;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uOpacity;
        varying vec3 vN;
        varying vec3 vV;
        varying float vY;
        void main() {
          float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
          float rim = pow(f, 2.2);
          float drift = 0.9 + 0.1 * sin(vY * 9.0 - uTime * 1.3);
          vec3 core = vec3(1.0, 0.95, 0.84);
          vec3 col = core * (0.72 + 0.9 * rim) * drift;
          float a = (0.62 + 0.38 * rim) * uOpacity;
          gl_FragColor = vec4(col, a);
          // These are screen colours: made linear, so that both ways of drawing show them alike.
          gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    const outer = new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vec3 p = position + normal * 0.07;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
          float a = pow(f, 1.6) * 0.55 * uOpacity;
          gl_FragColor = vec4(vec3(1.0, 0.88, 0.62) * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      fog: false,
    });
    this.mats.push(inner, outer);
    const build = (geo: THREE.BufferGeometry): THREE.Group => {
      const g = new THREE.Group();
      const a = new THREE.Mesh(geo, inner);
      const b = new THREE.Mesh(geo, outer);
      a.renderOrder = 25;
      b.renderOrder = 26;
      g.add(a, b);
      return g;
    };
    this.standing = build(standingShape());
    this.seated = build(seatedShape());
    const haloMat = new THREE.ShaderMaterial({
      uniforms: this.haloU,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          mv.xy += position.xy;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float a = pow(max(0.0, 1.0 - d), 2.2) * 0.32 * uOpacity;
          gl_FragColor = vec4(vec3(1.0, 0.9, 0.7) * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.mats.push(haloMat);
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.8), haloMat);
    this.halo.renderOrder = 24;
    this.halo.frustumCulled = false;
    this.object.add(this.standing, this.seated, this.halo);
    this.object.traverse((o) => (o.userData.hotspot = 'solomon'));
    this.pickables.push(this.standing, this.seated);
    this.object.visible = false;
  }

  setState(s: SolomonState, instant: boolean): void {
    if (instant || this.opacity < 0.02) {
      this.place(s);
      this.opacity = instant ? (s === 'hidden' ? 0 : 1) : this.opacity;
      this.pending = null;
      return;
    }
    // Fade out, move, fade in.
    this.pending = s;
  }

  private place(s: SolomonState): void {
    this.state = s;
    this.object.visible = s !== 'hidden';
    this.standing.visible = s === 'courtyard' || s === 'glassHall';
    this.seated.visible = s === 'enthroned';
    if (s === 'courtyard') {
      this.object.position.set(PLACES.solomonPortico.x, PLACES.solomonPortico.y, PLACES.solomonPortico.z);
      this.object.rotation.y = 0;
    } else if (s === 'enthroned') {
      this.object.position.set(PLACES.solomonSeat.x, PLACES.solomonSeat.y, PLACES.solomonSeat.z + 0.05);
      this.object.rotation.y = 0;
    } else if (s === 'glassHall') {
      this.object.position.set(PLACES.solomonGlass.x, PLACES.solomonGlass.y, PLACES.solomonGlass.z);
      this.object.rotation.y = Math.PI / 2;
    }
    this.halo.position.set(0, this.seated.visible ? 1.15 : 1.15, -0.25);
  }

  get bodies(): readonly Body[] {
    if (!this.object.visible) return NONE;
    const [b] = this.body;
    const p = this.object.position;
    b.x = p.x;
    b.z = p.z;
    b.y0 = p.y;
    b.y1 = p.y + PERSON.h + 0.12;
    return this.body;
  }

  focus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.object.position).setY(this.object.position.y + 1.2);
  }

  update(ctx: FrameContext): void {
    this.u.uTime.value = ctx.time;
    let target = this.state === 'hidden' ? 0 : 1;
    if (this.pending !== null) {
      target = 0;
      if (this.opacity < 0.03) {
        this.place(this.pending);
        this.pending = null;
      }
    }
    this.opacity += (target - this.opacity) * damp(this.pending !== null ? 4 : 2, ctx.realDt);
    if (this.state === 'hidden' && this.opacity < 0.01) this.object.visible = false;
    this.u.uOpacity.value = this.opacity;
    this.haloU.uOpacity.value = this.opacity;
  }

  dispose(): void {
    this.object.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const m of this.mats) m.dispose();
    this.object.removeFromParent();
  }
}
