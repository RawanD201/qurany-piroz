import { PHARAOH, SIGNS } from '../../story/scenes/pharaoh';
import { YOUTH } from '../../story/scenes/youth';
import { AXIS_X as X, FLOOR_Y as F, TOWER } from '../../world/city/plan';
import { type Chapter, g, world } from './common';

const { seat, square: Q, high, stand } = PHARAOH;
const S = YOUTH.street;
const { dry: D, field: L, store: G, stairs: B, plea: M } = SIGNS;

export const EGYPT_CHAPTERS: readonly Chapter[] = [
  {
    id: 'before-pharaoh',
    part: 'egypt',
    duration: 64,
    initial: world('egypt', 'before-pharaoh', 'forenoon'),
    shots: [
      { kind: 'path', duration: 12, points: [[X + 3.4, F + 1.5, 2800], [X + 2.6, F + 1.6, 2796]], targets: [[X - 0.6, F + 6, 2820], [X - 0.2, F + 2.6, 2812]], fov: 54 },
      { kind: 'path', duration: 12, points: [[X + 4.2, F + 1.9, 2772.6], [X + 3.0, F + 1.8, 2771.4]], targets: [[X - 0.8, F + 2.4, 2756], [X - 0.6, F + 2.3, 2754]], fov: 50 },
      { kind: 'path', duration: 13, points: [[seat.x - 1.5, F + high + 2.0, seat.z - 2.0], [seat.x - 1.3, F + high + 1.95, seat.z - 1.5]], targets: [[X + 0.3, F + 1.9, 2768], [X + 0.2, F + 3.2, 2768]], fov: 46 },
      { kind: 'path', duration: 7, points: [[X + 3.6, F + 1.15, 2769.4], [X + 3.0, F + 1.0, 2766.4]], targets: [[X - 0.4, F + 0.7, 2762], [X - 0.5, F + 0.8, 2757.6]], fov: 48 },
      { kind: 'path', duration: 7, points: [[X - 2.6, F + 1.75, 2762.6], [X - 1.9, F + 1.6, 2763.2]], targets: [[X + 0.1, F + 1.45, 2766.2], [X, F + 1.42, 2766.2]], fov: 40 },
      { kind: 'path', duration: 5.2, points: [[X + 2.8, F + 2.1, 2761.6], [X + 2.3, F + 2.0, 2760.8]], targets: [[X - 0.4, F + 1.9, 2751], [X - 0.3, F + 1.9, 2751]], fov: 42 },
      { kind: 'path', duration: 9, points: [[X + 7.4, F + 2.4, 2781], [X + 6.4, F + 3.2, 2784]], targets: [[X - 1, F + 4, 2812], [X - 0.4, F + 5, 2816]], fov: 52 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '20:44' },
      { at: 13, type: 'keyVerse', ref: '26:16' },
      { at: 25, type: 'keyVerse', ref: '26:24' },
      { at: 37.5, type: 'keyVerse', ref: '26:32' },
      { at: 44.5, type: 'keyVerse', ref: '26:33' },
      { at: 52, type: 'keyVerse', ref: '26:34' },
    ],
    narrationTimes: [1.5, 12.5, 24.5, 37, 51],
    refs: ['20:42-55', '26:16-37', '7:103-112'],
    exploreSpawn: { x: X, z: 2792, yawDeg: 0 },
  },
  {
    id: 'the-magicians',
    part: 'egypt',
    duration: 69,
    initial: world('egypt', 'the-magicians', 'forenoon'),
    shots: [
      { kind: 'path', duration: 13, points: [[Q.x - 34, 27, Q.z + 46], [Q.x - 24, 21, Q.z + 38]], targets: [[Q.x + 6, 10, Q.z - 12], [Q.x + 2, 9.6, Q.z - 4]], fov: 48 },
      { kind: 'path', duration: 13, points: [g(Q.x - 3.6, 0.62, Q.z + 12.2), g(Q.x - 3.9, 0.75, Q.z + 10.2)], targets: [g(Q.x - 6.6, 1.0, Q.z - 2), g(Q.x - 6.6, 0.8, Q.z - 2)], fov: 54 },
      { kind: 'path', duration: 9, points: [g(Q.x + 12.4, 2.1, Q.z + 2.0), g(Q.x + 11.4, 1.9, Q.z + 1.4)], targets: [g(Q.x - 2, 0.9, Q.z - 1), g(Q.x - 4, 0.6, Q.z - 2.4)], fov: 40 },
      { kind: 'path', duration: 10, points: [g(Q.x + 0.4, 0.9, Q.z + 8), g(Q.x + 1.4, 1.2, Q.z + 13)], targets: [g(Q.x - 4.2, 0.3, Q.z - 6), g(Q.x - 3.4, 0.3, Q.z + 1)], fov: 48 },
      { kind: 'path', duration: 11, points: [g(Q.x - 4.6, 2.1, Q.z - 11.6), g(Q.x - 4.0, 1.9, Q.z - 10.4)], targets: [g(Q.x - 9.2, 0.3, Q.z + 1), g(Q.x - 9.2, 0.3, Q.z + 1)], fov: 48 },
      { kind: 'path', duration: 14, points: [g(Q.x - 13.4, 2.2, Q.z + 9.6), g(Q.x - 12.8, 1.9, Q.z + 7.4)], targets: [[Q.x - 1.6, 9 + stand + 1.2, Q.z - 22], [Q.x - 1.4, 9 + stand + 1.0, Q.z - 22]], fov: 44 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '20:59' },
      { at: 15, type: 'keyVerse', ref: '20:66' },
      { at: 27, type: 'keyVerse', ref: '20:69' },
      { at: 46, type: 'keyVerse', ref: '7:121' },
      { at: 57, type: 'keyVerse', ref: '20:72' },
    ],
    narrationTimes: [1.5, 13.5, 26, 45, 56.5],
    refs: ['20:56-73', '26:36-51', '7:111-126'],
    exploreSpawn: { x: Q.x + 6, z: Q.z + 4, yawDeg: 60 },
  },
  {
    id: 'the-signs',
    part: 'egypt',
    duration: 80,
    initial: world('egypt', 'the-signs', 'afternoon'),
    shots: [
      { kind: 'path', duration: 13, points: [g(TOWER.x - 21, 3.2, TOWER.z + 44), g(TOWER.x - 12, 4.4, TOWER.z + 42)], targets: [g(TOWER.x + 1, 11, TOWER.z), g(TOWER.x + 3, 12, TOWER.z)], fov: 54 },
      { kind: 'path', duration: 9.5, points: [g(D.x + 13, 1.25, D.z + 11), g(D.x + 10, 1.35, D.z + 11.5)], targets: [g(D.x - 2, 0.9, D.z - 3), g(D.x - 3, 0.9, D.z - 3)], fov: 48 },
      { kind: 'path', duration: 11, points: [g(S - 1.3, 2.5, 2846), g(S - 1.1, 2.6, 2843)], targets: [g(S + 0.3, 1.0, 2806), g(S + 0.3, 1.0, 2806)], fov: 50 },
      { kind: 'path', duration: 10.5, points: [g(L.x + 5, 1.7, L.z + 8.6), g(L.x + 2, 1.9, L.z + 9.2)], targets: [g(L.x + 1, 3.2, L.z - 8), g(L.x + 1, 3.4, L.z - 8)], fov: 54 },
      { kind: 'path', duration: 4.6, points: [g(G.x + 0.36, 0.52, G.z + 0.74), g(G.x + 0.28, 0.48, G.z + 0.66)], targets: [g(G.x - 0.02, 0.24, G.z - 0.04), g(G.x - 0.04, 0.24, G.z - 0.04)], fov: 34 },
      { kind: 'path', duration: 6.4, points: [g(G.x - 0.6, 0.26, G.z + 6.4), g(G.x - 0.4, 0.34, G.z + 5.8)], targets: [g(G.x + 0.1, 0.42, G.z), g(G.x + 0.1, 0.4, G.z)], fov: 44 },
      { kind: 'path', duration: 10, points: [[B.x + 8.6, 7.6, B.z + 9.6], [B.x + 7.6, 7.2, B.z + 9.0]], targets: [[B.x - 1.4, 6.4, B.z + 1.6], [B.x - 1.4, 6.5, B.z + 1.4]], fov: 50 },
      { kind: 'path', duration: 16, points: [g(M.x + 4.4, 1.9, M.z + 4.4), g(M.x + 3.4, 2.2, M.z + 5.8)], targets: [g(M.x - 0.6, 2.4, M.z - 3), g(M.x - 0.4, 3.6, M.z - 6)], fov: 50 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '28:38' },
      { at: 14, type: 'keyVerse', ref: '7:130' },
      { at: 17, type: 'timeOfDay', name: 'storm', seconds: 5 },
      { at: 22.5, type: 'timeOfDay', name: 'storm', seconds: 0 },
      { at: 21, type: 'rain', amount: 1, fade: 1 },
      { at: 24, type: 'audio', cue: 'thunder' },
      { at: 24.5, type: 'keyVerse', ref: '7:133' },
      { at: 33.4, type: 'rain', amount: 0, fade: 0.1 },
      { at: 33.4, type: 'timeOfDay', name: 'afternoon', seconds: 0 },
      { at: 54, type: 'river', amount: 1, fade: 0.1 },
      { at: 65, type: 'river', amount: 0, fade: 0.1 },
      { at: 65.5, type: 'keyVerse', ref: '7:134' },
      { at: 74, type: 'keyVerse', ref: '7:135' },
    ],
    narrationTimes: [1.5, 13.5, 24, 65, 73],
    refs: ['28:38', '40:36-37', '43:46-51', '7:127-135'],
    exploreSpawn: { x: M.x, z: M.z + 6, yawDeg: 0 },
  },
  {
    id: 'the-departure',
    part: 'egypt',
    duration: 56,
    initial: world('egypt', 'the-departure', 'night'),
    shots: [
      { kind: 'path', duration: 14, points: [g(S + 8.6, 1.7, 2597), g(S + 15.5, 1.9, 2584)], targets: [g(S + 1.2, 1.7, 2616), g(S + 5.6, 1.6, 2602)], fov: 46 },
      { kind: 'path', duration: 12.5, points: [g(X + 5.4, 1.9, 2874), g(X + 5.8, 2.2, 2877)], targets: [[X - 1.5, 17, 2826], [X - 1.5, 15, 2826]], fov: 52 },
      { kind: 'path', duration: 13.5, points: [g(S + 90, 4.2, 2478), g(S + 104, 8, 2466)], targets: [g(S + 40, 2.6, 2530), g(S + 48, 2.2, 2530)], fov: 48 },
      { kind: 'path', duration: 16, points: [[-826, F + 2.2, 2782], [-823, F + 3.4, 2776]], targets: [[-821, F + 1.4, 2740], [-821, F + 2, 2736]], fov: 52 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '26:52' },
      { at: 15, type: 'keyVerse', ref: '26:53' },
      { at: 28, type: 'keyVerse', ref: '26:57' },
      { at: 40, type: 'timeOfDay', name: 'predawn', seconds: 0 },
      { at: 41, type: 'timeOfDay', name: 'sunrise', seconds: 14 },
      { at: 42, type: 'keyVerse', ref: '44:25' },
    ],
    narrationTimes: [1.5, 14.5, 27, 41],
    refs: ['26:52-58', '44:23-26', '20:77'],
    exploreSpawn: { x: S + 4, z: 2606, yawDeg: 180 },
  },
];
