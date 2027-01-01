/** Where the visitor was last: only a record one can really be set down by counts. */
import { describe, expect, it } from 'vitest';
import { readVisit, type Visit } from '../src/core/visit';

const good: Visit = { way: 'walk', x: 24, y: 1.7, z: 31, yaw: 0.6, pitch: 0.06, clock: 'now', hour: 12.5 };
const read = (change: Record<string, unknown>): Visit | null => readVisit(JSON.stringify({ ...good, ...change }));

describe('the saved place', () => {
  it('is read as it was written', () => {
    expect(readVisit(JSON.stringify(good))).toEqual(good);
    expect(read({ way: 'fly', y: 300, clock: 'hour', hour: 23.98 })).toEqual({ ...good, way: 'fly', y: 300, clock: 'hour', hour: 23.98 });
  });
  it('counts as none when it is missing or damaged', () => {
    for (const raw of [null, '', 'null', '1', '"x"', '[]', '{}', '{"way":"walk"', '<html>', '{"__proto__":{"way":"walk"}}']) expect(readVisit(raw), String(raw)).toBeNull();
    for (const key of Object.keys(good)) for (const v of [undefined, null, 'x', {}, [1], true, 1e99, -1e99]) expect(read({ [key]: v }), `${key} ${String(v)}`).toBeNull();
  });
  it('is never outside the land one may go to', () => {
    expect(read({ x: 5000 })).toBeNull();
    expect(read({ way: 'fly', x: 2000 })).not.toBeNull();
    expect(read({ way: 'fly', x: 9000 })).toBeNull();
    expect(read({ way: 'fly', y: 4000 })).toBeNull();
  });
  it('takes nothing else over', () => {
    expect(read({ admin: true, toString: 'x' })).toEqual(good);
  });
});
