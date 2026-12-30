import { WILD } from '../../world/land/lands';
import { type Chapter, g, world } from './common';

const { camp, rock, edge, cow } = WILD;

export const TWELVE_SPRINGS: Chapter = {
  id: 'twelve-springs',
  part: 'wilderness',
  duration: 62,
  initial: world('wild', 'twelve-springs', 'clouded'),
  shots: [
    { kind: 'path', duration: 13, points: [g(camp.x + 6.8, 0.75, camp.z + 9.4), g(camp.x + 5, 1.5, camp.z + 11.4)], targets: [g(camp.x - 4, 0.3, camp.z + 3), g(camp.x - 5, 1.2, camp.z + 1)], fov: 48 },
    { kind: 'path', duration: 11, points: [g(rock.x - 40, 17, rock.z - 28), g(rock.x - 34, 15, rock.z - 34)], targets: [g(rock.x, 0, rock.z), g(rock.x, 0, rock.z)], fov: 48 },
    { kind: 'path', duration: 12, points: [g(rock.x - 9.6, 1.8, rock.z + 1.2), g(rock.x - 10.4, 2.2, rock.z + 2.6)], targets: [g(rock.x - 3, 1.8, rock.z - 2), g(rock.x - 2.4, 1.5, rock.z - 1)], fov: 52 },
    { kind: 'orbit', duration: 12, center: g(rock.x, 0.4, rock.z) as [number, { ground: number }, number], radius: 25, height: 11, fromDeg: 205, toDeg: 160, fov: 50 },
    { kind: 'path', duration: 14, points: [g(rock.x - 17.5, 1.7, rock.z + 7), g(rock.x - 21, 4.5, rock.z + 11)], targets: [g(rock.x - 6, 0.6, rock.z + 1), g(rock.x, 0.8, rock.z)], fov: 48 },
  ],
  events: [
    { at: 3, type: 'keyVerse', ref: '2:57' },
    { at: 13, type: 'timeOfDay', name: 'afternoon', seconds: 0 },
    { at: 24, type: 'keyVerse', ref: '2:60' },
    { at: 50, type: 'keyVerse', ref: '2:61' },
  ],
  narrationTimes: [1.5, 13.5, 24, 37, 49],
  refs: ['2:57', '2:60-61', '7:160'],
  exploreSpawn: { x: rock.x - 24, z: rock.z - 18, yawDeg: 130 },
};

export const THE_HOLY_LAND: Chapter = {
  id: 'the-holy-land',
  part: 'wilderness',
  duration: 66,
  initial: world('wild', 'the-holy-land', 'morning'),
  shots: [
    { kind: 'path', duration: 11.5, points: [g(edge.x - 5.5, 2.3, edge.z - 3.5), g(edge.x - 4.2, 2.2, edge.z - 3)], targets: [g(edge.x + 1, 1.3, edge.z + 8), g(edge.x + 1, 1.3, edge.z + 10)], fov: 50 },
    { kind: 'path', duration: 10.5, points: [g(edge.x + 3.4, 2.7, edge.z + 11), g(edge.x + 2.6, 2.9, edge.z + 9.4)], targets: [[34, -72, -500], [34, -84, -500]], fov: 32 },
    { kind: 'path', duration: 11, points: [g(edge.x - 1.0, 1.8, edge.z + 12.2), g(edge.x - 0.2, 1.75, edge.z + 11.6)], targets: [g(edge.x + 3.2, 1.25, edge.z + 6.6), g(edge.x + 3.2, 1.25, edge.z + 7)], fov: 44 },
    { kind: 'path', duration: 11, points: [g(edge.x - 13, 5.4, edge.z + 4), g(edge.x - 15.5, 6.6, edge.z + 5)], targets: [g(edge.x, 0.6, edge.z + 20), g(edge.x, 0.6, edge.z + 21)], fov: 48 },
    { kind: 'path', duration: 11, points: [g(38, 1.8, 158.5), g(26, 2.2, 160)], targets: [g(62, 1.2, 142), g(34, 1.2, 144)], fov: 48 },
    { kind: 'path', duration: 11, points: [g(-20, 14, 186), g(-34, 30, 214)], targets: [g(40, 0, 140), g(50, 4, 120)], fov: 48 },
  ],
  events: [
    { at: 3, type: 'keyVerse', ref: '5:21' },
    { at: 23, type: 'keyVerse', ref: '5:23' },
    { at: 34, type: 'keyVerse', ref: '5:24' },
    { at: 44, type: 'timeOfDay', name: 'afternoon', seconds: 0 },
    { at: 46, type: 'keyVerse', ref: '5:26' },
    { at: 55, type: 'timeOfDay', name: 'dusk', seconds: 0 },
    { at: 57, type: 'timeOfDay', name: 'night', seconds: 9 },
  ],
  narrationTimes: [1.5, 12, 22.5, 33.5, 45],
  refs: ['5:20-26'],
  exploreSpawn: { x: edge.x - 12, z: edge.z + 6, yawDeg: 60 },
};

const field = { x: cow.x + 58, z: cow.z - 10 };
const shroud = { x: cow.x - 6, z: cow.z - 8 };

export const THE_COW: Chapter = {
  id: 'the-cow',
  part: 'others',
  duration: 64,
  initial: world('wild', 'the-cow', 'morning'),
  shots: [
    { kind: 'path', duration: 12, points: [g(cow.x + 5.8, 1.9, cow.z - 4.6), g(cow.x + 4.8, 1.9, cow.z - 4)], targets: [g(cow.x - 1.6, 1.2, cow.z + 4), g(cow.x - 1.6, 1.2, cow.z + 5)], fov: 48 },
    { kind: 'path', duration: 13, points: [g(field.x - 2.6, 1.7, field.z + 9.6), g(field.x + 1.8, 1.7, field.z + 9.8)], targets: [g(field.x, 0.9, field.z), g(field.x + 0.4, 0.9, field.z)], fov: 46 },
    { kind: 'path', duration: 12, points: [g(field.x + 0.5, 1.45, field.z + 11.2), g(field.x + 3.4, 1.4, field.z + 11)], targets: [g(field.x - 2.4, 0.9, field.z + 5.4), g(field.x + 0.6, 0.9, field.z + 5.6)], fov: 38 },
    { kind: 'path', duration: 11.5, points: [g(cow.x + 9, 2.2, cow.z - 6.4), g(cow.x + 5.4, 2.1, cow.z - 5)], targets: [g(cow.x + 12, 1, cow.z + 2), g(cow.x + 5, 1, cow.z + 3.4)], fov: 48 },
    { kind: 'path', duration: 15.5, points: [g(shroud.x - 5.4, 3.4, shroud.z + 6), g(shroud.x - 6.8, 4.6, shroud.z + 7.2)], targets: [g(shroud.x + 0.4, 0.6, shroud.z), g(shroud.x + 0.4, 0.8, shroud.z)], fov: 48 },
  ],
  events: [
    { at: 3, type: 'keyVerse', ref: '2:67' },
    { at: 13, type: 'keyVerse', ref: '2:68' },
    { at: 25, type: 'keyVerse', ref: '2:69' },
    { at: 38, type: 'keyVerse', ref: '2:71' },
    { at: 50, type: 'keyVerse', ref: '2:73' },
  ],
  narrationTimes: [1.5, 12.5, 25, 37, 49.5],
  refs: ['2:67-73'],
  exploreSpawn: { x: cow.x + 16, z: cow.z - 12, yawDeg: 220 },
};

export const QARUN: Chapter = {
  id: 'qarun',
  part: 'others',
  duration: 64,
  initial: world('wild', 'qarun', 'afternoon'),
  shots: [
    { kind: 'path', duration: 12.5, points: [g(cow.x + 9.5, 2.3, cow.z + 27), g(cow.x + 7, 2.2, cow.z + 28.5)], targets: [g(cow.x - 1, 2.2, cow.z + 12), g(cow.x - 1, 1.9, cow.z + 14)], fov: 50 },
    { kind: 'path', duration: 13, points: [g(cow.x - 5.4, 1.8, cow.z + 20.6), g(cow.x - 4.6, 1.8, cow.z + 21.4)], targets: [g(cow.x + 0.4, 1.7, cow.z + 13), g(cow.x + 0.4, 1.7, cow.z + 13)], fov: 46 },
    { kind: 'path', duration: 15, points: [g(cow.x + 7.9, 1.9, cow.z + 37.4), g(cow.x + 9, 2.1, cow.z + 41)], targets: [g(cow.x, 2.1, cow.z + 24), g(cow.x + 1.6, 1.8, cow.z + 28)], fov: 46 },
    { kind: 'path', duration: 11, points: [g(cow.x + 34, 13, cow.z + 32), g(cow.x + 36, 14, cow.z + 35)], targets: [g(cow.x, 3.4, cow.z), g(cow.x, 1, cow.z)], fov: 48 },
    { kind: 'path', duration: 15, points: [g(cow.x - 12, 3, cow.z + 29), g(cow.x - 9, 6, cow.z + 34)], targets: [g(cow.x, 0.6, cow.z + 8), g(cow.x, 0.6, cow.z)], fov: 50 },
  ],
  events: [
    { at: 3, type: 'keyVerse', ref: '28:76' },
    { at: 14, type: 'keyVerse', ref: '28:77' },
    { at: 26, type: 'keyVerse', ref: '28:79' },
    { at: 41, type: 'keyVerse', ref: '28:81' },
    { at: 53, type: 'keyVerse', ref: '28:82' },
  ],
  narrationTimes: [1.5, 13, 26, 40, 52],
  refs: ['28:76-82'],
  exploreSpawn: { x: cow.x + 12, z: cow.z + 30, yawDeg: 20 },
};
