// The people walking between Safa and Marwah (their lanes: data/sai-crowd.ts), walking (walkers.ts).

import { Sphere, Vector3 } from 'three';
import { masaAxis, masaPoint } from '../data/layout';
import { SAFA_CENTER } from '../data/plan-data';
import { SAI_LANES, saiCrowd, saiPlace } from '../data/sai-crowd';
import type { InteriorLight } from './interior-light';
import { buildWalkers, type Walkers, type WalkersPath } from './walkers';

const { dir, length } = masaAxis();
const n = (value: number) => value.toFixed(5);

/** Up one side and down the other (saiPlace): orbit = lane, start, metres a second, stride. */
const SAFA_TO_MARWAH: WalkersPath = {
  glsl: /* glsl */ `
        void walkPath( vec4 orbit, float time, out vec2 at, out vec2 turn, out float pace ) {
          const vec2 dir = vec2( ${n(dir.x)}, ${n(dir.z)} );
          float straight = ${n(SAI_LANES.to - SAI_LANES.from)};
          float bend = 3.14159265 * sqrt( ( ${n(SAI_LANES.turn ** 2)} + orbit.x * orbit.x ) * 0.5 );
          float loop = 2.0 * ( straight + bend );
          float s = mod( orbit.y + orbit.z * time, loop );
          float back = step( straight + bend, s );
          s -= back * ( straight + bend );
          vec2 p = vec2( ${n(SAI_LANES.from)} + s, orbit.x );
          vec2 way = vec2( 1.0, 0.0 );
          if ( s > straight ) {
            float a = 3.14159265 * ( s - straight ) / bend;
            p = vec2( ${n(SAI_LANES.to)} + ${n(SAI_LANES.turn)} * sin( a ), orbit.x * cos( a ) );
            way = normalize( vec2( ${n(SAI_LANES.turn)} * cos( a ), -orbit.x * sin( a ) ) );
          }
          if ( back > 0.5 ) {
            p = vec2( ${n(SAI_LANES.from + SAI_LANES.to)} - p.x, -p.y );
            way = -way;
          }
          at = vec2( ${n(SAFA_CENTER.x)}, ${n(SAFA_CENTER.z)} ) + dir * p.x + vec2( -dir.y, dir.x ) * p.y;
          vec2 heading = dir * way.x + vec2( -dir.y, dir.x ) * way.y;
          turn = vec2( -heading.y, -heading.x );
          pace = orbit.z;
        }`,
  at: ({ orbit: [lane, start, pace] }, seconds) => saiPlace({ lane, start, pace }, seconds),
};

const middle = masaPoint(0.5);
export const SAI_BOUNDS = new Sphere(new Vector3(middle.x, 1, middle.z), length / 2);

export function buildSaiCrowd(share: number, light: InteriorLight): Walkers {
  const walkers = saiCrowd(share).map((w) => ({ ...w, orbit: [w.lane, w.start, w.pace, w.stride] as const }));
  return buildWalkers('sai-crowd', walkers, SAFA_TO_MARWAH, SAI_BOUNDS, light);
}
