// A crowd that walks along a path of its own (round the Kaaba, tawaf-crowd.ts; between Safa and Marwah,
// sai-crowd.ts), with the figures of figures.ts. The graphics card moves everyone from the time
// alone: each person goes along their lane at their pace, facing the way they go, their legs and arms
// swinging with their stride, so the crowd moves with almost no work per frame here. Each dress is
// drawn in three versions, the most detailed for the people nearest the visitor; twice a second (or when the visitor moves) everyone is sorted again by where they have walked
// to. They cast no shadows (the shadow map is drawn once and kept, environment.ts); they receive them.
//
// Whoever comes right up to the camera, or between it and the visitor's own pilgrim, fades out (in a
// fine pattern of dots, so nothing has to be sorted), and the people nearest the pilgrim step aside.

import { Color, Group, InstancedBufferAttribute, InstancedMesh, Vector3, type Sphere } from 'three';
import type { Vec2 } from '../data/layout';
import type { WalkerDress } from '../data/tawaf-crowd';
import { KNEE, buildFigure, clothColor, contactShadow, figureMaterial, skinColor, walkingFigure } from './figures';
import type { InteriorLight } from './interior-light';

/** How far a stride carries the walker (one swing forward and back of a leg), metres. */
const STRIDE = 1.25;
/** How far the arms and legs swing either way, radians. */
const SWING = 0.26;
/** Up to these distances walkers are drawn closely and plainly (metres), and beyond them simply. */
const LEVELS = [
  ['near', 10],
  ['walk', 32],
  ['far', Infinity],
] as const;
/** How often (seconds) they are sorted again. */
const RESORT = 0.5;

export interface Walker {
  /** What the path makes of these four numbers is its own affair; the last is the stride's start. */
  orbit: readonly [number, number, number, number];
  dress: WalkerDress;
  shade: number;
  skin: number;
  stature: number;
}

export interface WalkersPath {
  /**
   * GLSL: `void walkPath( vec4 orbit, float time, out vec2 at, out vec2 turn, out float pace )`, giving the
   * place (x, z), the cosine and sine of the turn about +Y (0 faces −Z), and the pace in metres a second.
   */
  glsl: string;
  /** The same place, for sorting. */
  at(walker: Walker, seconds: number): Vec2;
}

export interface Walkers {
  group: Group;
  /** Moves the crowd on to `seconds`, seen from `eye`. */
  animate(eye: Vector3, seconds: number): void;
  /** The people nearest this point step aside from it (null: nobody walks among them). */
  makeWayFor(at: Vec2 | null): void;
  dispose(): void;
}

export function buildWalkers(name: string, walkers: readonly Walker[], path: WalkersPath, bounds: Sphere, light: InteriorLight | null = null): Walkers {
  const group = new Group();
  group.name = name;
  const time = { value: 0 };
  // Where the visitor's pilgrim is (x, z), and how much room is made for them (0 or 1).
  const guest = { value: new Vector3(0, 0, 0) };
  const declare = `uniform float walkTime;
        uniform vec3 walkGuest;
        attribute vec4 orbit;
        varying float vWalkerFade;
        ${path.glsl}
        // Those within 1.3 m of the pilgrim drift to the side they are already on, without touching them.
        vec2 walkAside( vec2 at, vec2 turn ) {
          vec2 toRight = vec2( turn.x, -turn.y );
          vec2 fromGuest = at - walkGuest.xy;
          float room = walkGuest.z * ( 1.0 - smoothstep( 0.35, 1.7, length( fromGuest ) ) );
          float sideways = dot( fromGuest, toRight );
          return at + toRight * ( room * 0.8 * sideways / ( abs( sideways ) + 0.12 ) );
        }
        // Someone between the camera and the pilgrim fades.
        float walkFade( vec2 at ) {
          vec2 line = walkGuest.xy - cameraPosition.xz;
          float t = clamp( dot( at - cameraPosition.xz, line ) / max( dot( line, line ), 0.01 ), 0.0, 1.0 );
          float off = length( at - cameraPosition.xz - line * t );
          float blocks = ( 1.0 - smoothstep( 0.4, 0.85, off ) ) * ( 1.0 - smoothstep( 0.8, 0.95, t ) );
          return 1.0 - 0.85 * walkGuest.z * blocks * ( 1.0 - step( 4.5, cameraPosition.y ) );
        }`;
  const fade = `
        float walkerFade = min( vWalkerFade, smoothstep( 0.45, 1.5, walkerNearness ) );
        if ( walkerFade < 0.99 && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) >= walkerFade ) discard;`;
  // Only the nearest version can fade: a material that may skip pixels is slower to draw.
  const makeMaterial = (fades: boolean) => figureMaterial(`${name}${fades ? '-near' : ''}`, (shader) => {
    shader.uniforms.walkTime = time;
    shader.uniforms.walkGuest = guest;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        ${declare}
        attribute float stature;
        attribute float swing;
        attribute vec2 pivot;
        attribute float bend;`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `vec2 walkAt;
        vec2 walkTurn;
        float walkPace;
        walkPath( orbit, walkTime, walkAt, walkTurn, walkPace );
        vWalkerFade = walkFade( walkAt );
        float strideAngle = 6.28318 * walkPace / ${STRIDE.toFixed(2)} * walkTime + orbit.w;
        float stride = sin(strideAngle);
        float limb = swing * ${SWING.toFixed(2)} * stride;
        float limbCos = cos(limb);
        float limbSin = sin(limb);
        // The knee bends as its leg swings forward.
        float knee = -bend * 0.45 * max(0.0, swing * cos(strideAngle));
        float kneeCos = cos(knee);
        float kneeSin = sin(knee);
        #include <beginnormal_vertex>
        objectNormal.yz = vec2(objectNormal.y * kneeCos - objectNormal.z * kneeSin, objectNormal.y * kneeSin + objectNormal.z * kneeCos);
        objectNormal.yz = vec2(objectNormal.y * limbCos - objectNormal.z * limbSin, objectNormal.y * limbSin + objectNormal.z * limbCos);
        objectNormal = vec3(objectNormal.x * walkTurn.x + objectNormal.z * walkTurn.y, objectNormal.y, -objectNormal.x * walkTurn.y + objectNormal.z * walkTurn.x);`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec2 fromKnee = transformed.yz - vec2(${KNEE[0].toFixed(2)}, ${KNEE[1].toFixed(2)});
        transformed.yz = vec2(${KNEE[0].toFixed(2)}, ${KNEE[1].toFixed(2)}) + vec2(fromKnee.x * kneeCos - fromKnee.y * kneeSin, fromKnee.x * kneeSin + fromKnee.y * kneeCos);
        vec2 fromPivot = transformed.yz - pivot;
        transformed.yz = pivot + vec2(fromPivot.x * limbCos - fromPivot.y * limbSin, fromPivot.x * limbSin + fromPivot.y * limbCos);
        // The robe below the hips sways with the step: forward on the side of the leading leg.
        float skirt = max(0.0, 0.9 - transformed.y) / 0.9 * (1.0 - abs(swing));
        transformed.z -= 0.06 * stride * clamp(transformed.x / 0.18, -1.0, 1.0) * skirt;
        transformed *= stature;
        transformed.y += 0.012 * abs(stride);
        transformed = vec3(transformed.x * walkTurn.x + transformed.z * walkTurn.y, transformed.y, -transformed.x * walkTurn.y + transformed.z * walkTurn.x);
        transformed.xz += walkAside( walkAt, walkTurn );`
      );
    if (!fades) return;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vWalkerFade;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n        float walkerNearness = length( vViewPosition );${fade}`);
  });
  const materials = { fading: makeMaterial(true), solid: makeMaterial(false) };
  light?.apply(materials.fading);
  light?.apply(materials.solid);

  const color = new Color();
  const batchMesh = (dress: WalkerDress, detail: 'near' | 'walk' | 'far', capacity: number) => {
    const geometry = buildFigure(walkingFigure(dress), detail);
    geometry.setAttribute('orbit', new InstancedBufferAttribute(new Float32Array(capacity * 4), 4));
    geometry.setAttribute('stature', new InstancedBufferAttribute(new Float32Array(capacity), 1));
    geometry.setAttribute('skinTone', new InstancedBufferAttribute(new Float32Array(capacity * 3), 3));
    const mesh = new InstancedMesh(geometry, detail === 'near' ? materials.fading : materials.solid, capacity);
    mesh.setColorAt(0, color);
    mesh.boundingSphere = bounds;
    mesh.receiveShadow = true;
    mesh.count = 0;
    group.add(mesh);
    return mesh;
  };
  const batches: { members: Walker[]; meshes: InstancedMesh[] }[] = [];
  for (const dress of ['ihram', 'abaya', 'kufi'] as WalkerDress[]) {
    const members = walkers.filter((w) => w.dress === dress);
    if (members.length === 0) continue;
    batches.push({ members, meshes: LEVELS.map(([detail]) => batchMesh(dress, detail, members.length)) });
  }
  const place = (mesh: InstancedMesh, slot: number, w: Walker) => {
    (mesh.geometry.getAttribute('orbit').array as Float32Array).set(w.orbit, slot * 4);
    (mesh.geometry.getAttribute('stature').array as Float32Array)[slot] = w.stature;
    skinColor(w.skin, color).toArray(mesh.geometry.getAttribute('skinTone').array, slot * 3);
    mesh.setColorAt(slot, clothColor(w.dress, w.shade, color));
  };
  let sortedAt = -Infinity;
  const sortedFrom = new Vector3(Infinity, 0, 0);
  /** Hands each walker to the detailed or the simple version, by where they are at time `t`. */
  const sort = (eye: Vector3, t: number) => {
    sortedAt = t;
    sortedFrom.copy(eye);
    for (const { members, meshes } of batches) {
      for (const mesh of meshes) mesh.count = 0;
      for (const w of members) {
        const p = path.at(w, t);
        const dx = p.x - eye.x;
        const dz = p.z - eye.z;
        const mesh = meshes[LEVELS.findIndex(([, reach]) => Math.hypot(dx, dz, eye.y) < reach)];
        place(mesh, mesh.count++, w);
      }
      for (const mesh of meshes) {
        for (const attribute of ['orbit', 'stature', 'skinTone']) mesh.geometry.getAttribute(attribute).needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
  };

  // A soft shadow under each walker, carried along with them.
  const shadow = contactShadow();
  shadow.material.onBeforeCompile = (shader) => {
    shader.uniforms.walkTime = time;
    shader.uniforms.walkGuest = guest;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${declare}`).replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
        vec2 walkAt;
        vec2 walkTurn;
        float walkPace;
        walkPath( orbit, walkTime, walkAt, walkTurn, walkPace );
        vWalkerFade = walkFade( walkAt );
        transformed = vec3(transformed.x * 0.36, 0.022, transformed.z * 0.42);
        transformed = vec3(transformed.x * walkTurn.x + transformed.z * walkTurn.y, transformed.y, -transformed.x * walkTurn.y + transformed.z * walkTurn.x);
        transformed.xz += walkAside( walkAt, walkTurn );`
    );
  };
  shadow.material.customProgramCacheKey = () => `${name}-shadow`;
  const shadowOrbit = new Float32Array(walkers.length * 4);
  walkers.forEach((w, i) => shadowOrbit.set(w.orbit, i * 4));
  shadow.geometry.setAttribute('orbit', new InstancedBufferAttribute(shadowOrbit, 4));
  const shadows = new InstancedMesh(shadow.geometry, shadow.material, walkers.length);
  shadows.boundingSphere = bounds;
  group.add(shadows);

  return {
    group,
    animate(eye: Vector3, seconds: number) {
      // Wrapped so the shader's arithmetic keeps its precision (a jump once an hour).
      const t = seconds % 3600;
      time.value = t;
      if (group.visible && (Math.abs(t - sortedAt) > RESORT || sortedFrom.distanceTo(eye) > 2)) sort(eye, t);
    },
    makeWayFor(at: Vec2 | null) {
      if (at) guest.value.set(at.x, at.z, 1);
      else guest.value.z = 0;
    },
    dispose() {
      for (const { meshes } of batches) {
        for (const mesh of meshes) {
          mesh.geometry.dispose();
          mesh.dispose();
        }
      }
      materials.fading.dispose();
      materials.solid.dispose();
      shadow.geometry.dispose();
      shadow.material.dispose();
      shadows.dispose();
    },
  };
}
