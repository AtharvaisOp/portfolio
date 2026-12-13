import { describe, expect, it } from 'vitest';
import { containRect, hexToRgb } from './veil';

describe('veil', () => {
  it('parses CSS hex colours, including short and padded forms', () => {
    expect(hexToRgb('#C6F432')).toEqual([198 / 255, 244 / 255, 50 / 255]);
    expect(hexToRgb(' #fff')).toEqual([1, 1, 1]);
    expect(hexToRgb('nope')).toEqual([0, 0, 0]);
  });

  it('fits the image inside the box, centred, keeping its aspect', () => {
    expect(containRect(200, 100, 100, 100)).toEqual([50, 0, 100, 100]); // wide box: side bars
    expect(containRect(100, 200, 200, 100)).toEqual([0, 75, 100, 50]); // tall box: top/bottom bars
    expect(containRect(300, 150, 600, 300)).toEqual([0, 0, 300, 150]); // same aspect: fills
  });
});
