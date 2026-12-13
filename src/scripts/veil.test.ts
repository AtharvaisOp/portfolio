import { describe, expect, it } from 'vitest';
import { diffuse, hexToRgb } from './veil';

describe('veil', () => {
  it('parses CSS hex colours, including short and padded forms', () => {
    expect(hexToRgb('#C6F432')).toEqual([198 / 255, 244 / 255, 50 / 255]);
    expect(hexToRgb(' #fff')).toEqual([1, 1, 1]);
    expect(hexToRgb('nope')).toEqual([0, 0, 0]);
  });

  it('dithers mid-grey to about half the dots on, 1-bit, keeping alpha', () => {
    const n = 32 * 32, px = new Uint8ClampedArray(n * 4);
    for (let i = 0; i < n; i++) px.set([128, 128, 128, i % 2 ? 255 : 0], i * 4);
    const out = diffuse(px, 32, 32, (v) => v);
    let on = 0;
    for (let i = 0; i < n; i++) {
      expect([0, 255]).toContain(out[i * 4]);
      expect(out[i * 4 + 3]).toBe(px[i * 4 + 3]);
      on += out[i * 4] ? 1 : 0;
    }
    expect(on / n).toBeGreaterThan(0.45);
    expect(on / n).toBeLessThan(0.55);
  });
});
