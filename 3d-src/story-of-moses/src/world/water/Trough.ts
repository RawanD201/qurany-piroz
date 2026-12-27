import * as THREE from 'three';
import type { QualityProfile } from '../../core/types';
import { PASSAGE_LENGTH } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_COMMON, GLSL_FOG, GLSL_OUTPUT, GLSL_SEA, GLSL_SHARED_UNIFORMS, GLSL_SKY, GLSL_WALL_SHADOW } from '../shaders/chunks';

/**
 * The water between the two faces: it churns and sinks away while the sea is torn open and
 * leaves the bed dry; when the sea falls together it pours in over the bed from both sides.
 * position = (s, across -1..1, 0). Not drawn while the passage stands open.
 */
const VERT = /* glsl */ `
${GLSL_SHARED_UNIFORMS}
${GLSL_COMMON}
${GLSL_SEA}
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
varying float vWild;
vec3 at(float s, float u, out float depth) {
  float side = u < 0.0 ? -1.0 : 1.0;
  float lat = abs(u) * (corridorHalfWidth(s) + wallBay(s, side) + 6.0 * smoothstep(0.02, 0.4, gapOpen(s)));
  depth = troughDepth(s, lat, side);
  return vec3(corridorCenterX(s) + side * lat, passageFloorY(s) + depth, -s);
}
void main() {
  float s = position.x;
  float u = position.y;
  float depth;
  float e1;
  vec3 P = at(s, u, depth);
  vec3 Ps = at(s + 3.0, u, e1);
  vec3 Pu = at(s, u + 0.05, e1);
  vec3 N = cross(Pu - P, Ps - P);
  vNormal = length(N) > 1e-5 ? normalize(N) : vec3(0.0, 1.0, 0.0);
  if (vNormal.y < 0.0) vNormal = -vNormal;
  float c = closeU(s);
  float o = openU(s);
  float alive = step(0.001, o) * step(c, 0.7) * max(step(o, 0.999), step(0.001, c));
  vWild = max(1.0 - smoothstep(0.45, 0.95, o), smoothstep(0.02, 0.2, c));
  vDepth = mix(-1.0, depth, alive);
  P.y = mix(-120.0, P.y, alive);
  vWorld = P;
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
varying float vDepth;
varying float vWild;
void main() {
  if (vDepth <= 0.0) discard;
  vec2 p = vWorld.xz;
  float t = uTime;
  vec3 toCam = uCameraPos - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 1e-3);
  float side = p.x < corridorCenterX(-p.y) ? -1.0 : 1.0;
  // Dragged apart, or rushing in: the pattern runs toward or away from the walls.
  float run = uCloseFront > 0.0 ? 1.0 : -1.0;
  vec4 broad = texture2D(uNoiseTex, p * 0.012 + t * 0.006);
  vec2 q = p + (broad.rg - 0.5) * 14.0;
  float f1 = texture2D(uFoamTex, vec2(q.y / 33.0, q.x / 26.0 + side * run * t * 0.22)).r;
  float f2 = texture2D(uWaterTex, vec2(q.y / 12.0 + 0.3, q.x / 9.0 + side * run * t * 0.6)).b;
  float f3 = texture2D(uWaterTex, vec2(q.x / 3.4 + side * run * t * 0.9, q.y / 3.9)).b;
  float near = 1.0 - smoothstep(20.0, 120.0, dist);
  float lace = f1 * 0.34 + f2 * 0.42 + mix(f2, f3, near) * 0.24;
  float amount = clamp(vWild * 0.9 + (1.0 - smoothstep(0.3, 2.2, vDepth)) * 0.25, 0.0, 1.0);
  float edge = mix(0.74, 0.1, amount);
  float foam = smoothstep(edge, edge + 0.32, lace);
  vec2 g = (texture2D(uWaterTex, q / 13.0 + side * run * vec2(t * 0.35, 0.0)).rg - 0.5) * 1.3 + (texture2D(uWaterTex, q / 4.3 + side * run * vec2(t * 0.8, 0.0)).rg - 0.5) * 0.9 * near;
  vec3 N = normalize(vNormal + vec3(g.x, 0.0, g.y) * 0.8);
  vec3 L = normalize(uLightDir);
  float vis = wallShadow(vWorld, L);
  float ndl = max(dot(N, L), 0.0);
  float ao = corridorAO(vWorld);
  vec3 lit = uAmbientSky * ao * (0.72 + 0.28 * N.y) + uLightColor * (0.32 * ndl * vis + 0.04);
  vec3 body = mix(vec3(0.05, 0.13, 0.13), vec3(0.012, 0.06, 0.075), 1.0 - exp(-vDepth * 0.16));
  body = mix(body, vec3(0.16, 0.27, 0.26), vWild * 0.6) * (lit + 0.01);
  vec3 foamC = vec3(0.82, 0.87, 0.88) * lit * (0.6 + 0.5 * lace);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.03;
  float F = 0.02 + 0.6 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 col = mix(body, skyColor(R, 0.0) * ao, F * 0.6);
  col = mix(col, foamC, foam * 0.93);
  // The last of it is a thin sheet, torn into lace as it drains away.
  float sheet = smoothstep(0.0, 0.9, vDepth + (lace - 0.5) * 1.1);
  float alpha = sheet * mix(0.55 + 0.45 * smoothstep(0.3, 3.0, vDepth), 1.0, foam);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(applyFog(col, vWorld), alpha);
  ${GLSL_OUTPUT}
}
`;

export class Trough {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;

  constructor(shared: SharedUniforms, quality: QualityProfile) {
    this.material = new THREE.ShaderMaterial({
      name: 'Trough',
      uniforms: { ...shared },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(Trough.buildGeometry(quality), this.material);
    this.mesh.name = 'Trough';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 9;
    this.mesh.visible = false;
  }

  static buildGeometry(q: QualityProfile): THREE.BufferGeometry {
    const across = Math.max(16, Math.round(30 / q.waterSpacing));
    const along = Math.max(200, Math.round(PASSAGE_LENGTH / (4.2 * q.waterSpacing)));
    const pos: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= along; i++) {
      for (let j = 0; j <= across; j++) pos.push((PASSAGE_LENGTH * i) / along, -1 + (2 * j) / across, 0);
    }
    for (let i = 0; i < along; i++) {
      for (let j = 0; j < across; j++) {
        const a = i * (across + 1) + j;
        const b = a + across + 1;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(index);
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -PASSAGE_LENGTH / 2), PASSAGE_LENGTH);
    return geo;
  }

  setQuality(q: QualityProfile): void {
    this.mesh.geometry.dispose();
    this.mesh.geometry = Trough.buildGeometry(q);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
