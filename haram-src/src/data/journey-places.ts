// Where each task of the guided Umrah is done, and the furniture it needs: the rows of Zamzam coolers
// and the barber's chair. Coolers like these stand in many places in the Haram, but these rows are
// placed for the model; the chair is in this model only (journey.ts says so).

import { MIQAT_SPOTS } from './miqat-plan';
import type { PilgrimKind, TaskId } from './journey';
import type { Level } from './levels';
import { SAFA_CENTER } from './plan-data';
import { gateFrames } from './structure';
import { KAABA, kaabaCorners, kaabaToWorld, kaabaToWorld3, MAQAM_LOCAL, masaAxis, masaPoint, type Vec2, type Vec3 } from './layout';
import { hillStand, roundKaaba } from '../journey/progress';

/** The radius the pilgrim is led round the Kaaba at (the drawn circuit's). */
export const CIRCUIT_RADIUS = 20;

export interface CoolerRow extends Vec2 {
  /** Rotation about +Y; the taps face local +Z. */
  rotationY: number;
  count: number;
}

/** Between two coolers of a row, metres. */
export const COOLER_GAP = 0.62;

const row = (x: number, z: number, facing: Vec2, count: number): CoolerRow => ({ x, z, rotationY: Math.atan2(facing.x, facing.z), count });

/** Rows of coolers in the halls round the courtyard; the first is on the way from the Maqam to Safa. */
export const COOLER_ROWS: readonly CoolerRow[] = [
  row(80, 20, { x: 0, z: -1 }, 10),
  row(-30, 100, { x: 0, z: -1 }, 10),
  row(70, 60, { x: -1, z: 0 }, 10),
  row(-100, 30, { x: 1, z: 0 }, 10),
  row(-70, -80, { x: 0, z: 1 }, 10),
  row(20, -110, { x: 0, z: 1 }, 10),
  row(80, -50, { x: -1, z: 0 }, 10),
];

/** Where the pilgrim stands to drink: before the middle of the first row. */
function drinkSpot(): { position: Vec2; lookAt: Vec3 } {
  const r = COOLER_ROWS[0];
  const out = { x: Math.sin(r.rotationY), z: Math.cos(r.rotationY) };
  return { position: { x: r.x + out.x * 1.02, z: r.z + out.z * 1.02 }, lookAt: { x: r.x, y: 1, z: r.z } };
}

const { length: masaLength, dir } = masaAxis();
/** The barber's chair, beside Marwah: where it stands and which way someone in it faces (rotation.y). */
export const BARBER_CHAIR: Vec2 & { facing: number } = {
  // To the side of the lanes the people walk in (sai-crowd.ts).
  ...masaPoint(1 - 19 / masaLength, 20),
  // Towards the middle of the Mas'a.
  facing: Math.atan2(-dir.z, dir.x),
};

export interface TaskSpot {
  level: Level;
  position: Vec2;
  lookAt: Vec3;
  /** Within this distance the pilgrim has arrived. */
  radius: number;
}

function gateSpot(): { position: Vec2; lookAt: Vec3; outside: Vec2 } {
  const frame = gateFrames().find((f) => f.gate.id === 'kingAbdulazizGate');
  if (!frame) throw new Error('King Abdulaziz Gate is not on the plan');
  const at = (out: number): Vec2 => ({ x: frame.center.x + frame.outward.x * out, z: frame.center.z + frame.outward.z * out });
  return { position: at(4.5), lookAt: { ...at(-14), y: 2.2 }, outside: at(30) };
}

/** Where the coach leaves the pilgrim, in front of the gate. */
export function arrivalInMakkah(): { position: Vec2; lookAt: Vec3 } {
  const gate = gateSpot();
  return { position: gate.outside, lookAt: { ...gate.lookAt, y: 7 } };
}

const KAABA_LOOK: Vec3 = { x: 0, y: KAABA.height * 0.45, z: 0 };

/** Where a task is done; null when it is done wherever the pilgrim stands. */
export function taskSpot(id: TaskId, who: PilgrimKind): TaskSpot | null {
  const miqat = (spot: { position: Vec2; lookAt: Vec3 }, radius = 1.3): TaskSpot => ({ level: 'miqat', ...spot, radius });
  const haram = (position: Vec2, lookAt: Vec3, radius = 1.6): TaskSpot => ({ level: 'ground', position, lookAt, radius });
  switch (id) {
    case 'arrive':
      return miqat(MIQAT_SPOTS.arrive, 4);
    case 'wash':
      return miqat(who === 'man' ? MIQAT_SPOTS.washMen : MIQAT_SPOTS.washWomen);
    case 'clothes':
      return miqat(MIQAT_SPOTS.clothes);
    case 'check':
      return miqat(MIQAT_SPOTS.check);
    case 'intention':
      return miqat(MIQAT_SPOTS.intention, 2);
    case 'talbiyah':
      return miqat(MIQAT_SPOTS.talbiyah, 2.5);
    case 'gate':
      return haram(gateSpot().position, gateSpot().lookAt, 3);
    case 'sight':
      return haram({ x: -17.5, z: 56 }, { ...KAABA_LOOK, y: 8 }, 3);
    case 'line': {
      const stone = kaabaCorners().east;
      return haram(roundKaaba(-0.03, CIRCUIT_RADIUS), { x: stone.x, y: KAABA.blackStoneHeight, z: stone.z }, 1.8);
    }
    case 'maqam':
    case 'pray':
      return haram(kaabaToWorld(MAQAM_LOCAL.x, 30), kaabaToWorld3(MAQAM_LOCAL.x, 3, 0), 2);
    case 'drink':
      return haram(drinkSpot().position, drinkSpot().lookAt, 0.9);
    case 'safa':
      return haram(hillStand('safa'), { x: SAFA_CENTER.x, y: 2.6, z: SAFA_CENTER.z }, 2.5);
    case 'dhikr':
      return haram(hillStand('safa'), KAABA_LOOK, 6);
    case 'hair': {
      const { x, z, facing } = BARBER_CHAIR;
      // A step in front of the chair.
      const position = { x: x - Math.sin(facing) * 1.5, z: z - Math.cos(facing) * 1.5 };
      return haram(position, { x, y: 1.2, z }, 1.4);
    }
    default:
      return null;
  }
}
