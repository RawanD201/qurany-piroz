// Builds the collision world from the same layout data the 3D geometry is built from.

import {
  BALCONY,
  HIJR,
  KAABA,
  KAABA_HALF_D,
  KAABA_HALF_W,
  MASA,
  WALL_THICKNESS,
  WORLD_BOUNDS,
  hijrCenterline,
  kaabaToWorld,
  MAQAM,
  masaAxis,
  maqamPosition,
  worldToKaaba,
  type Vec2,
} from '../data/layout';
import { LANDMARKS, MARWAH_CENTER, SAFA_CENTER } from '../data/plan-data';
import { pairs } from '../data/polygon';
import {
  HALL_FACADE_THICKNESS,
  MINARET_BASE_HALF,
  exteriorWalls,
  gateFrames,
  hallColumns,
  hallFacadePiers,
  masaColumns,
  masaPiers,
  masaRails,
  minarets,
  northBlock,
  portalOf,
  porticoColumns,
  porticoPiers,
} from '../data/structure';
import { KAABA_INTERIOR, DOOR_LEAVES, doorLeaves } from '../data/kaaba-interior';
import { DOORWAY, KAABA_STAIRS, stairsHeight } from '../data/kaaba-stairs';
import { COOLER_GAP, COOLER_ROWS } from '../data/journey-places';
import { SHELF, shelves } from '../data/hall-furniture';
import { footprint, placePrayingPeople, type PrayingPerson } from '../data/praying-people';
import { CollisionWorld } from './collision';

export const ROCK_RADIUS = 7;
/** The rail round the exposed rock of Safa, and the glass before Marwah's. */
export const ROCK_FENCE = 7.5;
export const PORTAL_DEPTH = 2.6;

/**
 * The clock-tower balcony: a world of its own, high up, whose bounds are its railings and the
 * tower wall (kept a little way off, so the camera's near plane never clips the glass).
 */
export function buildBalconyWorld(): CollisionWorld {
  const { minX, maxX, innerZ, depth, inset, floorY } = BALCONY;
  return new CollisionWorld({ minX: minX + inset, maxX: maxX - inset, minZ: innerZ - depth + inset, maxZ: innerZ - inset }, 8, floorY);
}

/** Kaaba-local points in world coordinates. */
const fromKaaba = (points: readonly [number, number][]): Vec2[] => points.map(([x, z]) => kaabaToWorld(x, z));

/**
 * Inside the Kaaba: a room of its own at the door's sill height, bounded by its four walls,
 * with the pillars, the cupboard and the staircase enclosure in the way. With the door open, its
 * leaves stand open in the room and the visitor can step into the doorway; with the stairs at it
 * too (`exit`), the doorway leads out through the wall to just beyond it, where the visitor passes
 * onto the Haram's ground (see data/kaaba-stairs.ts). Without them it stops short of the drop.
 */
export function buildKaabaInteriorWorld(options: { doorOpen?: boolean; exit?: boolean } = {}): CollisionWorld {
  const { halfW, halfD, floorY, pillars, pillarBase, cupboard, stair } = KAABA_INTERIOR;
  const { left, right } = KAABA_STAIRS;
  const corners = fromKaaba([[-halfW, -halfD], [halfW, -halfD], [halfW, halfD], [-halfW, halfD]]);
  const corridorEnd = options.exit ? DOORWAY.roomEnd : DOORWAY.outer - 0.1;
  const corridor = fromKaaba([[right, halfD], [right, corridorEnd], [left, corridorEnd], [left, halfD]]);
  const extent = options.doorOpen ? [...corners, ...corridor] : corners;
  const xs = extent.map((c) => c.x);
  const zs = extent.map((c) => c.z);
  const world = new CollisionWorld({ minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) }, 2, floorY);
  if (options.doorOpen) {
    // The walls from one side of the doorway round to the other, and the doorway's sides.
    world.addPolyline(fromKaaba([[left, halfD], [-halfW, halfD], [-halfW, -halfD], [halfW, -halfD], [halfW, halfD], [right, halfD]]), 0.12, { tall: true });
    world.addPolyline(corridor, 0.02, { tall: true });
    for (const leaf of doorLeaves()) {
      const [a, b] = fromKaaba([[leaf.hinge.x, leaf.hinge.z], [leaf.openEdge.x, leaf.openEdge.z]]);
      world.addSegment(a.x, a.z, b.x, b.z, DOOR_LEAVES.thickness / 2, { tall: true });
    }
  } else {
    world.addPolyline([...corners, corners[0]], 0.12, { tall: true });
  }
  for (const x of pillars.xs) {
    const p = kaabaToWorld(x, pillars.z);
    world.addBox(p.x, p.z, pillarBase.half, pillarBase.half, KAABA.rotationY, { tall: true });
  }
  const c = kaabaToWorld(cupboard.x, cupboard.z);
  world.addBox(c.x, c.z, cupboard.width / 2, cupboard.depth / 2, KAABA.rotationY);
  const st = kaabaToWorld(halfW - stair.size / 2, halfD - stair.size / 2);
  world.addBox(st.x, st.z, stair.size / 2, stair.size / 2, KAABA.rotationY, { tall: true });
  return world;
}

function nearBounds(p: Vec2, margin: number): boolean {
  return (
    p.x > WORLD_BOUNDS.minX - margin &&
    p.x < WORLD_BOUNDS.maxX + margin &&
    p.z > WORLD_BOUNDS.minZ - margin &&
    p.z < WORLD_BOUNDS.maxZ + margin
  );
}

/**
 * The Kaaba with the stairs at its door: the stairs' sides run out to their foot, and the stairs
 * are raised to the sill (data/kaaba-stairs.ts). With the door open (`doorway`), the Kaaba's
 * outline (round the marble base) has a corridor as wide as the door cut through the wall and on
 * into the room, raised too; with it shut, the landing ends at the closed door.
 */
function addKaabaWithStairs(world: CollisionWorld, doorway: boolean): void {
  const hw = KAABA_HALF_W + KAABA.base.overhang;
  const hd = KAABA_HALF_D + KAABA.base.overhang;
  const { left, right, foot } = KAABA_STAIRS;
  const end = DOORWAY.groundEnd;
  const notch: [number, number][] = doorway ? [[right, hd], [right, end], [left, end], [left, hd]] : [];
  world.addPolyline(fromKaaba([[-hw, -hd], [hw, -hd], [hw, hd], ...notch, [-hw, hd], [-hw, -hd]]), 0.02, { tall: true });
  for (const x of [left, right]) {
    const [a, b] = fromKaaba([[x, hd], [x, foot]]);
    world.addSegment(a.x, a.z, b.x, b.z, 0.05);
  }
  world.setRaised((x, z) => {
    const p = worldToKaaba(x, z);
    return stairsHeight(p.x, p.z);
  });
}

export interface GroundOptions {
  /** The stairs stand at the Kaaba's door (see data/kaaba-stairs.ts)... */
  kaabaStairs?: boolean;
  /** ...and its door is open, so the visitor can walk through the doorway. */
  kaabaDoorway?: boolean;
  /** The people praying in the courtyard are shown (see data/praying-people.ts). */
  people?: boolean;
}

let people: readonly PrayingPerson[] | null = null;

/** The people praying, laid out once, clear of the mosque's own columns, piers and walls. */
export function prayingPeople(): readonly PrayingPerson[] {
  if (!people) {
    const mosque = buildCollisionWorld();
    people = placePrayingPeople((x, z) => mosque.isFree(x, z, 0.9));
  }
  return people;
}

export function buildCollisionWorld(options: GroundOptions = {}): CollisionWorld {
  const world = new CollisionWorld(WORLD_BOUNDS, 8);

  // The Kaaba, including its marble base. Tall: it hides markers on its far side.
  if (options.kaabaStairs) {
    addKaabaWithStairs(world, options.kaabaDoorway ?? false);
  } else {
    world.addBox(
      0,
      0,
      KAABA_HALF_W + KAABA.base.overhang,
      KAABA_HALF_D + KAABA.base.overhang,
      KAABA.rotationY,
      { tall: true }
    );
  }

  // The people praying: the visitor walks round them (they hide nothing).
  if (options.people) {
    for (const person of prayingPeople()) {
      const { from, to, halfWidth } = footprint(person);
      world.addSegment(from.x, from.z, to.x, to.z, halfWidth);
    }
  }

  // Hijr Ismail's low wall: blocks walking, not sight.
  world.addPolyline(
    hijrCenterline(24).map((p) => kaabaToWorld(p.x, p.z)),
    HIJR.thickness / 2
  );

  const maqam = maqamPosition();
  world.addCircle(maqam.x, maqam.z, MAQAM.base.radius + 0.2);

  for (const pier of porticoPiers()) {
    world.addBox(pier.x, pier.z, pier.halfAlong, pier.halfAcross, pier.angle);
  }
  for (const column of porticoColumns()) world.addCircle(column.x, column.z, 0.4);
  for (const pier of hallFacadePiers()) {
    world.addBox(pier.x, pier.z, pier.halfAlong, Math.max(pier.halfAcross, HALL_FACADE_THICKNESS / 2), pier.angle);
  }

  for (const column of hallColumns()) world.addCircle(column.x, column.z, 0.5);
  // The Mas'a's square piers, and the balustrades between those down the middle.
  const { angle } = masaAxis();
  for (const pier of [...masaColumns(), ...masaPiers()]) world.addBox(pier.x, pier.z, MASA.pier / 2, MASA.pier / 2, angle);
  for (const { a, b } of masaRails()) world.addSegment(a.x, a.z, b.x, b.z, 0.14);

  // Safa and Marwah: the visible rock is fenced off.
  world.addCircle(SAFA_CENTER.x, SAFA_CENTER.z, ROCK_FENCE);
  world.addCircle(MARWAH_CENTER.x, MARWAH_CENTER.z, ROCK_FENCE);

  // Outer walls (tall) with the doorways left clear; the expansions' walls have none.
  for (const wall of exteriorWalls()) {
    world.addSegment(wall.a.x, wall.a.z, wall.b.x, wall.b.z, WALL_THICKNESS / 2, { tall: true });
  }
  const north = [...northBlock().points];
  world.addPolyline([...north, north[0]], WALL_THICKNESS / 2, { tall: true });

  // Gate portals project outwards from the wall; their sides are solid.
  for (const frame of gateFrames()) {
    if (!frame.open || frame.gate.id === null) continue;
    const { center, outward, tangent, gate } = frame;
    for (const sign of [-1, 1]) {
      const sideX = center.x + tangent.x * sign * (gate.width / 2 + 1.5);
      const sideZ = center.z + tangent.z * sign * (gate.width / 2 + 1.5);
      world.addSegment(sideX, sideZ, sideX + outward.x * PORTAL_DEPTH, sideZ + outward.z * PORTAL_DEPTH, 1.5);
    }
    // The slim columns between a great gate's arches: a pair of them, one behind the other.
    for (const u of portalOf(frame).columns) {
      const x = center.x + tangent.x * u;
      const z = center.z + tangent.z * u;
      world.addSegment(x, z, x + outward.x * PORTAL_DEPTH, z + outward.z * PORTAL_DEPTH, 0.45);
    }
  }

  // The rows of Zamzam coolers.
  for (const r of COOLER_ROWS) world.addBox(r.x, r.z, (r.count * COOLER_GAP) / 2, 0.34, r.rotationY);

  // The shelves of copies of the Quran against the columns.
  for (const s of shelves()) world.addBox(s.x, s.z, SHELF.halfWidth, SHELF.halfDepth, s.rotationY);

  for (const m of minarets()) world.addCircle(m.x, m.z, MINARET_BASE_HALF * 1.2 * (m.height / 104));

  // The buildings around the plazas (those standing on the ground).
  for (const landmark of LANDMARKS) {
    if (landmark.y0 > 2) continue;
    const outline = pairs(landmark.outline);
    if (!outline.some((p) => nearBounds(p, 20))) continue;
    world.addPolyline([...outline, outline[0]], 0.4, { tall: landmark.y1 > 6 });
  }

  // The edge of the walkable world, where the city begins.
  const { minX, maxX, minZ, maxZ } = WORLD_BOUNDS;
  world.addPolyline(
    [
      { x: minX, z: minZ },
      { x: maxX, z: minZ },
      { x: maxX, z: maxZ },
      { x: minX, z: maxZ },
      { x: minX, z: minZ },
    ],
    0.5
  );

  return world;
}
