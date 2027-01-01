/**
 * Shading of open ground, shared by the terrain materials: soil with broken stones of
 * every size lying on it, ripples of wind in loose sand, broad patches further off, and
 * jointed, weathered rock on steep slopes. Needs uNoiseTex, uGroundTex and uRockTex.
 *
 *   gdInit(worldPos, distance);
 *   gdGravel = 0.5; gdRipple = 0.0;                 // how stony, and how sandy, it is here
 *   vec3 c = gdSoil(cover, soilA, soilB, grass, lawn);
 *   gdRock(worldPos, worldNormal, rock, darkStone, paleStone, c);   // blends rock into c
 *   normal: worldNormal + gdBump
 */
export const GROUND_GLSL = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform sampler2D uGroundTex;
uniform sampler2D uRockTex;
vec3 gdBump;
float gdNear, gdMid, gdClose, gdTussock, gdRockiness;
/** How clearly the rock lies in beds: 1 for sandstone and limestone, near 0 for granite and lava. */
float gdBedding = 1.0;
/** How readily soil settles on the flatter parts of it: little on young lava. */
float gdShelf = 0.75;
/** 0 clean sand or dust, 1 ground covered with stones. */
float gdGravel = 0.5;
/** 0..1: loose sand that the wind has drawn into ripples. */
float gdRipple = 0.0;
/** The darkest and the palest of the stones that lie on the soil. */
vec3 gdStoneD = vec3(0.1, 0.085, 0.072), gdStoneP = vec3(0.5, 0.43, 0.345);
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
  // Each scale is looked up only where it can still be seen.
  gd0 = gd1 = gd2 = vec4(0.5, 0.5, 0.5, 0.0);
  gdTussock = 0.5;
  if (gdMid > 0.0) {
    gd2 = texture2D(uGroundTex, gdP2 * 0.067);
    gdTussock = texture2D(uNoiseTex, gdP2 * 0.19).a;
  }
  if (gdNear > 0.0) gd1 = texture2D(uGroundTex, gdP * 0.31);
  if (gdClose > 0.0) gd0 = texture2D(uGroundTex, gdP2 * 1.07);
  gdRockiness = 0.0;
}

/** Colour of soil and low growth. grass: how much is covered here; lawn: how closely. */
vec3 gdSoil(vec3 cover, vec3 soilA, vec3 soilB, float grass, float lawn) {
  vec3 soil = mix(soilA, soilB, gdPatchy.r);
  vec3 c = cover * mix(vec3(0.8, 0.86, 0.74), vec3(1.2, 1.11, 1.0), smoothstep(0.25, 0.75, gdBroad.g));
  vec3 ground = mix(mix(c, soil, lawn * 0.75), c, grass);
  // Gravel gathers in patches, with bare dust between them.
  float stony = clamp(gdGravel + (gdPatchy.g - 0.5) * 1.5 + (gdTussock - 0.5) * 0.7 * gdMid, 0.0, 1.0) * (1.0 - grass);
  ground *= mix(1.0, 0.72 + gd1.b * 0.56, gdNear) * mix(1.0, 0.82 + gd2.b * 0.36, gdMid) * mix(1.0, 0.76 + gd0.b * 0.48, gdClose);
  ground *= mix(1.0, 0.74 + gdTussock * 0.52, gdMid * grass * lawn);
  // Dust has settled on the stones and gives each something of the soil's colour.
  float s1 = smoothstep(0.1, 0.3, gd1.a) * gdNear, s0 = smoothstep(0.1, 0.3, gd0.a) * gdClose;
  vec3 stone1 = mix(gdStoneD, gdStoneP, clamp(gd1.a * 1.6 - 0.56, 0.0, 1.0));
  vec3 stone0 = mix(gdStoneD, gdStoneP, clamp(gd0.a * 1.6 - 0.56, 0.0, 1.0));
  float many = smoothstep(0.42, 0.85, stony), some = smoothstep(0.12, 0.62, stony);
  ground = mix(ground, mix(stone1, soil, 0.38), s1 * many * 0.9);
  ground = mix(ground, mix(stone0, soil, 0.42), s0 * some * 0.82);
  // Farther off the gravel runs together into a darker, greyer tone.
  ground = mix(ground, ground * mix(vec3(1.0), (gdStoneD + gdStoneP) * 0.5 / max(soil, vec3(0.05)), 0.5), many * (1.0 - gdNear * 0.75) * 0.4);
  gdBump = vec3(gd1.r - 0.5, 0.0, gd1.g - 0.5) * gdNear * mix(0.2 + 0.62 * many, 0.5, grass);
  gdBump += vec3(gd2.r - 0.5, 0.0, gd2.g - 0.5) * gdMid * 0.34 + vec3(gd0.r - 0.5, 0.0, gd0.g - 0.5) * gdClose * (0.22 + 0.6 * some);
  // Hand-wide waves across the wind, forking and dying out as the sand thins.
  vec2 across = vec2(0.86, 0.51);
  float phase = dot(gdP, across) * 52.0 + gdPatchy.r * 46.0 + gdTussock * 2.6 + gd2.b * 3.0;
  float clear = gdRipple * (1.0 - some * 0.75) * smoothstep(0.3, 0.55, gdPatchy.a * 0.5 + gdBroad.g * 0.5) * (1.0 - smoothstep(0.5, 1.9, fwidth(phase)));
  gdBump.xz += across * cos(phase) * 0.3 * clear;
  ground *= 1.0 + sin(phase + 0.5 * sin(phase)) * 0.07 * clear;
  return ground;
}

/** Jointed, weathered rock: projected from the two steepest sides and from above. */
void gdRock(vec3 p, vec3 N, float rock, vec3 dark, vec3 pale, inout vec3 ground) {
  gdRockiness = rock;
  if (rock < 0.002) return;
  vec3 an = abs(N);
  // Sides that would hardly show are not looked up at all.
  an = max(an * an * an - 0.035, 0.0);
  an /= an.x + an.y + an.z;
  // What varies broadly has to vary up the slope as well, or it would hang down it like cloth.
  vec4 wide = vec4(0.0);
  if (an.x > 0.0) wide += texture2D(uNoiseTex, p.zy * vec2(0.0127, 0.0171) + 0.31) * an.x;
  if (an.z > 0.0) wide += texture2D(uNoiseTex, p.xy * vec2(0.0127, 0.0171)) * an.z;
  if (an.y > 0.0) wide += texture2D(uNoiseTex, p.xz * 0.0139 + 0.17) * an.y;
  // No joint runs quite straight.
  vec3 q = p + (wide.rga - 0.5) * vec3(6.0, 4.0, 6.0) * (1.0 - 0.7 * gdBedding);
  vec4 rx = vec4(0.5), ry = vec4(0.5), rz = vec4(0.5);
  if (an.x > 0.0) rx = texture2D(uRockTex, q.zy * vec2(0.021, 0.027));
  if (an.z > 0.0) rz = texture2D(uRockTex, q.xy * vec2(0.021, 0.027));
  if (an.y > 0.0) ry = texture2D(uRockTex, q.xz * 0.026);
  vec4 r = rx * an.x + rz * an.z + ry * an.y;
  // Close by, the chips and cracks of each block; across the valley, whole crags.
  vec4 fx = vec4(0.5), fy = vec4(0.5), fz = vec4(0.5);
  vec4 cx = vec4(0.5), cy = vec4(0.5), cz = vec4(0.5);
  float crag = 1.0 - gdNear;
  if (gdNear > 0.0) {
    if (an.x > 0.0) fx = texture2D(uRockTex, q.zy * 0.127);
    if (an.y > 0.0) fy = texture2D(uRockTex, q.xz * 0.127);
    if (an.z > 0.0) fz = texture2D(uRockTex, q.xy * 0.127);
  }
  if (crag > 0.0) {
    if (an.x > 0.0) cx = texture2D(uRockTex, q.zy * vec2(0.0059, 0.0083));
    if (an.y > 0.0) cy = texture2D(uRockTex, q.xz * 0.0069);
    if (an.z > 0.0) cz = texture2D(uRockTex, q.xy * vec2(0.0059, 0.0083));
  }
  vec4 fine = fx * an.x + fy * an.y + fz * an.z;
  vec4 far = cx * an.x + cy * an.y + cz * an.z;
  // Beds of harder and softer stone: the hard ones stand out as ledges.
  float bedY = p.y * 0.021 + (wide.r - 0.5) * 0.3 * (1.0 - gdBedding) + (gdBroad.r - 0.5) * 0.45 * gdBedding + gdPatchy.r * 0.04 * gdBedding;
  // Granite: old faces have darkened under a skin of desert varnish, young ones are pale.
  float skin = smoothstep(0.3, 0.7, wide.g * 0.5 + mix(r.b, far.b, crag * 0.6) * 0.34 + wide.a * 0.16);
  float bed = mix(skin, smoothstep(0.36, 0.64, texture2D(uNoiseTex, vec2(0.13, bedY)).r), gdBedding);
  float fold = texture2D(uNoiseTex, p.xz * 0.0027, 3.0).r - 0.5;
  float thinY = p.y * 0.094 + fold * 2.6 + (r.b - 0.5) * 0.06;
  float thinBeds = texture2D(uNoiseTex, vec2(0.57, thinY)).g;
  float thinAbove = texture2D(uNoiseTex, vec2(0.57, thinY + 0.02)).g;
  float bedAbove = mix(bed, smoothstep(0.36, 0.64, texture2D(uNoiseTex, vec2(0.13, bedY + 0.016)).r), gdBedding);
  float ledges = ((bed - bedAbove) * 0.9 + (thinBeds - thinAbove) * 1.9 * gdMid) * gdBedding;
  vec3 stone = mix(dark, pale, bed) * (0.42 + r.b * 1.14) * mix(1.0, 0.68 + fine.b * 0.64, gdNear) * mix(1.0, 0.5 + far.b, crag) * (0.88 + thinBeds * 0.24 * gdBedding + 0.12 * (1.0 - gdBedding));
  stone *= mix(0.62, 1.0, r.a) * mix(1.0, mix(0.6, 1.0, fine.a), gdNear) * mix(1.0, mix(0.72, 1.0, far.a), crag) * (1.0 + clamp(ledges, -0.45, 0.3));
  stone = mix(stone, stone * vec3(1.15, 0.99, 0.84), smoothstep(0.45, 0.72, wide.b * 0.4 + wide.r * 0.6));
  // Soil and scree settle on the flatter shelves and fill the gullies between the crags.
  float shelf = smoothstep(0.74, 0.92, N.y + (r.b - 0.5) * 0.14 + (wide.r - 0.5) * 0.22) * smoothstep(0.3, 0.6, wide.g * 0.6 + gd2.b * 0.4);
  gdRockiness *= 1.0 - shelf * gdShelf;
  ground = mix(ground, stone, gdRockiness);
  vec3 rb = vec3(0.0, rx.g - 0.5, rx.r - 0.5) * an.x + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * an.z + vec3(ry.r - 0.5, 0.0, ry.g - 0.5) * an.y;
  vec3 rf = vec3(0.0, fx.g - 0.5, fx.r - 0.5) * an.x + vec3(fz.r - 0.5, fz.g - 0.5, 0.0) * an.z + vec3(fy.r - 0.5, 0.0, fy.g - 0.5) * an.y;
  vec3 rc = vec3(0.0, cx.g - 0.5, cx.r - 0.5) * an.x + vec3(cz.r - 0.5, cz.g - 0.5, 0.0) * an.z + vec3(cy.r - 0.5, 0.0, cy.g - 0.5) * an.y;
  gdBump = mix(gdBump, rb * mix(0.5, 1.35, gdMid) + rf * gdNear * 0.9 + rc * crag * 1.3 + vec3(0.0, ledges * 0.7, 0.0), gdRockiness);
}
`;
