import { describe, expect, it } from 'vitest';
import { defaultSettings, sanitizeSettings } from '../src/app/settings';

describe('settings', () => {
  it('falls back to defaults for invalid input', () => {
    expect(sanitizeSettings(null)).toEqual(defaultSettings());
    expect(sanitizeSettings('nonsense')).toEqual(defaultSettings());
  });

  it('clamps numbers and rejects wrong types', () => {
    const s = sanitizeSettings({ masterVolume: 9, resolutionScale: 0.1, quality: 'ultra', muted: 'yes', batterySaver: 1, language: '<script>' });
    expect(s.masterVolume).toBe(1);
    expect(s.resolutionScale).toBe(0.5);
    expect(s.quality).toBe('auto');
    expect(s.muted).toBe(false);
    expect(s.batterySaver).toBe(false);
    expect(s.language).toBe('en');
  });

  it('starts quietly: sound is never loud by default', () => {
    const d = defaultSettings();
    expect(d.masterVolume).toBeLessThanOrEqual(0.7);
    expect(d.ambienceVolume).toBeLessThanOrEqual(0.5);
  });
});
