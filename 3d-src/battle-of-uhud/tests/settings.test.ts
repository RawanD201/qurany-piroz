import { describe, expect, it } from 'vitest';
import { defaultSettings, sanitizeSettings } from '../src/app/settings';

describe('settings', () => {
  it('falls back to defaults for invalid input', () => {
    expect(sanitizeSettings(null)).toEqual(defaultSettings());
    expect(sanitizeSettings('nonsense')).toEqual(defaultSettings());
  });

  it('clamps numbers and rejects wrong types', () => {
    const s = sanitizeSettings({ masterVolume: 9, resolutionScale: 0.1, quality: 'ultra', muted: 'yes', language: '<script>', showSymbolicLight: 'no' });
    expect(s.masterVolume).toBe(1);
    expect(s.resolutionScale).toBe(0.5);
    expect(s.quality).toBe('auto');
    expect(s.muted).toBe(false);
    expect(s.language).toBe('en');
    expect(s.showSymbolicLight).toBe(true);
  });

  it('the symbolic light is shown by default and can be hidden', () => {
    expect(defaultSettings().showSymbolicLight).toBe(true);
    expect(sanitizeSettings({ showSymbolicLight: false }).showSymbolicLight).toBe(false);
  });
});
