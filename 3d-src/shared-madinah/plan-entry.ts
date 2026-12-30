/** Run by share.mjs: prints the plan of "Madinah (Yathrib)" after the Hijrah as plain numbers. */
import { setEra } from '@/core/era';
import { oasis } from '@/world/map/plan';

setEra('after');
const p = oasis();
const r = (v: number, k = 10): number => Math.round(v * k) / k;
const quarters = [...new Set([...p.buildings, ...p.ruins].map((b) => b.quarter ?? ''))].filter(Boolean);
const house = (b: (typeof p.buildings)[number]): Array<number | string> => [r(b.x), r(b.z), r(b.w), r(b.d), r(b.rot, 100), r(Math.max(...b.rooms.map((q) => q.h))), b.kind === 'compound' ? 1 : 0, quarters.indexOf(b.quarter ?? ''), b.doorSide];
const towerOf = new Map([...p.towers].flatMap(([id, list]) => list.map((b) => [b, id] as const)));
process.stdout.write(
  JSON.stringify({
    quarters,
    houses: p.buildings.filter((b) => b.kind !== 'tower').map(house),
    ruins: p.ruins.map(house),
    towers: p.buildings.filter((b) => b.kind === 'tower').map((b) => [r(b.x), r(b.z), r(b.w), r(b.d), r(b.rot, 100), r(b.rooms[0].h), towerOf.get(b) ?? '', b.doorSide]),
    gardens: p.gardens.map((g) => [r(g.x), r(g.z), r(g.w), r(g.d), r(g.yaw, 100), g.gate]),
    fields: p.fields.map((f) => [r(f.x), r(f.z), r(f.w), r(f.d), r(f.yaw, 100)]),
    ways: p.lanes.map((l) => [l.half, l.road ? 1 : 0, ...l.line.filter((_, i) => i % 2 === 0 || i === l.line.length - 1).flatMap(([x, z]) => [Math.round(x), Math.round(z)])]),
  }),
);
