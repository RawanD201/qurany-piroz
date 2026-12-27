/**
 * Light inside the Kaaba. It has no window: by day the sky shines in at the open door,
 * and two small oil lamps burn. The pillars throw their shadows outward from the lamps.
 * Whatever is built with these surfaces is lit as usual outside the door, and by this
 * light alone within the walls.
 */
import type { IUniform, Material, Texture } from 'three';
import { createSurface, type SurfaceKind } from '../build/surfaces';
import type { SharedUniforms } from '../core/uniforms';
import { KAABA, KAABA_DOOR, KAABA_ROOM } from './layout';

/** Pillars in two rows of three, from the side of al-Hijr to the side of Yemen (local x, z). */
export const PILLARS: ReadonlyArray<readonly [number, number]> = [-1, 0, 1].flatMap((i) => [[1.35, i * 3.3] as const, [-1.35, i * 3.3] as const]);
export const PILLAR_RADIUS = 0.2;
/** Flames of the two lamps (local). */
export const LAMPS: ReadonlyArray<readonly [number, number, number]> = [[0, 4.86, 0.75], [-3.72, 4.1, 0.35]];

export interface KaabaLight {
  /** 0..1 how far the door stands open. */
  uDoorOpen: IUniform<number>;
  uPaint: IUniform<Texture | null>;
}

const f = (v: number): string => v.toFixed(3);
const vec = (v: readonly number[]): string => `vec${v.length}(${v.map(f).join(', ')})`;

const VERTEX = /* glsl */ `
varying vec3 vRoomPos;
varying vec3 vRoomNor;
vec3 toRoom(vec3 v) { return vec3(v.x * ${f(Math.cos(KAABA.yaw))} - v.z * ${f(Math.sin(KAABA.yaw))}, v.y, v.x * ${f(Math.sin(KAABA.yaw))} + v.z * ${f(Math.cos(KAABA.yaw))}); }
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uPaint;
uniform float uDoorOpen;
uniform float uTime;
uniform vec3 uSkyFill;
uniform vec3 uKeyColor;
uniform vec3 uKeyDir;
varying vec3 vRoomPos;
varying vec3 vRoomNor;
vec3 toRoom(vec3 v) { return vec3(v.x * ${f(Math.cos(KAABA.yaw))} - v.z * ${f(Math.sin(KAABA.yaw))}, v.y, v.x * ${f(Math.sin(KAABA.yaw))} + v.z * ${f(Math.cos(KAABA.yaw))}); }
/** 1 outside the walls, 0 within. */
float outdoors() { return smoothstep(${f(KAABA_ROOM.halfX - 0.05)}, ${f(KAABA.halfX + 0.05)}, max(abs(vRoomPos.x), abs(vRoomPos.z) - ${f(KAABA_ROOM.halfZ - KAABA_ROOM.halfX)})); }
/** 1 where the sun or the moon can be seen through the open door from here. */
float throughDoor(vec3 p) {
  vec3 k = toRoom(uKeyDir);
  if (k.x < 0.01) return 0.0;
  vec3 q = p + k * ((${f(KAABA.halfX)} - p.x) / k.x);
  vec2 off = abs(q.yz - ${vec([KAABA_DOOR.sill + KAABA_DOOR.height / 2, KAABA_DOOR.z])}) - ${vec([KAABA_DOOR.height / 2, KAABA_DOOR.width / 2])};
  return (1.0 - smoothstep(-0.03, 0.03, max(off.x, off.y))) * uDoorOpen;
}
/** How much of a light at b reaches a past the pillars. */
float pastPillars(vec2 a, vec2 b) {
  vec2 d = b - a;
  float l = max(dot(d, d), 0.0001);
  float lit = 1.0;
#ifndef FEW_SHADOWS
  for (int i = 0; i < 6; i++) {
    float row = floor(float(i) / 2.0) - 1.0;
    vec2 c = vec2((mod(float(i), 2.0) * 2.0 - 1.0) * 1.35, row * 3.3);
    float t = dot(c - a, d) / l;
    if (t < 0.0 || t > 1.0) continue;
    // Softer the farther the pillar stands from the wall it shades.
    float soft = 0.03 + 0.08 * (1.0 - t);
    lit *= mix(1.0, smoothstep(${f(PILLAR_RADIUS)} - soft, ${f(PILLAR_RADIUS)} + soft, length(a + d * t - c)), smoothstep(0.0, 0.05, t));
  }
#endif
  return lit;
}
vec3 lampLight(vec3 p, vec3 n, vec3 at, float flicker) {
  vec3 v = at - p;
  float d2 = dot(v, v);
  float facing = max(dot(n, v) / sqrt(d2 + 0.0001), 0.0);
  return vec3(1.0, 0.57, 0.25) * flicker * (facing * 0.9 + 0.1) * pastPillars(p.xz, at.xz) / (0.35 + d2);
}
/** Light that falls on a surface within the walls. */
vec3 roomLight(vec3 p, vec3 n) {
  vec3 door = ${vec([KAABA.halfX - 0.3, KAABA_DOOR.sill + KAABA_DOOR.height * 0.52, KAABA_DOOR.z])} - p;
  float d2 = dot(door, door);
  vec3 l = door / sqrt(d2 + 0.0001);
  float area = ${f(KAABA_DOOR.width * KAABA_DOOR.height)};
  float seen = area * max(l.x, 0.0) * (max(dot(n, l), 0.0) * 0.85 + 0.15) / (3.1416 * d2 + area);
  // The lit ground before the door shines in with the sky; where the sun itself falls in, the room fills with it.
  vec3 sky = uSkyFill * 1.25 + uKeyColor * max(uKeyDir.y, 0.0) * 0.16;
  float sun = max(dot(toRoom(uKeyDir), vec3(1.0, 0.0, 0.0)), 0.0) * (1.0 - uKeyDir.y);
  vec3 sum = uDoorOpen * (sky * (seen * mix(1.0, pastPillars(p.xz, ${vec([KAABA.halfX, KAABA_DOOR.z])}), 0.55) * 2.7 + 0.03) + uKeyColor * vec3(1.0, 0.86, 0.68) * sun * 0.05);
  float a = 0.93 + 0.05 * sin(uTime * 7.1) + 0.04 * sin(uTime * 12.7 + 1.0);
  float b = 0.93 + 0.05 * sin(uTime * 6.3 + 2.0) + 0.04 * sin(uTime * 14.1);
  sum += lampLight(p, n, ${vec(LAMPS[0])}, a) * 3.3 + lampLight(p, n, ${vec(LAMPS[1])}, b) * 1.3;
  // What the walls send back and forth.
  sum += vec3(1.0, 0.6, 0.32) * (0.034 + 0.012 * n.y);
  // Corners and the foot of the walls gather less.
  vec3 gap = min(vec3(${f(KAABA_ROOM.halfX)}, 0.0, ${f(KAABA_ROOM.halfZ)}) - abs(vec3(p.x, 0.0, p.z)), vec3(1.0));
  float up = min(p.y - ${f(KAABA_ROOM.floor)}, ${f(KAABA_ROOM.ceiling)} - p.y);
  float wide = min(1.0, 0.55 + 0.5 * smoothstep(0.0, 0.9, gap.x)) * min(1.0, 0.55 + 0.5 * smoothstep(0.0, 0.9, gap.z)) * min(1.0, 0.6 + 0.45 * smoothstep(0.0, 0.8, up));
  return sum * mix(1.0, wide, 0.75);
}
/** Glints on metal. */
vec3 roomGlint(vec3 p, vec3 n, vec3 v) {
  vec3 r = reflect(-v, n);
  vec3 sum = vec3(0.0);
  vec3 a = ${vec(LAMPS[0])} - p;
  sum += vec3(1.0, 0.6, 0.28) * pow(max(dot(r, normalize(a)), 0.0), 26.0) * 5.0 / (0.5 + dot(a, a));
  vec3 b = ${vec(LAMPS[1])} - p;
  sum += vec3(1.0, 0.6, 0.28) * pow(max(dot(r, normalize(b)), 0.0), 26.0) * 2.4 / (0.5 + dot(b, b));
  vec3 d = ${vec([KAABA.halfX, KAABA_DOOR.sill + KAABA_DOOR.height * 0.5, KAABA_DOOR.z])} - p;
  sum += uDoorOpen * uSkyFill * pow(max(dot(r, normalize(d)), 0.0), 9.0) * 6.0 / (4.0 + dot(d, d));
  return sum + vec3(1.0, 0.62, 0.34) * 0.05 * (0.5 + 0.5 * r.y);
}
`;

export function kaabaSurface(u: SharedUniforms, light: KaabaLight, kind: SurfaceKind, few: boolean): Material {
  const m = createSurface(u, kind, {
    above: '1.0',
    vertexPars: VERTEX,
    vertexPosition: 'vRoomPos = toRoom((modelMatrix * vec4(transformed, 1.0)).xyz);\nvRoomNor = toRoom(mat3(modelMatrix) * normal);',
    fragmentPars: FRAGMENT,
    light: 'reflectedLight.indirectDiffuse *= outdoors();\nreflectedLight.directDiffuse *= mix(throughDoor(vRoomPos), 1.0, smoothstep(0.5, 0.9, outdoors()));\nreflectedLight.directSpecular *= outdoors();',
    emissive: `{
  float within = 1.0 - outdoors();
  if (within > 0.001) {
    vec3 n = normalize(vRoomNor) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 bent = normalize(n + toRoom(inverseTransformDirection(normal, viewMatrix)) * 0.8);
    totalEmissiveRadiance += within * diffuseColor.rgb * roomLight(vRoomPos, bent);
${kind === 'metal' ? '    totalEmissiveRadiance += within * diffuseColor.rgb * 3.0 * roomGlint(vRoomPos, bent, normalize(toRoom(cameraPosition) - vRoomPos));' : ''}
  }
}`,
    uniforms: { uPaint: light.uPaint, uDoorOpen: light.uDoorOpen, uTime: u.uTime, uSkyFill: u.uSkyFill, uKeyColor: u.uKeyColor, uKeyDir: u.uKeyDir },
  });
  if (few) m.defines = { ...m.defines, FEW_SHADOWS: 1 };
  m.customProgramCacheKey = () => `kaaba:${kind}`;
  return m;
}
