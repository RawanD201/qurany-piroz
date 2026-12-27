/**
 * Shape of the faces of the parted water, shared by the faces themselves and by the spray
 * that falls from them. Drawn only; requires GLSL_COMMON and GLSL_SEA.
 */
export const GLSL_FACE = /* glsl */ `
#ifndef CROSSING_FACE
#define CROSSING_FACE
/** How far the lip bulges out over the face below it. */
float lipSize(float s) { return 5.5 * smoothstep(0.0, 24.0, wallTopY(s)); }
/** Level of the water that still stands (or already pours in) at the foot of the face; the bed where it is dry. */
float footLevel(float s, float side) {
  return passageFloorY(s) + max(troughDepth(s, corridorHalfWidth(s), side), 0.0);
}
/** A point of the face at along-coordinate s, from the bed (v = 0) to the crest (v = 1). */
vec3 facePoint(float s, float v, float side) {
  float c = closeU(s);
  float bay = wallBay(s, side);
  float footX = corridorHalfWidth(s) + bay;
  float topX = crestLine(s, side);
  float bed = passageFloorY(s) - 1.5;
  float top = heapHeight(s, side, topX) - 0.25;
  float y = mix(bed, top, v);
  // While it falls the crest runs ahead and curls over, hollow beneath, like a breaking wave.
  float lead = footX - topX;
  float x = footX - lead * pow(v, 2.6) + sin(3.14159 * pow(v, 0.8)) * min(lead * 0.4, 10.0);
  // The lip: the sheet bends over it before it falls.
  float lip = lipSize(s);
  float yr = clamp((y - (top - lip * 1.3)) / max(lip * 1.3, 0.01), 0.0, 1.0);
  x -= lip * (sqrt(max(1.0 - yr * yr, 0.0)) - 1.0) * smoothstep(0.0, 0.3, v) ;
  // Heaving bulges and upright ribs, dying away at the crest where the sheet of the sea joins.
  float free = smoothstep(0.0, 0.1, v) * (1.0 - smoothstep(0.93, 1.0, v)) * smoothstep(2.0, 20.0, top - bed);
  float heave = (vnoise3(vec3(s * 0.045 + side * 41.0, y * 0.022 + uTime * 0.35, uTime * 0.12)) - 0.5) * 7.0;
  heave += (vnoise3(vec3(s * 0.13 - side * 17.0, y * 0.05 + uTime * 0.9, uTime * 0.3)) - 0.5) * 3.4;
  heave += (vnoise(vec2(s * 0.37 + side * 5.0, y * 0.06 + uTime * 1.6)) - 0.5) * 1.3;
  x += heave * free * gapOpen(s);
  return vec3(corridorCenterX(s) + side * x, y, -s);
}
#endif
`;
