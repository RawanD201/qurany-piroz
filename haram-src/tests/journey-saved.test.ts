import { describe, expect, it } from 'vitest';
import { JOURNEY } from '../src/data/journey';
import { getSource } from '../src/data/sources';
import { CIRCUITS, LAPS } from '../src/journey/progress';
import { sanitizeProgress } from '../src/journey/saved';

const good = { task: 'laps', who: 'woman', miqat: 'yalamlam', circuits: 7, laps: 3, seconds: 900, metres: 1500 };

describe('the saved journey', () => {
  it('goes on from where the pilgrim stopped', () => {
    expect(sanitizeProgress(good)).toEqual(good);
  });

  it('has nothing to go on from at the first task or after the last', () => {
    expect(sanitizeProgress({ ...good, task: JOURNEY[0].id })).toBeNull();
    expect(sanitizeProgress({ ...good, task: 'done' })).toBeNull();
  });

  it('refuses what it does not know', () => {
    for (const raw of [null, 'nonsense', {}, { ...good, task: 'fly' }, { ...good, miqat: 'moon' }, { ...good, who: 'cat' }]) {
      expect(sanitizeProgress(raw)).toBeNull();
    }
  });

  it('keeps the counts within an Umrah', () => {
    const p = sanitizeProgress({ ...good, circuits: 99, laps: -4, seconds: Number.NaN, metres: 'far' });
    expect(p).toMatchObject({ circuits: CIRCUITS, laps: 0, seconds: 0, metres: 0 });
    expect(sanitizeProgress({ ...good, laps: 2.7 })?.laps).toBe(2);
    expect(sanitizeProgress({ ...good, laps: 99 })?.laps).toBe(LAPS);
  });
});

describe('the names of the sources', () => {
  it('names a hadith by its collection and number', () => {
    expect(getSource('bukhari-1612').label).toBe('Sahih al-Bukhari 1612');
    expect(getSource('abudawud-1892').label).toBe('Sunan Abi Dawud 1892');
    expect(getSource('tirmidhi-869').label).toBe('Jami’ at-Tirmidhi 869');
    expect(getSource('muslim-1218').label).toBe('Sahih Muslim 1218');
  });
});
