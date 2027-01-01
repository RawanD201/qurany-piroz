/** The bark of a palm: the stumps of old leaves wind up it, sharp under the crown and worn round below, on the bent trunk of buildPalm. */
export const PALM_BARK = /* glsl */ `
float palmBump = 0.0;
if (vLeaf < 0.2 && abs(vTrunk.z) < 0.4) {
  float bent = vTrunk.y / 9.0;
  float round = atan(vTrunk.z, vTrunk.x - 1.1 * bent * bent) / 6.2831853;
  vec4 broken = texture2D(uNoiseTex, vec2(round * 2.0, vTrunk.y * 0.31));
  float fibre = texture2D(uNoiseTex, vec2(round * 26.0, vTrunk.y * 1.1)).a;
  // Ten to a turn, each a little higher than its neighbour: a screw, not courses of brick.
  float up = vTrunk.y / 0.15 + round * 3.0 + (broken.r - 0.5) * 0.8;
  float row = floor(up);
  float side = round * 10.0 + row * 0.4;
  vec2 f = vec2(fract(side) - 0.5, fract(up));
  float each = fract(sin(dot(vec2(mod(floor(side), 10.0), mod(row, 64.0)), vec2(12.99, 78.23))) * 43758.5);
  float clear = 1.0 - smoothstep(0.12, 0.5, fwidth(vTrunk.y / 0.15));
  // A broad lip that narrows upward to a ragged cut, with a dark gap around it.
  float wide = mix(0.5, 0.2 + 0.12 * each, f.y) + (broken.a - 0.5) * 0.14;
  float body = smoothstep(wide, wide - 0.13, abs(f.x)) * smoothstep(1.0, 0.84 - 0.2 * each, f.y) * smoothstep(0.0, 0.1, f.y);
  float worn = clamp(1.1 - bent * 1.3 + (broken.g - 0.5) * 0.8, 0.1, 1.0);
  body = mix(body, 0.72 + (broken.a - 0.5) * 0.4, worn * 0.5);
  float cut = body * smoothstep(0.55, 0.75, f.y) * (1.0 - worn * 0.8);
  vec3 bark = diffuseColor.rgb * mix(0.34, 1.16, body) * (0.84 + each * 0.3) * (0.87 + fibre * 0.26) * (0.86 + broken.r * 0.3);
  bark = mix(bark, diffuseColor.rgb * vec3(1.42, 1.3, 1.12) * (0.84 + each * 0.3), cut * 0.6);
  diffuseColor.rgb = mix(diffuseColor.rgb * 0.84, bark, clear);
  palmBump = (body * (0.4 + 0.6 * f.y) * 0.035 + fibre * 0.002) * clear;
}`;
