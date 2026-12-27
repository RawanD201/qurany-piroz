import { MOUNT } from '../../world/land/lands';
import { type Chapter, g, world } from './common';

const { halt, tree, camp, ledge, falling } = MOUNT;
const at = { x: tree.x - 7.6, z: tree.z - 6.2 };

export const THE_FIRE: Chapter = {
  id: 'the-fire',
  part: 'madyan',
  duration: 66,
  initial: world('mount', 'the-fire', 'night'),
  shots: [
    // The travellers in the dark, and a light far away on the side of the mount.
    { kind: 'path', duration: 15, points: [g(halt.x - 5.6, 1.9, halt.z - 0.2), g(halt.x - 4.4, 1.8, halt.z + 0.6)], targets: [g(halt.x + 12, 1.6, halt.z + 8.6), g(halt.x + 20, 2.2, halt.z + 14.5)], fov: 44 },
    { kind: 'path', duration: 11, points: [g(205, 2.4, 186), g(222, 2.1, 198)], targets: [g(tree.x, 3.6, tree.z), g(tree.x, 3.8, tree.z)], fov: 44 },
    { kind: 'path', duration: 10, points: [g(at.x - 10, 1.9, at.z + 2.2), g(at.x - 8.8, 1.7, at.z + 3)], targets: [g(at.x + 0.5, 2.5, at.z - 0.4), g(at.x + 2.6, 2.6, at.z + 0.8)], fov: 50 },
    { kind: 'path', duration: 18, points: [g(at.x + 3.6, 1.15, at.z + 5.6), g(at.x + 2.0, 1.0, at.z + 3.2)], targets: [g(at.x + 0.6, 0.6, at.z), g(at.x - 1.6, 0.55, at.z - 1.6)], fov: 52 },
    { kind: 'path', duration: 14, points: [g(at.x + 2.8, 1.5, at.z + 2.6), g(at.x + 3.6, 1.7, at.z + 4)], targets: [g(at.x - 1, 1.35, at.z - 0.2), g(at.x - 1.2, 1.6, at.z - 0.4)], fov: 44 },
  ],
  events: [
    { at: 3, type: 'keyVerse', ref: '20:10' },
    { at: 26, type: 'keyVerse', ref: '20:12' },
    { at: 36, type: 'keyVerse', ref: '20:20' },
    { at: 54, type: 'keyVerse', ref: '28:32' },
  ],
  narrationTimes: [1.5, 11, 24, 35, 53],
  refs: ['28:29-35', '20:9-36', '27:7-12'],
  exploreSpawn: { x: at.x - 14, z: at.z - 10, yawDeg: 140 },
};

export const THE_APPOINTMENT: Chapter = {
  id: 'the-appointment',
  part: 'wilderness',
  duration: 64,
  initial: world('mount', 'the-appointment', 'dusk'),
  shots: [
    { kind: 'path', duration: 12, points: [g(camp.x + 28, 3.2, camp.z + 20), g(camp.x + 25, 3.8, camp.z + 24)], targets: [g(camp.x + 6, 1.4, camp.z + 6), g(camp.x + 14, 1.4, camp.z + 17)], fov: 44 },
    { kind: 'path', duration: 12, points: [g(139, 2.6, 113), g(155, 2.4, 125)], targets: [g(166, 1.6, 131), g(190, 6, 150)], fov: 46 },
    { kind: 'path', duration: 13, points: [g(ledge.x + 5.2, 1.9, ledge.z + 1.6), g(ledge.x + 4.2, 2.1, ledge.z + 1.2)], targets: [[falling.x + 420, 60, falling.z + 60], [falling.x + 420, 70, falling.z + 60]], fov: 42 },
    { kind: 'path', duration: 15, points: [g(ledge.x + 14, 7, ledge.z + 5), g(ledge.x + 22, 11, ledge.z + 7)], targets: [[falling.x + 300, 70, falling.z + 40], [falling.x + 300, 50, falling.z + 40]], fov: 40 },
    { kind: 'path', duration: 16, points: [g(ledge.x + 3.2, 1.5, ledge.z + 4.4), g(ledge.x + 2.2, 1.7, ledge.z + 5)], targets: [g(ledge.x - 1, 1.2, ledge.z + 0.2), g(ledge.x - 1.6, 1.3, ledge.z)], fov: 46 },
  ],
  events: [
    { at: 3, type: 'keyVerse', ref: '7:142' },
    { at: 12, type: 'timeOfDay', name: 'night', seconds: 0 },
    { at: 20, type: 'timeOfDay', name: 'predawn', seconds: 4 },
    { at: 24, type: 'timeOfDay', name: 'morning', seconds: 0 },
    { at: 26, type: 'keyVerse', ref: '7:143' },
    { at: 52, type: 'keyVerse', ref: '7:145' },
    { at: 52, type: 'timeOfDay', name: 'morning', seconds: 0 },
  ],
  narrationTimes: [1.5, 13, 25, 37, 52.5],
  refs: ['7:142-145'],
  exploreSpawn: { x: camp.x + 24, z: camp.z + 28, yawDeg: 130 },
};

export const THE_CALF: Chapter = {
  id: 'the-calf',
  part: 'wilderness',
  duration: 68,
  initial: world('mount', 'the-calf', 'dusk'),
  shots: [
    { kind: 'path', duration: 11.5, points: [g(camp.x + 9.6, 2.5, camp.z + 5.4), g(camp.x + 7.6, 2.2, camp.z + 6.4)], targets: [g(camp.x - 2, 0.8, camp.z - 2), g(camp.x - 2, 0.7, camp.z - 2)], fov: 44 },
    // Only the backs of those who sit around it.
    { kind: 'path', duration: 12.5, points: [g(camp.x + 15.5, 1.55, camp.z + 8.5), g(camp.x + 14, 1.5, camp.z + 10.4)], targets: [g(camp.x - 2, 1.0, camp.z - 2), g(camp.x - 2, 1.0, camp.z - 2)], fov: 36 },
    { kind: 'path', duration: 11, points: [g(camp.x + 40, 17, camp.z - 34), g(camp.x + 46, 15, camp.z - 24)], targets: [g(camp.x, 0, camp.z), g(camp.x, 0, camp.z)], fov: 40 },
    { kind: 'path', duration: 12, points: [g(camp.x + 0.6, 1.9, camp.z - 0.4), g(camp.x + 0.2, 1.8, camp.z + 0.2)], targets: [g(camp.x + 14, 1.5, camp.z + 17), g(camp.x + 7, 1.4, camp.z + 9)], fov: 44 },
    { kind: 'path', duration: 21, points: [g(camp.x + 11, 2.6, camp.z + 1), g(camp.x + 17, 5.5, camp.z - 3)], targets: [g(camp.x - 1, 1.2, camp.z - 1), g(camp.x + 2, 1.6, camp.z - 3)], fov: 48 },
  ],
  events: [
    { at: 11.5, type: 'timeOfDay', name: 'night', seconds: 0 },
    { at: 14, type: 'keyVerse', ref: '20:89' },
    { at: 25, type: 'keyVerse', ref: '20:90' },
    { at: 35, type: 'timeOfDay', name: 'predawn', seconds: 0 },
    { at: 38, type: 'keyVerse', ref: '20:86' },
    { at: 47, type: 'keyVerse', ref: '20:98' },
    { at: 50, type: 'timeOfDay', name: 'sunrise', seconds: 12 },
  ],
  narrationTimes: [1.5, 13, 24.5, 36, 48],
  refs: ['7:148', '20:85-98'],
  exploreSpawn: { x: camp.x + 26, z: camp.z + 30, yawDeg: -40 },
};

export const RAISED_MOUNTAIN: Chapter = {
  id: 'raised-mountain',
  part: 'wilderness',
  duration: 64,
  initial: world('mount', 'raised-mountain', 'morning'),
  shots: [
    { kind: 'path', duration: 11, points: [g(ledge.x + 4.4, 1.3, ledge.z + 3), g(ledge.x + 3.2, 1.6, ledge.z + 4.2)], targets: [g(ledge.x + 0.4, 0.6, ledge.z + 0.4), g(ledge.x - 0.4, 1.3, ledge.z + 0.4)], fov: 46 },
    { kind: 'path', duration: 16, points: [g(124, 7, 62), g(118, 6, 54)], targets: [g(96, 1, 70), g(98, 1, 71)], fov: 46 },
    { kind: 'path', duration: 12, points: [g(camp.x + 34, 2.2, camp.z + 42), g(camp.x + 31, 2.4, camp.z + 38)], targets: [[camp.x - 60, 34, camp.z - 70], [camp.x - 20, 48, camp.z - 40]], fov: 64 },
    // The whole of it, from outside its shadow.
    { kind: 'path', duration: 6, points: [g(camp.x + 330, 34, camp.z + 190), g(camp.x + 322, 38, camp.z + 200)], targets: [[camp.x, 50, camp.z], [camp.x, 48, camp.z]], fov: 48 },
    { kind: 'path', duration: 7, points: [g(camp.x + 13, 1.7, camp.z + 13), g(camp.x + 12, 1.6, camp.z + 11)], targets: [g(camp.x - 6, 8, camp.z - 8), g(camp.x - 6, 6, camp.z - 8)], fov: 66 },
    { kind: 'path', duration: 14, points: [g(camp.x + 90, 40, camp.z + 100), g(camp.x + 84, 44, camp.z + 106)], targets: [g(camp.x - 10, 18, camp.z - 10), g(camp.x, 6, camp.z)], fov: 46 },
  ],
  events: [
    { at: 3, type: 'keyVerse', ref: '7:154' },
    { at: 14, type: 'keyVerse', ref: '7:155' },
    { at: 29, type: 'keyVerse', ref: '7:171' },
    { at: 51, type: 'keyVerse', ref: '2:64' },
  ],
  narrationTimes: [1.5, 12, 28, 39.5, 52],
  refs: ['7:154-155', '7:171', '2:63-64'],
  exploreSpawn: { x: camp.x + 26, z: camp.z + 30, yawDeg: -40 },
};

export const PEACE: Chapter = {
  id: 'peace',
  part: 'peace',
  duration: 52,
  initial: world('mount', 'peace', 'sunrise'),
  shots: [
    { kind: 'path', duration: 15, points: [g(56, 1.9, 13), g(66, 2.1, 24)], targets: [g(26, 1.4, -8), g(42, 1.4, 12)], fov: 46 },
    { kind: 'path', duration: 13, points: [g(-120, 26, 20), g(-96, 30, 26)], targets: [g(0, 0, -40), g(20, 0, -20)], fov: 46 },
    { kind: 'path', duration: 24, points: [g(150, 6, 60), g(176, 46, 40)], targets: [[40, 6, -20], [-420, 110, -240]], fov: 48, ease: 'in' },
  ],
  events: [
    { at: 2, type: 'keyVerse', ref: '37:114' },
    { at: 26, type: 'keyVerse', ref: '37:120' },
  ],
  narrationTimes: [1.5, 13, 25, 37],
  refs: ['37:114-122', '19:51', '33:69'],
  exploreSpawn: { x: 40, z: 30, yawDeg: -40 },
};
