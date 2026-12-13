import { describe, expect, it } from 'vitest';
import { wheelPx } from './glide';
describe('wheelPx', () => {
  it('converts lines and pages to pixels', () => {
    expect(wheelPx(100, 0, 900)).toBe(100);
    expect(wheelPx(3, 1, 900)).toBe(120);
    expect(wheelPx(-1, 2, 900)).toBe(-900);
  });
});
