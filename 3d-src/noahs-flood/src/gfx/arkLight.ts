/**
 * Light inside the ark. The hull keeps out the sky, so anything within it is lit
 * by a double row of oil lamps along the aisles, plus a little daylight from the
 * one-cubit window gap and the open side door. Computed analytically per pixel
 * (the lamps form a regular grid), so it costs no real lights and works for the
 * timbers, the animals and the hull's inner faces alike.
 */
import type { WebGLProgramParametersWithUniforms } from 'three';
import type { SharedUniforms } from '../core/uniforms';
import { ARK, CUBIT } from '../world/layout';

/** Lamps hang on the aisle posts. */
export const LAMP_SPACING = 20 * CUBIT;
export const LAMP_Z0 = -ARK.innerHalfZ + 6;
export const LAMP_COUNT = Math.floor((2 * ARK.innerHalfZ - 9) / LAMP_SPACING) + 1;
export const LAMP_X = 4.24;
/** Height of a lamp above the floor of its storey. */
export const LAMP_HEIGHT = 2.35;

const f = (v: number): string => v.toFixed(4);

const PARS = /* glsl */ `
uniform mat4 uArkInv;
uniform float uLampTime;
uniform float uLampOn;
uniform float uDoorOpen;
uniform vec3 uArkDaylight;

float arkInside(vec3 p) {
  return step(abs(p.x), ${f(ARK.innerHalfX + 0.02)}) * step(abs(p.z), ${f(ARK.innerHalfZ + 0.02)}) * step(p.y, ${f(ARK.windowTop + 0.02)});
}

/** rgb: lamplight and daylight reaching ark-local point p with normal n; a: 1 inside the hull. */
vec4 arkInterior(vec3 p, vec3 n) {
  vec3 q = p + n * 0.25;
  if (uLampOn < 0.01 || abs(q.x) > ${f(ARK.innerHalfX + 0.05)} || abs(q.z) > ${f(ARK.innerHalfZ + 0.05)} || q.y < 0.0 || q.y > ${f(ARK.windowTop + 0.02)}) return vec4(0.0);
  float fy = q.y < ${f(ARK.floors[1] - 0.2)} ? ${f(ARK.floors[0])} : (q.y < ${f(ARK.floors[2] - 0.2)} ? ${f(ARK.floors[1])} : ${f(ARK.floors[2])});
  float cell = floor((p.z - ${f(LAMP_Z0)}) / ${f(LAMP_SPACING)});
  vec3 sum = vec3(0.0);
  for (int j = 0; j < 2; j++) {
    float idx = clamp(cell + float(j), 0.0, ${f(LAMP_COUNT - 1)});
    for (int s = 0; s < 2; s++) {
      float side = float(s) * 2.0 - 1.0;
      vec3 L = vec3(side * ${f(LAMP_X)}, fy + ${f(LAMP_HEIGHT)}, ${f(LAMP_Z0)} + idx * ${f(LAMP_SPACING)}) - p;
      float d2 = dot(L, L);
      float ndl = max(dot(n, L) / sqrt(max(d2, 1e-4)) * 0.72 + 0.28, 0.0);
      float ph = idx * 5.1 + side * 2.3 + fy;
      float flick = 0.9 + 0.06 * sin(uLampTime * 7.3 + ph) + 0.04 * sin(uLampTime * 13.1 + ph * 1.7);
      sum += ndl * flick / (0.55 + d2 * 0.2);
    }
  }
  vec3 c = vec3(1.0, 0.63, 0.34) * sum * 1.55 + vec3(0.036, 0.028, 0.022);
  // Daylight: a cubit of sky under the roof, and the doorway while it stands open.
  float window = smoothstep(${f(ARK.floors[2])}, ${f(ARK.wallTop)}, p.y) * smoothstep(3.0, ${f(ARK.innerHalfX)}, abs(p.x));
  vec3 toDoor = vec3(${f(-ARK.innerHalfX)}, ${f(ARK.door.sill + 1.8)}, 0.0) - p;
  float door = uDoorOpen * exp(-dot(toDoor, toDoor) * 0.028) * step(${f(ARK.floors[1] - 0.4)}, p.y) * step(p.y, ${f(ARK.floors[2] - 0.2)});
  c += uArkDaylight * (window * 0.3 + door * 0.85);
  return vec4(c * uLampOn, uLampOn);
}
`;

const APPLY = /* glsl */ `
#include <lights_fragment_end>
{
  vec3 lampW = cameraPosition - transpose(mat3(viewMatrix)) * vViewPosition;
  vec3 lampN = transpose(mat3(viewMatrix)) * normal;
  vec4 lamp = arkInterior((uArkInv * vec4(lampW, 1.0)).xyz, normalize(mat3(uArkInv) * lampN));
  reflectedLight.directDiffuse *= 1.0 - lamp.a;
  reflectedLight.directSpecular *= 1.0 - lamp.a;
  reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * (1.0 - lamp.a) + diffuseColor.rgb * lamp.rgb;
}
`;

/** Adds the interior light to a built-in lit material (call from onBeforeCompile). */
export function applyArkLight(shader: WebGLProgramParametersWithUniforms, u: SharedUniforms): void {
  shader.uniforms.uArkInv = u.uArkInv;
  shader.uniforms.uLampTime = u.uTime;
  shader.uniforms.uLampOn = u.uLampOn;
  shader.uniforms.uDoorOpen = u.uDoorOpen;
  shader.uniforms.uArkDaylight = u.uSkyHorizon;
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${PARS}`)
    .replace('#include <lights_fragment_end>', APPLY);
}
