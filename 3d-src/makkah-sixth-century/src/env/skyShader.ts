/** The sky by day and night: one dome shader, and one for the bright stars drawn as points. */
import { NIGHT_SKY_GLSL } from '../gfx/glsl';
import { DAY_SKY_GLSL } from '../sky/SkyLight';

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
uniform float uStars;
uniform float uMilky;
uniform float uLit;
uniform float uTime;
varying vec3 vDir;
${NIGHT_SKY_GLSL}
${DAY_SKY_GLSL}

/** Light of the galaxy around direction c (celestial frame): rgb, and in a how much dust hides the stars. */
vec4 galaxy(vec3 c) {
  float b = asin(clamp(dot(c, uGalPole), -1.0, 1.0));
  float l = atan(dot(c, cross(uGalPole, uGalCentre)), dot(c, uGalCentre));
  float turn = l / 6.2831853;
  // Whole numbers of tiles around the circle, so that the noise closes on itself.
  float n1 = textureLod(uNoiseTex, vec2(turn * 3.0, b * 0.52 + 0.31), 1.0).r;
  float n2 = textureLod(uNoiseTex, vec2(turn * 8.0 + n1 * 0.12, b * 1.35 + 0.7), 0.0).g;
  float n3 = textureLod(uNoiseTex, vec2(turn * 21.0, b * 3.4 + 0.2), 0.0).r;
  float centre = exp(-l * l * 1.5);
  float cygnus = exp(-(l - 1.3) * (l - 1.3) * 5.0);
  float arms = 0.36 + 1.0 * centre + 0.42 * cygnus + 0.12 * cos(l);
  float wide = mix(0.1, 0.2, centre);
  float mid = b - (n1 - 0.5) * 0.07;
  float band = exp(-mid * mid / (2.0 * wide * wide)) * 0.42 + exp(-mid * mid / (2.0 * wide * wide * 0.16)) * 0.62;
  float clouds = 0.35 + 1.15 * smoothstep(0.28, 0.75, n1 * 0.42 + n2 * 0.38 + n3 * 0.2);
  // The great rift: dust between us and the middle of the galaxy.
  float rift = smoothstep(-0.7, -0.1, l) * (1.0 - smoothstep(1.1, 1.75, l));
  float path = 0.028 + 0.045 * sin(l * 2.2 + 0.4) + (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.07;
  float lane = exp(-pow((b - path) / mix(0.022, 0.052, rift), 2.0)) * mix(0.3, 0.95, rift) * smoothstep(0.3, 0.6, n2 * 0.55 + n1 * 0.45 + rift * 0.16);
  float dust = clamp(lane + band * smoothstep(0.55, 0.72, n3 * 0.5 + n2 * 0.5) * 0.35, 0.0, 0.94);
  vec3 tint = mix(vec3(0.52, 0.64, 0.95), vec3(1.0, 0.83, 0.62), clamp(centre * 1.1 * band + 0.12, 0.0, 1.0));
  return vec4(tint * band * arms * clouds * (1.0 - dust), dust);
}

void main() {
  vec3 d = normalize(vDir);
  float up = d.y;
  float h = clamp(up, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.42));
  // Below the horizon (seen only from high up): the same haze, a little darker.
  col *= mix(0.6, 1.0, smoothstep(-0.2, 0.0, up));
  float air = smoothstep(-0.01, 0.34, up);
  vec3 day = daySky(d) * mix(0.86, 1.0, smoothstep(-0.12, 0.0, up));
  float dark = 1.0 / (1.0 + dot(day, vec3(0.2126, 0.7152, 0.0722)) * 160.0);
  col += day;

  if (dark > 0.02 && up > -0.02) {
    vec3 c = uCelestial * d;
    vec4 g = galaxy(c);
    float seen = air * dark * dark;
    col += g.rgb * uMilky * seen * 0.085;
    col += starField(c, uTime) * uStars * seen * (1.0 - g.a * 0.7) * (1.0 + 1.5 * min(g.g, 1.0)) * 0.55;
  }

  // Thin, high cloud, drawn out by the wind; it still catches the sun when the ground has lost it.
  float mc = max(dot(d, uMoonDir), 0.0);
  float sc = max(dot(d, uSunDir), 0.0);
  if (up > 0.015) {
    vec2 p = d.xz / (up + 0.16);
    vec2 q = vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8);
    vec2 warp = texture2D(uNoiseTex, q * 0.05).rg - 0.5;
    float w = texture2D(uNoiseTex, q * vec2(0.055, 0.19) + warp * 0.14 + uTime * vec2(0.00035, 0.0002)).r;
    w = w * 0.6 + texture2D(uNoiseTex, q * vec2(0.17, 0.62) + warp * 0.22).g * 0.4;
    float where = texture2D(uNoiseTex, q * 0.021 + 0.37).g;
    float veil = smoothstep(0.47, 0.9, w + (where - 0.5) * 0.5) * smoothstep(0.015, 0.16, up);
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
uniform float uPixel;
uniform float uVisibility;
uniform float uTime;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 dir = normalize(wp.xyz - cameraPosition);
  // Brightness on a gentler scale than nature's, so that the fainter ones still count.
  float I = pow(10.0, -0.26 * (aMag - 1.0));
  float low = 1.0 - smoothstep(0.05, 0.55, dir.y);
  float phase = position.x * 0.013 + position.z * 0.021;
  // Stars near the horizon are seen through more air and flicker more.
  float twinkle = 1.0 - (0.1 + 0.28 * low) * (0.5 + 0.5 * sin(uTime * (2.3 + fract(aMag * 13.7) * 4.0) + phase) * sin(uTime * 5.1 + phase * 1.7));
  vAlpha = I * uVisibility * twinkle * smoothstep(0.0, 0.3, dir.y);
  vColor = mix(aColor, aColor * vec3(1.15, 0.9, 0.7), low * 0.6);
  gl_PointSize = clamp(2.4 + 1.9 * sqrt(I), 2.4, 9.0) * uPixel;
  gl_Position = projectionMatrix * viewMatrix * wp;
  gl_Position.z = gl_Position.w * 0.99999;
}
`;

export const STAR_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = dot(p, p);
  float a = (exp(-r * 9.0) * 1.7 + exp(-r * 2.6) * 0.12 * (1.0 - r)) * vAlpha;
  if (a < 0.004 || r > 1.0) discard;
  gl_FragColor = vec4(vColor * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
