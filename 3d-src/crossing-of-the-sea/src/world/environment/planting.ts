/** Where plants and boulders stand. Deterministic; ARTISTIC. */
import { createRng } from '../../core/noise';
import { worldNoise } from '../../core/simplex';
import type { Plant, PlantKind } from '../../plants/Flora';
import { AVENUE_HALF, AXIS_X, GARDEN, POOL, PRECINCT, cityHouses, inCity } from '../city/plan';
import {
  CAMP_PATH,
  CAMP_RADIUS,
  FAR_PATH,
  LOCATIONS,
  PASSAGE_HALF_WIDTH,
  PASSAGE_LENGTH,
  RIVER_HALF_WIDTH,
  RIVER_Y,
  campTentLayout,
  corridorCenterX,
  distanceToPolyline,
  isSeaArea,
  riverZ,
  terrainNormal,
  toZ,
} from '../layout';

type Ground = (x: number, z: number) => number;

/** `k`: how much of it there is at this quality (0..1). */
export function planting(k: number, ground: Ground, growth: Ground): Record<PlantKind, Plant[]> {
  const rng = createRng(4242);
  const out: Record<PlantKind, Plant[]> = { palm: [], tree: [], shrub: [], tuft: [], reed: [], rock: [] };
  const put = (kind: PlantKind, x: number, z: number, scale: number): void => void out[kind].push({ x, z, scale, rot: rng() * Math.PI * 2 });
  const tents = campTentLayout();
  const clear = (x: number, z: number, path: number, camp: number): boolean =>
    distanceToPolyline(x, z, CAMP_PATH) > path && distanceToPolyline(x, z, FAR_PATH) > path && (camp <= 0 || Math.hypot(x - LOCATIONS.camp.x, z - LOCATIONS.camp.z) > camp) && !tents.some((t) => Math.hypot(t.x - x, t.z - z) < t.radius + 1.2);

  // Desert and shores: boulders, stones, dry bushes and tufts.
  const wanted = { rock: 620 * k, shrub: 430 * k, tuft: 950 * k };
  for (let tries = 0; tries < 9000 && (out.rock.length < wanted.rock || out.shrub.length < wanted.shrub || out.tuft.length < wanted.tuft); tries++) {
    const wide = rng() < 0.3;
    const x = (rng() - 0.5) * (wide ? 2400 : 760);
    const north = rng() < 0.45;
    const z = north ? toZ(PASSAGE_LENGTH + 10 + rng() * (wide ? 760 : 420)) : 10 + rng() * (wide ? 1050 : 520);
    if (isSeaArea(x, z)) continue;
    const h = ground(x, z);
    if (h < 1.5) continue;
    const thicket = worldNoise.noise(x * 0.013, z * 0.013);
    const pick = rng();
    if (pick < 0.32 && out.rock.length < wanted.rock) {
      if (!clear(x, z, 6, CAMP_RADIUS)) continue;
      const steep = 1 - terrainNormal(x, z).y;
      put('rock', x, z, rng() < 0.1 + steep * 1.6 ? 1 + rng() * 2.2 : 0.18 + rng() * rng() * 0.8);
    } else if (pick < 0.55 && h < 45 && thicket > -0.1 && out.shrub.length < wanted.shrub) {
      if (clear(x, z, 5, CAMP_RADIUS * 0.8)) put('shrub', x, z, 0.55 + rng() * 0.8);
    } else if (h < 50 && thicket > 0 && out.tuft.length < wanted.tuft) {
      if (clear(x, z, 3.5, CAMP_RADIUS * 0.55)) put('tuft', x, z, 0.7 + rng() * 0.8);
    }
  }
  // Stones along the edges of the opened passage.
  for (let i = 0; i < 260 * k; i++) {
    const s = 30 + rng() * (PASSAGE_LENGTH - 60);
    const side = rng() < 0.5 ? -1 : 1;
    put('rock', corridorCenterX(s) + side * (PASSAGE_HALF_WIDTH - 5 + rng() * 8), toZ(s), 0.16 + rng() * rng() * 0.7);
  }

  // Palms by the camp and the far shore, acacias beyond it.
  for (const [cx, cz, n] of [[-165, 335, 9], [25, 355, 7], [-150, 215, 6], [-10, 430, 6], [90, toZ(PASSAGE_LENGTH + 230), 7]]) {
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2;
      const r = 4 + rng() * 22;
      const [x, z] = [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
      if (clear(x, z, 4, 0)) put('palm', x, z, 0.8 + rng() * 0.45);
    }
  }
  for (let i = 0; i < 400 && out.tree.length < 40; i++) {
    const x = (rng() - 0.5) * 900;
    const z = toZ(PASSAGE_LENGTH + 60 + rng() * 520);
    const h = ground(x, z);
    if (!isSeaArea(x, z) && h > 2 && h < 34 && clear(x, z, 8, 0)) put('tree', x, z, 0.5 + rng() * 0.35);
  }

  // The banks of the river: palm groves, trees among the fields, reeds in the shallows.
  for (const bank of [-1, 1]) {
    for (let x = -1740; x < -60; x += 5 + rng() * 9) {
      const grove = worldNoise.noise(x * 0.009, bank * 7);
      const off = RIVER_HALF_WIDTH + 13 + rng() * rng() * 75;
      const z = riverZ(x) + bank * off;
      if (rng() > 0.62 + grove * 0.6 || inCity(x, z, 4)) continue;
      put('palm', x, z, 0.85 + rng() * 0.55);
      if (grove > 0.2) put('palm', x + 3 + rng() * 5, z + (rng() - 0.5) * 9, 0.6 + rng() * 0.5);
    }
    const step = 1.1 / Math.max(0.35, k);
    for (let x = -1750; x < -50; x += step * (0.6 + rng() * 0.8)) {
      if (worldNoise.noise(x * 0.021, bank * 3 + 0.5) < -0.12) continue;
      // Down the bank until the water is reached.
      const d = RIVER_HALF_WIDTH - 9 + rng() * 14;
      const z = riverZ(x) + bank * d;
      const h = ground(x, z);
      if (h > RIVER_Y - 0.75 && h < RIVER_Y + 0.5 && !inCity(x, z, 2)) put('reed', x, z, 0.8 + rng() * 0.6);
    }
  }
  for (let i = 0; i < 900 * k; i++) {
    const x = -1750 + rng() * 1700;
    const z = riverZ(x) + (rng() < 0.6 ? -1 : 1) * (RIVER_HALF_WIDTH + 20 + rng() * 430);
    if (inCity(x, z, 5) || growth(x, z) < 0.3) continue;
    const roll = rng();
    if (roll < 0.13) put('tree', x, z, 0.75 + rng() * 0.5);
    else if (roll < 0.2) put('palm', x, z, 0.8 + rng() * 0.5);
    else if (roll < 0.55) put('shrub', x, z, 0.7 + rng() * 0.8);
    else put('tuft', x, z, 0.9 + rng());
  }

  // The avenue, the palace garden and the yards of the city.
  for (let z = PRECINCT.z1 + 17; z < 2882; z += 7.4) for (const s of [-1, 1]) put('palm', AXIS_X + s * (AVENUE_HALF + 1.6), z, 0.92 + rng() * 0.12);
  for (let z = POOL.z0 - 26; z < POOL.z1 + 34; z += 6.2) {
    for (const x of [GARDEN.x0 + 1.5, GARDEN.x1 - 1.5]) {
      if (z < GARDEN.z0 || z > GARDEN.z1 - 3) continue;
      put(rng() < 0.6 ? 'palm' : 'tree', x + (rng() - 0.5), z, 0.62 + rng() * 0.25);
      put('shrub', x + (rng() - 0.5) * 3, z + 3, 0.8 + rng() * 0.4);
    }
  }
  for (const y of cityHouses(ground).yards) if (rng() < 0.75) put(rng() < 0.7 ? 'palm' : 'tree', y.x, y.z, 0.6 + rng() * 0.45);
  return out;
}
