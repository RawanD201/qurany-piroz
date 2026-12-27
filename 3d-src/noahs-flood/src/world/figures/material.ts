/**
 * Materials of the animals and the people: the walk, the small movements of a
 * living body, and surfaces that read as hair, wool, hide, horn, eyes and
 * woven cloth. All of it runs on the GPU, from a few numbers per figure, and the
 * shadows walk along. The steps themselves are in gait.ts.
 *
 * Per instance: aFade — opacity, neck base (y, z), a number of its own (0..1);
 *               aGait — phase of the stride in radians, 0 standing .. 1 walking,
 *                       reach of a step (metres), how far the feet stand forward
 *                       of the body on a slope,
 *               aFeet — height of the ground under each foot, above or below the
 *                       plane the body stands on.
 */
import { BackSide, DoubleSide, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import type { SharedUniforms } from '../../core/uniforms';
import { applyArkLight } from '../../gfx/arkLight';
import { BUMP_GLSL } from '../../gfx/glsl';
import { ANIMAL_LIFT, ANIMAL_ROLL, ANIMAL_SLIDE, GAIT_GLSL, PERSON_LIFT, PERSON_ROLL, SINK } from './gait';

const vec = (k: readonly number[]): string => `vec3(${k.map((x) => x.toFixed(4)).join(', ')})`;

/** Four-beat walk: hind, then the fore on the same side, then the other two. */
const ANIMAL_MOVE = /* glsl */ `
attribute vec4 aFade;
attribute vec4 aGait;
attribute vec4 aFeet;
attribute vec4 aLeg;
attribute vec2 aSole;
attribute vec4 aHip;
attribute vec4 aMove;
uniform float uTime;
varying float vFade;
${GAIT_GLSL}
void move(inout vec3 p, inout vec3 n) {
  float seed = aFade.w * 6.2831853;
  float go = aGait.y;
  float cyc = aGait.x * 0.15915494;
  float leg = aHip.w;
  // The lioness has no mane: it is drawn in to the neck beneath it.
  if (gl_InstanceID == 1 && aMove.w > 0.0 && aMove.z > 0.0) {
    vec2 dir = vec2(0.515, 0.857);
    vec2 c = vec2(0.86, 0.42) + dir * clamp(dot(p.yz - vec2(0.86, 0.42), dir), 0.0, 0.46);
    vec3 d = normalize(vec3(p.x, p.yz - c));
    p = mix(p, vec3(d.x * 0.105, c + d.yz * 0.128), aMove.w);
    n = normalize(mix(n, d, aMove.w));
  }
  float sink = go * aGait.z * ${SINK.toFixed(4)};
  if (leg > 0.0) {
    float hind = step(2.5, aLeg.x);
    float right = 1.0 - step(0.25, fract(aLeg.x * 0.5));
    float ph = fract(cyc + right * 0.5 + (1.0 - hind) * 0.25);
    float ground = hind > 0.5 ? (right > 0.5 ? aFeet.w : aFeet.z) : (right > 0.5 ? aFeet.y : aFeet.x);
    vec2 q = p.yz;
    vec2 m = n.yz;
    stepLeg(q, m, aHip.xy, vec2(aHip.z, aLeg.w), aLeg.yz, aSole,
      footAlong(ph) * aGait.z * go + aGait.w, footLift(ph) * ${ANIMAL_LIFT.toFixed(4)} * aHip.x * go, footPitch(ph, ${vec(ANIMAL_ROLL)}) * go,
      ground, sink, ${ANIMAL_SLIDE.toFixed(4)},
      1.0 - smoothstep(aLeg.y * 0.8, aLeg.y * 1.15, p.y), 1.0 - smoothstep(aHip.z * 0.88, aHip.z * 1.1, p.y));
    p.y -= sink;
    p.yz = mix(p.yz, q, leg);
    n.yz = mix(n.yz, m, leg);
  } else p.y -= sink;
  // Tail: swings from side to side, now and then a flick.
  float t = aMove.y;
  if (t > 0.0) {
    float flick = pow(max(sin(uTime * 0.7 + seed * 3.0), 0.0), 8.0);
    float s = sin(uTime * (1.1 + flick * 0.4) + seed) * (0.06 + 0.16 * flick) + sin(aGait.x + 0.6) * 0.07 * go;
    p.x += s * t * t * p.y * 0.8;
    p.z -= t * t * 0.03 * go;
  }
  // Breathing.
  p.x *= 1.0 + 0.012 * sin(uTime * 1.5 + seed * 2.0) * (1.0 - leg) * (1.0 - aMove.x);
  // Head: nods with the stride; at rest it looks about and sometimes sinks.
  float h = aMove.x;
  if (h > 0.0) {
    float rest = 1.0 - go;
    float a = -sin(aGait.x * 2.0 + 0.9) * 0.055 * go
      - rest * (0.05 * sin(uTime * 0.53 + seed) + 0.34 * smoothstep(0.35, 0.95, sin(uTime * 0.17 + seed * 2.3)));
    float yaw = rest * 0.42 * h * (smoothstep(0.1, 0.8, sin(uTime * 0.21 + seed * 1.7)) - smoothstep(0.1, 0.8, sin(uTime * 0.16 + seed * 4.1)));
    p.yz = turn(p.yz, aFade.yz, a * h);
    n.yz = turnDir(n.yz, a * h);
    float s = sin(yaw), k = cos(yaw);
    p.z -= aFade.z;
    p.xz = vec2(p.x * k + p.z * s, p.z * k - p.x * s);
    p.z += aFade.z;
    n.xz = vec2(n.x * k + n.z * s, n.z * k - n.x * s);
  }
  // An elephant's ears fan slowly.
  if (aMove.w > 0.0 && aMove.z < 0.0) p.x += sign(position.x) * aMove.w * aMove.w * (0.09 + 0.1 * sin(uTime * 1.25 + seed));
  // The trunk of the body rises and sways with each step.
  p.y += sin(aGait.x * 2.0) * 0.008 * go * p.y * (1.0 - leg);
  p.x += sin(aGait.x) * 0.012 * go * (1.0 - leg);
}
`;

/**
 * People walk under long clothes: the feet and the hem swing with the stride,
 * the arms against it. aLimb: which leg (−1 left, +1 right, 0 robe), share of the
 * leg's swing, share of the arm's swing (signed by side), how loose the cloth is.
 */
const PERSON_MOVE = /* glsl */ `
attribute vec4 aFade;
attribute vec4 aGait;
attribute vec4 aFeet;
attribute vec4 aLimb;
uniform float uTime;
uniform vec2 uWind;
varying float vFade;
${GAIT_GLSL}
void move(inout vec3 p, inout vec3 n) {
  float seed = aFade.w * 6.2831853;
  float go = aGait.y;
  float cyc = aGait.x * 0.15915494;
  const vec2 hip = vec2(0.92, 0.0);
  if (aLimb.y > 0.0) {
    // The robe follows whichever leg is nearer; the feet follow their own.
    float side = aLimb.x == 0.0 ? smoothstep(-0.13, 0.13, p.x) : step(0.0, aLimb.x);
    float phL = fract(cyc), phR = fract(cyc + 0.5);
    vec2 q = p.yz;
    vec2 m = n.yz;
    if (aLimb.x != 0.0) {
      float ph = side > 0.5 ? phR : phL;
      stepLeg(q, m, hip, vec2(0.49, 0.015), vec2(0.09, -0.03), vec2(0.155, -0.07),
        footAlong(ph) * aGait.z * go, footLift(ph) * ${PERSON_LIFT.toFixed(4)} * go, footPitch(ph, ${vec(PERSON_ROLL)}) * go,
        side > 0.5 ? aFeet.y : aFeet.x, 0.0, 0.0,
        1.0 - smoothstep(0.07, 0.115, p.y), 1.0 - smoothstep(0.42, 0.56, p.y));
    } else {
      float reach = mix(footAlong(phL), footAlong(phR), side) * aGait.z * 1.06 * go;
      float up = mix(footLift(phL), footLift(phR), side) * go;
      float knee = -up * 0.6 * (1.0 - smoothstep(0.42, 0.56, p.y));
      q = turn(q, vec2(0.49, 0.02), knee); m = turnDir(m, knee);
      float a = reach + up * 0.16;
      q = turn(q, hip, a); m = turnDir(m, a);
      q.x += mix(aFeet.x, aFeet.y, side) * 0.7;
    }
    p.yz = mix(p.yz, q, aLimb.y);
    n.yz = mix(n.yz, m, aLimb.y);
  }
  if (aLimb.z != 0.0) {
    float a = -sin(aGait.x) * sign(aLimb.z) * 0.3 * go + 0.03 * sin(uTime * 0.6 + seed) * (1.0 - go);
    p.yz = mix(p.yz, turn(p.yz, vec2(1.4, -0.01), a), abs(aLimb.z));
  }
  // Wind in loose cloth, breathing, and shifting weight while standing.
  float w = aLimb.w * aLimb.w;
  vec2 windL = uWind;
  p.x += w * windL.x * 0.09 * (0.6 + sin(uTime * 2.7 + p.y * 5.0 + seed));
  p.z += w * windL.y * 0.09 * (0.6 + sin(uTime * 2.3 + p.y * 4.0 + p.x * 6.0 + seed));
  float rise = clamp(p.y / 1.5, 0.0, 1.0);
  p.x += rise * rise * (0.012 * sin(uTime * 0.45 + seed) * (1.0 - go) + 0.014 * sin(aGait.x) * go);
  p.y += rise * cos(aGait.x * 2.0) * 0.014 * go;
}
`;

const DITHER = /* glsl */ `
if (vFade < 0.999) {
  float dth = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
  if (dth > vFade) discard;
}
`;

const SURFACE = /* glsl */ `
varying float vFade;
varying vec3 vAt;
varying vec3 vFacing;
varying vec4 vSkin;
varying float vPart;
uniform sampler2D uNoiseTex;
uniform float uWetness;
uniform vec3 uSkyHorizon;
float gRough;
float gSheen;
${BUMP_GLSL}
float gHeight;
`;

/** vSkin: how much of each coat (hide, wool, horn, eye; the rest is hair). vPart: share of a leg. */
const ANIMAL_COLOR = /* glsl */ `
#include <color_fragment>
{
  vec3 w = abs(vFacing);
  w = w * w * w; w /= w.x + w.y + w.z;
  // Hair lies back along the body and down the legs.
  float down = clamp(vPart * 1.5, 0.0, 1.0);
  vec3 q = vAt;
  float side = mix(texture2D(uNoiseTex, vec2(q.z * 0.7 + q.y * 0.3, q.y * 3.9 - q.z * 0.8)).a, texture2D(uNoiseTex, vec2(q.y * 0.7, q.z * 3.9)).a, down);
  float top = texture2D(uNoiseTex, vec2(q.z * 0.7, q.x * 3.9)).a;
  float front = texture2D(uNoiseTex, vec2(q.y * 0.7, q.x * 3.9)).a;
  float hair = side * w.x + top * w.y + front * w.z;
  float broad = texture2D(uNoiseTex, vec2(q.z * 0.21 + q.x * 0.13, q.y * 0.24)).r;
  float isHide = vSkin.x, isWool = vSkin.y, isHorn = vSkin.z, isEye = vSkin.w;
  float isHair = max(1.0 - isHide - isWool - isHorn - isEye, 0.0);
  // Wool: small tight locks. Hide: a net of creases, closer on the legs and trunk.
  float locks = 1.0 - (texture2D(uNoiseTex, q.zy * vec2(2.3, 2.7) + q.x * 0.6).b * w.x + texture2D(uNoiseTex, q.zx * 2.4).b * w.y + texture2D(uNoiseTex, q.xy * 2.5).b * w.z);
  float crease = texture2D(uNoiseTex, vec2(q.z * 0.55, q.y * 0.95)).b * w.x + texture2D(uNoiseTex, q.zx * 0.7).b * w.y + texture2D(uNoiseTex, vec2(q.x * 0.6, q.y * 1.0)).b * w.z;
  float fine = 1.0 - texture2D(uNoiseTex, vec2(q.z + q.x, q.y * 1.7) * 2.6).b;
  crease = 1.0 - smoothstep(0.42, 0.8, crease);
  diffuseColor.rgb *= 1.0 + isHair * ((hair - 0.5) * 0.42 + (broad - 0.5) * 0.3)
    + isWool * ((locks - 0.6) * 0.75 + (broad - 0.5) * 0.2)
    + isHide * ((crease - 0.8) * 0.16 + (fine - 0.6) * 0.3 + (broad - 0.5) * 0.35);
  diffuseColor.rgb *= mix(1.0, 0.72, uWetness * 0.6 * (1.0 - isEye));
  gHeight = isHair * hair * 0.0015 + isWool * locks * 0.012 + isHide * (crease * 0.004 + fine * 0.0045);
  gRough = isHair * (0.66 - 0.12 * hair) + isWool * 0.96 + isHide * 0.8 + isHorn * 0.42 + isEye * 0.06 - uWetness * 0.22 * (1.0 - isEye);
  gSheen = isHair * 0.5 + isWool * 0.75 + isHide * 0.12;
}
`;

/** Woven cloth: vSkin: 0 skin .. 1 cloth, height of the weave, unused, unused. */
const PERSON_COLOR = /* glsl */ `
#include <color_fragment>
{
  float cloth = vSkin.x;
  float around = atan(vAt.x, vAt.z) * 0.24;
  float slub = texture2D(uNoiseTex, vec2(around * 0.8, vAt.y * 5.2)).a;
  float warp = texture2D(uNoiseTex, vec2(around * 6.4, vAt.y * 0.7)).a;
  float worn = texture2D(uNoiseTex, vec2(around * 0.8, vAt.y * 0.7) + vSkin.w).r;
  diffuseColor.rgb *= 1.0 + cloth * ((slub - 0.5) * 0.2 + (warp - 0.5) * 0.18 + (worn - 0.5) * 0.36);
  // Dust of the road on the hem.
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.26, 0.19, 0.12), cloth * 0.45 * (1.0 - smoothstep(0.04, 0.42, vAt.y + worn * 0.2)));
  diffuseColor.rgb *= mix(1.0, 0.66, uWetness * 0.7);
  gHeight = cloth * (slub + warp) * 0.0011;
  gRough = mix(0.62, 0.95, cloth) - uWetness * 0.2;
  gSheen = cloth * 0.35;
}
`;

const VERTEX_VARYINGS = 'varying vec3 vAt;\nvarying vec3 vFacing;\nvarying vec4 vSkin;\nvarying float vPart;\n';

/** Only the cloth takes each person's own colour, not skin, leather or wood. */
const TINT_CLOTH = '#ifdef USE_INSTANCING_COLOR\nvColor.rgb = color.rgb * mix(vec3(1.0), instanceColor.rgb, aCloth);\n#endif';
const COATS = `float coat = aMove.z;
vSkin = coat > 2.5 ? vec4(0.0, 0.0, 0.0, 1.0) : coat > 1.3 ? vec4(0.0, 0.0, 1.0, 0.0) : vec4(max(-coat, 0.0), max(coat, 0.0), 0.0, 0.0);
vPart = aHip.w;`;
const LIONESS = 'if (gl_InstanceID == 1 && aMove.w > 0.0 && aMove.z > 0.0) vColor.rgb = mix(vColor.rgb, vec3(0.36, 0.215, 0.085), aMove.w);';

function lit(u: SharedUniforms, move: string, color: string, skin: string, tint = ''): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, side: DoubleSide });
  // Closed bodies throw their shadow from the side turned away from the light.
  mat.shadowSide = BackSide;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = u.uTime;
    shader.uniforms.uWind = u.uWind;
    shader.uniforms.uNoiseTex = u.uNoiseTex;
    shader.uniforms.uWetness = u.uWetness;
    shader.uniforms.uSkyHorizon = u.uSkyHorizon;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX_VARYINGS}${move}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvFade = aFade.x;\nvAt = position;\nvFacing = normal;\n${skin}\nvec3 moved = position;\nmove(moved, objectNormal);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = moved;')
      .replace('#include <color_vertex>', `#include <color_vertex>\n${tint}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${SURFACE}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${DITHER}`)
      .replace('#include <color_fragment>', color)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRough, 0.05, 1.0);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumped(normal, -vViewPosition, gHeight);')
      .replace(
        '#include <opaque_fragment>',
        `{
  vec3 V = normalize(vViewPosition);
  // Light caught by the tips of hair and fibres at the edge of the body.
  outgoingLight *= 1.0 + gSheen * pow(1.0 - clamp(dot(normal, V), 0.0, 1.0), 2.5);
  // The sky mirrored in the eyes.
  if (gRough < 0.1) {
    vec3 R = reflect(-V, normal);
    float up = dot(R, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    float sky = smoothstep(0.25, 0.55, up) * (1.0 - smoothstep(0.75, 0.95, up));
    outgoingLight += reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(0.004)) * 0.007 * sky;
  }
}
#include <opaque_fragment>`,
      );
    applyArkLight(shader, u);
  };
  return mat;
}

function depth(u: SharedUniforms, move: string): MeshDepthMaterial {
  const mat = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uTime = u.uTime;
    shader.uniforms.uWind = u.uWind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${move}`)
      .replace('#include <begin_vertex>', 'vFade = aFade.x;\nvec3 transformed = position;\nvec3 unusedNormal = vec3(0.0, 1.0, 0.0);\nmove(transformed, unusedNormal);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFade;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${DITHER}`);
  };
  return mat;
}

export interface FigureMaterials {
  animal: MeshStandardMaterial;
  animalDepth: MeshDepthMaterial;
  person: MeshStandardMaterial;
  personDepth: MeshDepthMaterial;
  all: Material[];
}

export function createFigureMaterials(u: SharedUniforms): FigureMaterials {
  const animal = lit(u, ANIMAL_MOVE, ANIMAL_COLOR, COATS, LIONESS);
  const person = lit(u, `attribute float aCloth;\n${PERSON_MOVE}`, PERSON_COLOR, 'vSkin = vec4(aCloth, 0.0, 0.0, aFade.w);\nvPart = 0.0;', TINT_CLOTH);
  const animalDepth = depth(u, ANIMAL_MOVE);
  const personDepth = depth(u, PERSON_MOVE);
  return { animal, animalDepth, person, personDepth, all: [animal, animalDepth, person, personDepth] };
}
