import { describe, expect, it } from 'vitest';
import { shouldHide } from './bar';

describe('sticky bar', () => {
  it('hides only when scrolling down past the bar', () => {
    expect(shouldHide(400, 300, 80, false)).toBe(true);
    expect(shouldHide(60, 10, 80, false)).toBe(false); // still at the top
    expect(shouldHide(300, 400, 80, false)).toBe(false); // scrolling up
  });
  it('never hides while it holds keyboard focus', () => {
    expect(shouldHide(400, 300, 80, true)).toBe(false);
  });
});
