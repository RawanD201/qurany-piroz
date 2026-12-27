/**
 * Shading of open ground, shared by the terrain materials: grit, pebbles and
 * tussocks close by, broad patches further off, and layered, cracked rock on
 * steep slopes. Needs uNoiseTex, uGroundTex and uRockTex.
 *
 *   gdInit(worldPos, distance);
 *   vec3 c = gdSoil(cover, soilA, soilB, grass, lawn);
 *   gdRock(worldPos, worldNormal, rock, darkStone, paleStone, c);   // blends rock into c
 *   normal: worldNormal + gdBump
 */
export const GROUND_GLSL = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform sampler2D uGroundTex;
uniform sampler2D uRockTex;
vec3 gdBump;
float gdBeds; // 1 layered rock, 0 massive
float gdNear, gdMid, gdClose, gdTussock, gdRockiness;
vec4 gdBroad, gdPatchy, gd0, gd1, gd2;
vec2 gdP, gdP2;

void gdInit(vec3 p, float camD) {
  gdP = p.xz;
  gdP2 = vec2(p.x * 0.8 - p.z * 0.6, p.x * 0.6 + p.z * 0.8);
  gdNear = 1.0 - smoothstep(18.0, 120.0, camD);
  gdMid = 1.0 - smoothstep(160.0, 900.0, camD);
  gdClose = 1.0 - smoothstep(6.0, 38.0, camD);
  gdBroad = texture2D(uNoiseTex, gdP * 0.0061);
  gdPatchy = texture2D(uNoiseTex, gdP * 0.037 + gdBroad.rg * 0.2);
  gd1 = texture2D(uGroundTex, gdP * 0.31);
  gd2 = texture2D(uGroundTex, gdP2 * 0.067);
  gd0 = texture2D(uGroundTex, gdP2 * 1.07);
  gdTussock = texture2D(uNoiseTex, gdP2 * 0.19).a;
  gdRockiness = 0.0;
  gdBeds = 1.0;
}

/** Colour of soil and low growth. grass: how much is covered here; lawn: how closely. */
vec3 gdSoil(vec3 cover, vec3 soilA, vec3 soilB, float grass, float lawn) {
  vec3 soil = mix(soilA, soilB, gdPatchy.r);
  vec3 c = cover * mix(vec3(0.8, 0.86, 0.74), vec3(1.2, 1.11, 1.0), smoothstep(0.25, 0.75, gdBroad.g));
  vec3 ground = mix(mix(c, soil, lawn * 0.75), c, grass);
  ground *= mix(1.0, 0.68 + gd1.b * 0.64, gdNear) * mix(1.0, 0.8 + gd2.b * 0.4, gdMid) * mix(1.0, 0.72 + gd0.b * 0.56, gdClose);
  ground *= mix(1.0, 0.74 + gdTussock * 0.52, gdMid * grass * lawn);
  vec3 pebble = mix(soilA, soilB, gdPatchy.a) * vec3(1.02, 1.06, 1.14) * (0.75 + gd1.b * 0.6);
  ground = mix(ground, pebble, gd1.a * gdNear * (1.0 - grass) * 0.55);
  ground = mix(ground, pebble * 0.95, gd0.a * gdClose * (1.0 - grass) * 0.4);
  gdBump = vec3(gd1.r - 0.5, 0.0, gd1.g - 0.5) * gdNear * mix(0.62, 0.5, grass);
  gdBump += vec3(gd2.r - 0.5, 0.0, gd2.g - 0.5) * gdMid * 0.6 + vec3(gd0.r - 0.5, 0.0, gd0.g - 0.5) * gdClose * 0.55;
  return ground;
}

/** Layered, cracked rock: projected from the two steepest sides and from above. */
void gdRock(vec3 p, vec3 N, float rock, vec3 dark, vec3 pale, inout vec3 ground) {
  gdRockiness = rock;
  if (rock < 0.002) return;
  vec3 an = abs(N);
  an = an * an * an;
  an /= an.x + an.y + an.z;
  vec4 rx = texture2D(uRockTex, p.zy * vec2(0.021, 0.027));
  vec4 rz = texture2D(uRockTex, p.xy * vec2(0.021, 0.027));
  vec4 ry = texture2D(uRockTex, p.xz * 0.026);
  vec4 r = rx * an.x + rz * an.z + ry * an.y;
  vec4 fx = texture2D(uRockTex, p.zy * 0.117);
  vec4 fz = texture2D(uRockTex, p.xy * 0.117);
  vec4 fine = mix(fz, fx, an.x / max(an.x + an.z, 1e-3));
  // Beds of harder and softer stone: the hard ones stand out as ledges.
  float bedY = p.y * 0.021 + (gdBroad.r - 0.5) * 0.45 + gdPatchy.r * 0.04;
  float bed = smoothstep(0.36, 0.64, texture2D(uNoiseTex, vec2(0.13, bedY)).r);
  float fold = texture2D(uNoiseTex, p.xz * 0.0027, 3.0).r - 0.5;
  float thinY = p.y * 0.094 + fold * 2.6 + (r.b - 0.5) * 0.06;
  float thinBeds = texture2D(uNoiseTex, vec2(0.57, thinY)).g;
  float thinAbove = texture2D(uNoiseTex, vec2(0.57, thinY + 0.02)).g;
  float mass = smoothstep(0.3, 0.7, gdPatchy.g * 0.45 + gdBroad.b * 0.3 + r.b * 0.3);
  float bedAbove = smoothstep(0.36, 0.64, texture2D(uNoiseTex, vec2(0.13, bedY + 0.016)).r);
  float ledges = (bed - bedAbove) * 0.9 + (thinBeds - thinAbove) * 1.9 * gdMid;
  ledges *= gdBeds;
  thinBeds = mix(0.5, thinBeds, gdBeds);
  bed = mix(mass, bed, gdBeds);
  vec3 stone = mix(dark, pale, bed) * (0.5 + r.b * 0.95) * mix(1.0, 0.6 + fine.b * 0.8, gdNear) * (0.88 + thinBeds * 0.24);
  stone *= mix(0.55, 1.0, r.a) * mix(1.0, mix(0.65, 1.0, fine.a), gdNear) * (1.0 + clamp(ledges, -0.45, 0.3));
  stone = mix(stone, stone * vec3(1.18, 0.98, 0.8), smoothstep(0.45, 0.75, gdPatchy.g));
  // Soil and scree settle on the flatter shelves.
  float shelf = smoothstep(0.8, 0.94, N.y) * smoothstep(0.35, 0.65, gdPatchy.g + gd2.b * 0.3);
  gdRockiness *= 1.0 - shelf * 0.75;
  ground = mix(ground, stone, gdRockiness);
  vec3 rb = vec3(0.0, rx.g - 0.5, rx.r - 0.5) * an.x + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * an.z + vec3(ry.r - 0.5, 0.0, ry.g - 0.5) * an.y;
  vec3 rf = vec3(0.0, fx.g - 0.5, fx.r - 0.5) * an.x + vec3(fz.r - 0.5, fz.g - 0.5, 0.0) * an.z;
  gdBump = mix(gdBump, rb * 1.5 * mix(0.4, 1.0, gdMid) + rf * gdNear * 0.9 + vec3(0.0, ledges * 0.7, 0.0), gdRockiness);
}
`;
