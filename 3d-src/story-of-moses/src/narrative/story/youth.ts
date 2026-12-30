import { YOUTH } from '../../story/scenes/youth';
import { AXIS_X } from '../../world/city/plan';
import { type Chapter, g, world } from './common';

const X = YOUTH.street;
const B = YOUTH.bank;
/** Both on the paving of the palace, which lies a metre and a half above the ground that `g` counts from. */
const { garden: G, court: C } = YOUTH;
/** Where the water begins at that place on the bank. */
const S = 2913.4;

export const YOUTH_CHAPTERS: readonly Chapter[] = [
  {
    id: 'the-river',
    part: 'youth',
    duration: 62,
    initial: world('egypt', 'the-river', 'night'),
    shots: [
      { kind: 'path', duration: 12, points: [g(X - 0.9, 1.75, 2841), g(X - 0.7, 1.8, 2843)], targets: [g(X + 0.2, 1.6, 2815), g(X + 0.3, 1.5, 2820)], fov: 46 },
      { kind: 'path', duration: 11, points: [[X + 22, 27, 2898], [X + 8, 32, 2905]], targets: [[X - 6, 8, 2800], [X, 8, 2790]], fov: 48 },
      { kind: 'path', duration: 13, points: [g(B + 2.7, 1.25, S - 1.5), g(B + 2.3, 1.15, S - 0.7)], targets: [g(B + 0.1, 0.55, S - 1), g(B, 0.45, S - 0.5)], fov: 44 },
      { kind: 'path', duration: 11, points: [[B + 6.2, 5.95, S + 5.6], [B + 13, 6.0, S + 6.4]], targets: [[B + 1.4, 5.5, S + 1.4], [B + 7.4, 5.4, S + 3.2]], fov: 40 },
      { kind: 'path', duration: 15, points: [[B + 27, 6.7, S + 14], [B + 34, 7.6, S + 17]], targets: [[B + 13, 6.3, S - 3], [B + 25, 6.4, S - 3]], fov: 42 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '28:4' },
      { at: 13, type: 'keyVerse', ref: '28:5' },
      { at: 24, type: 'keyVerse', ref: '28:7' },
      { at: 36, type: 'timeOfDay', name: 'predawn', seconds: 18 },
      { at: 49, type: 'keyVerse', ref: '28:11' },
    ],
    narrationTimes: [1.5, 12.5, 23.5, 36, 48],
    refs: ['28:4-7', '28:11', '20:38-39'],
    exploreSpawn: { x: X, z: 2874, yawDeg: 180 },
  },
  {
    id: 'the-palace',
    part: 'youth',
    duration: 62,
    initial: world('egypt', 'the-palace', 'morning'),
    shots: [
      { kind: 'path', duration: 12, points: [[AXIS_X + 5.6, 6.7, 2918.5], [AXIS_X + 4.6, 6.4, 2917.4]], targets: [[AXIS_X - 1.4, 6.9, 2911], [AXIS_X + 0.4, 6.3, 2912.6]], fov: 50 },
      { kind: 'path', duration: 13, points: [g(G.x + 3.6, 2.15, G.z + 5.6), g(G.x + 1.9, 2.1, G.z + 5.3)], targets: [g(G.x - 1, 2.4, G.z), g(G.x - 1.1, 2.3, G.z - 0.4)], fov: 52 },
      { kind: 'path', duration: 11, points: [g(B - 2.9, 1.5, S - 5.0), g(B - 2.3, 1.4, S - 4.6)], targets: [[B + 1.0, 6.7, S - 0.6], [B + 1.6, 6.5, S + 0.4]], fov: 46 },
      { kind: 'path', duration: 12, points: [g(C.x - 6.6, 2.12, C.z + 0.4), g(C.x - 5.0, 2.08, C.z + 0.2)], targets: [g(C.x + 1, 2.1, C.z - 0.7), g(C.x + 1.4, 1.8, C.z - 0.1)], fov: 48 },
      { kind: 'path', duration: 14, points: [g(X - 2.0, 1.2, 2849.2), g(X - 1.2, 0.95, 2849.6)], targets: [g(X + 1.0, 0.8, 2851.2), g(X + 1.1, 0.62, 2851.1)], fov: 46 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '28:8' },
      { at: 14, type: 'keyVerse', ref: '28:9' },
      { at: 26, type: 'keyVerse', ref: '28:10' },
      { at: 37, type: 'keyVerse', ref: '28:12' },
      { at: 48, type: 'timeOfDay', name: 'afternoon', seconds: 0 },
      { at: 49, type: 'keyVerse', ref: '28:13' },
    ],
    narrationTimes: [1.5, 12.5, 25.5, 36.5, 48.5],
    refs: ['28:8-13', '20:39-40'],
    exploreSpawn: { x: C.x, z: C.z + 14, yawDeg: 0 },
  },
  {
    id: 'the-flight',
    part: 'youth',
    duration: 63,
    initial: world('egypt', 'the-flight', 'afternoon'),
    shots: [
      { kind: 'path', duration: 12, points: [g(AXIS_X + 2.6, 1.7, 2866), g(AXIS_X + 2.4, 1.9, 2872)], targets: [g(AXIS_X - 0.6, 3.4, 2842), g(AXIS_X - 0.6, 2.6, 2858)], fov: 50 },
      { kind: 'path', duration: 13.5, points: [g(X + 1.2, 2.1, 2808), g(X + 1.0, 1.9, 2790)], targets: [g(X, 1.3, 2775), g(X, 1.2, 2770)], fov: 46 },
      { kind: 'path', duration: 10.5, points: [g(B - 37.6, 1.6, S - 18.6), g(B - 37.0, 1.5, S - 19)], targets: [g(B - 33.6, 1.5, S - 16.4), g(B - 33.6, 1.5, S - 16.4)], fov: 46 },
      { kind: 'path', duration: 14, points: [g(X + 1.0, 1.75, 2806.5), g(X + 1.15, 1.7, 2804.4)], targets: [g(X - 0.3, 1.45, 2780), g(X - 0.2, 1.35, 2790)], fov: 48 },
      { kind: 'path', duration: 13, points: [g(X + 9, 1.7, 2592), g(X + 13, 2.4, 2580)], targets: [g(X + 0.6, 1.9, 2612), g(X + 4, 2.0, 2602)], fov: 34 },
    ],
    events: [
      { at: 3, type: 'keyVerse', ref: '28:14' },
      { at: 14, type: 'keyVerse', ref: '28:15' },
      { at: 25.5, type: 'timeOfDay', name: 'dusk', seconds: 0 },
      { at: 27, type: 'keyVerse', ref: '28:16' },
      { at: 36, type: 'timeOfDay', name: 'morning', seconds: 0 },
      { at: 38, type: 'keyVerse', ref: '28:20' },
      { at: 51, type: 'keyVerse', ref: '28:21' },
    ],
    narrationTimes: [1.5, 12.5, 26, 36.5, 50.5],
    refs: ['28:14-21'],
    exploreSpawn: { x: X, z: 2866, yawDeg: 0 },
  },
];
