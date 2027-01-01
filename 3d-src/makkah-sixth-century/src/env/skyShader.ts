/** The sky by day and night: one dome shader, and one for the stars drawn as points. */
import { MOON_GLSL } from '../gfx/glsl';
import { DAY_SKY_GLSL } from '../sky/SkyLight';

/** What stands between the eye and the stars: the air, and thin high cloud. Needs `uNoiseTex` and `uTime`. */
const AIR_GLSL = /* glsl */ `
/** How much more air there is toward a height than overhead (Kasten & Young 1989). */
float airMass(float up) {
  up = max(up, 0.0);
  return 1.0 / (up + 0.50572 * pow(degrees(asin(min(up, 1.0))) + 6.07995, -1.6364));
}
/** Share of a star's light, by colour, that comes through it: low down it grows dim and warm. */
vec3 throughAir(float up) { return pow(vec3(10.0), vec3(-0.056, -0.088, -0.14) * (airMass(up) - 1.0)); }
/** Thin, high cloud, drawn out by the wind: 0..1. */
float cloudVeil(vec3 d) {
  vec2 p = d.xz / (d.y + 0.16);
  vec2 q = vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8);
  // Curled filaments in scattered patches, not long straight rays.
  vec2 warp = texture2D(uNoiseTex, q * 0.043).rg - 0.5;
  warp += (texture2D(uNoiseTex, q * 0.13 + warp * 0.4).gr - 0.5) * 0.35;
  float w = texture2D(uNoiseTex, q * vec2(0.075, 0.17) + warp * 0.34 + uTime * vec2(0.00035, 0.0002)).r;
  w = w * 0.56 + texture2D(uNoiseTex, q * vec2(0.21, 0.52) + warp * 0.8).g * 0.3 + texture2D(uNoiseTex, q * vec2(0.5, 1.15) + warp * 1.7).r * 0.14;
  float where = texture2D(uNoiseTex, q * 0.027 + 0.37).g;
  return smoothstep(0.46, 0.84, w + (where - 0.53) * 0.95) * smoothstep(0.015, 0.16, d.y);
}
`;

export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = wp.xyz - cameraPosition;
  gl_Position = projectionMatrix * viewMatrix * wp;
  gl_Position.z = gl_Position.w * 0.99999; // at the far plane
}
`;

export const SKY_FRAG = /* glsl */ `
uniform sampler2D uNoiseTex;
/** Airglow and moonlit air at night. */
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uMoonDir;
uniform vec3 uMoonColor;
uniform vec3 uSunDisc;
uniform vec3 uCloudLight;
uniform vec3 uGalPole;
uniform vec3 uGalCentre;
uniform vec3 uPole;
uniform mat3 uCelestial;
uniform float uMoonUp;
uniform float uMoonBright;
/** The Milky Way in galactic coordinates (scripts/stars), and how bright it is drawn. */
uniform sampler2D uMilkyTex;
uniform float uMilky;
uniform float uLit;
uniform float uTime;
varying vec3 vDir;
${MOON_GLSL}
${AIR_GLSL}
${DAY_SKY_GLSL}

/** Light of the stars too faint to be seen one by one, around direction c (celestial frame). */
vec3 milkyWay(vec3 c) {
  float b = asin(clamp(dot(c, uGalPole), -1.0, 1.0)) / radians(50.0);
  float l = atan(dot(c, cross(uGalPole, uGalCentre)), dot(c, uGalCentre)) / 6.2831853;
  vec3 v = texture2D(uMilkyTex, vec2(l, b * 0.5 + 0.5)).rgb;
  // It is made of stars by the million: a fine, uneven grain, not a smooth cloud.
  vec2 g = vec2(l * 36.0, b * 5.0);
  v *= 0.72 + 0.56 * (0.55 * textureLod(uNoiseTex, g, 0.0).a + 0.45 * textureLod(uNoiseTex, g * 2.0 + 0.37, 0.0).a);
  // The picture holds the square root of the light, and ends 50 degrees from the band.
  // A dark-adapted eye evens it out a little, so the dust does not look like smoke.
  return pow(mix(v * v, vec3(0.003), smoothstep(0.86, 0.97, abs(b))), vec3(0.8));
}

void main() {
  vec3 d = normalize(vDir);
  float up = d.y;
  float h = clamp(up, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.42));
  // Below the horizon (seen only from high up): the same haze, a little darker.
  col *= mix(0.6, 1.0, smoothstep(-0.2, 0.0, up));
  vec3 day = daySky(d) * mix(0.86, 1.0, smoothstep(-0.12, 0.0, up));
  float dark = 1.0 / (1.0 + dot(day, vec3(0.2126, 0.7152, 0.0722)) * 160.0);
  col += day;

  float veil = up > 0.015 ? cloudVeil(d) : 0.0;
  if (dark > 0.02 && up > 0.0) col += milkyWay(uCelestial * d) * throughAir(up) * (uMilky * dark * dark * (1.0 - 0.6 * veil));

  // Thin, high cloud still catches the sun when the ground has lost it.
  float mc = max(dot(d, uMoonDir), 0.0);
  float sc = max(dot(d, uSunDir), 0.0);
  if (veil > 0.0) {
    vec3 lit = uCloudLight * (0.16 + 0.5 * pow(sc, 6.0) + 0.9 * pow(sc, 90.0));
    col = mix(col, col * 0.9 + lit, veil * 0.62);
    col += uMoonColor * uMoonUp * veil * dark * (0.02 + 0.4 * pow(mc, 24.0) + 0.055 * pow(mc, 4.0));
  }

  // The sun, with the bright air around it.
  float edge = 1.0 - smoothstep(0.0052, 0.0064, acos(clamp(dot(d, uSunDir), -1.0, 1.0)));
  float above = smoothstep(-0.012, 0.004, up);
  col += uSunDisc * above * (edge * 9.0 + pow(sc, 5200.0) * 0.8 + pow(sc, 640.0) * 0.12 + pow(sc, 60.0) * 0.02);

  // The moon with its soft ring of lit air.
  col += uMoonColor * uMoonUp * dark * (pow(mc, 1400.0) * 0.5 + pow(mc, 190.0) * 0.08 + pow(mc, 26.0) * 0.035 + pow(mc, 5.0) * 0.012);
  vec4 disc = moonDisc(d, uMoonDir, 0.0082, uLit, uSunDir, uPole);
  // By day its dark part is as blue as the sky before it.
  col = mix(col, mix(col, vec3(0.0), dark) + disc.rgb * uMoonBright, disc.a * above);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const STAR_VERT = /* glsl */ `
attribute float aMag;
attribute vec3 aColor;
uniform sampler2D uNoiseTex;
uniform vec3 uMoonDir;
/** Pixels of the picture to one point of the page. */
uniform float uPixel;
/** The faintest magnitude that shows overhead. */
uniform float uLimit;
/** 0..1 how much of the moon's light is about. */
uniform float uMoonlight;
/** 0 keeps the stars still. */
uniform float uTwinkle;
uniform float uTime;
varying vec3 vColor;
varying float vGlow;
varying float vCore;
varying float vHalf;
${AIR_GLSL}
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 dir = normalize(wp.xyz - cameraPosition);
  gl_Position = projectionMatrix * viewMatrix * wp;
  gl_Position.z = gl_Position.w * 0.99999;

  float air = airMass(dir.y);
  float moon = max(dot(dir, uMoonDir), 0.0);
  // In the lit air around the moon only the brighter ones hold out; behind it, none.
  float limit = uLimit - uMoonlight * (0.7 * pow(moon, 6.0) + 1.6 * pow(moon, 60.0)) - 0.22 * (air - 1.0);
  float seen = smoothstep(0.0, 1.1, limit - aMag) * step(moon, 0.999965) * step(0.0, dir.y);
  if (seen <= 0.0) {
    gl_PointSize = 0.0;
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }

  // The eye takes equal steps of magnitude as nearly equal steps of brightness; the screen does with this.
  float I = 0.046 * pow(10.0, -0.29 * (aMag - 6.0)) * seen;
  I *= 1.0 - 0.6 * (dir.y > 0.015 ? cloudVeil(dir) : 0.0);

  // The unsteady air makes the low ones flicker, in colour too; overhead they burn almost still.
  float phase = fract(sin(dot(position, vec3(0.0129, 0.0782, 0.0377))) * 437.58) * 6.2831853;
  float shake = uTwinkle * min(0.05 * pow(air, 1.4), 0.5);
  float beat = 0.5 * sin(uTime * 6.3 + phase) + 0.3 * sin(uTime * 10.7 + phase * 2.3) + 0.2 * sin(uTime * 17.1 + phase * 3.7);
  I *= exp(shake * beat * 1.5);
  vec3 split = 1.0 + 0.35 * shake * sin(uTime * 8.1 + phase * 1.7 + vec3(0.0, 2.1, 4.2));

  vColor = aColor * throughAir(dir.y) * split;
  // A point of light is as wide as the eye blurs it, never narrower than the screen can draw.
  float fine = 0.42 * (1.0 + 0.09 * max(0.0, 2.6 - aMag));
  vCore = max(fine, 0.62 / uPixel);
  float glow = I * (fine / vCore);
  vColor *= glow;
  // Around the brightest, a little of the light strays.
  vGlow = 0.055 * smoothstep(0.25, 2.0, glow);
  vHalf = vCore * 3.2 + 8.0 * smoothstep(0.25, 3.0, glow);
  gl_PointSize = 2.0 * vHalf * uPixel;
}
`;

export const STAR_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vGlow;
varying float vCore;
varying float vHalf;
void main() {
  vec2 p = (gl_PointCoord * 2.0 - 1.0) * vHalf;
  float r2 = dot(p, p);
  float edge = 1.0 - r2 / (vHalf * vHalf);
  if (edge <= 0.0) discard;
  float a = exp(-0.5 * r2 / (vCore * vCore)) + vGlow * edge * edge / (1.0 + r2 * 0.6);
  gl_FragColor = vec4(vColor * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
