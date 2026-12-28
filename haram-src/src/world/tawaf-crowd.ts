// The people going round the Kaaba (their lanes: data/tawaf-crowd.ts), walking (walkers.ts).

import { Sphere, Vector3 } from 'three';
import { TAWAF_LANES, tawafCrowd } from '../data/tawaf-crowd';
import { buildWalkers, type Walkers, type WalkersPath } from './walkers';

/** Circles round the Kaaba's centre, anticlockwise: orbit = radius, angle at the start, radians a second, stride. */
const ROUND_THE_KAABA: WalkersPath = {
  glsl: /* glsl */ `
        void walkPath( vec4 orbit, float time, out vec2 at, out vec2 turn, out float pace ) {
          float angle = orbit.y + orbit.z * time;
          turn = vec2( cos( angle ), sin( angle ) );
          at = vec2( turn.x, -turn.y ) * orbit.x;
          pace = orbit.x * orbit.z;
        }`,
  at: ({ orbit: [radius, start, speed] }, seconds) => {
    const angle = start + speed * seconds;
    return { x: Math.cos(angle) * radius, z: -Math.sin(angle) * radius };
  },
};

/** Everyone stays within the Mataf (the shapes' own bounds are not where they walk). */
export const TAWAF_BOUNDS = new Sphere(new Vector3(0, 1, 0), TAWAF_LANES.outer + 1.5);

export function buildTawafCrowd(share: number): Walkers {
  const walkers = tawafCrowd(share).map((w) => ({ ...w, orbit: [w.radius, w.start, w.speed, w.stride] as const }));
  return buildWalkers('tawaf-crowd', walkers, ROUND_THE_KAABA, TAWAF_BOUNDS);
}
