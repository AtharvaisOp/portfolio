import { describe, expect, it } from 'vitest';
import { rideOffset, shouldHide } from './bar';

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

describe('header near the top', () => {
  it('scrolls away with the page until it is out of view', () => {
    expect(rideOffset(0, 80)).toBe(0);
    expect(rideOffset(30, 80)).toBe(30);
    expect(rideOffset(500, 80)).toBe(80);
    expect(rideOffset(-20, 80)).toBe(0); // iOS bounce above the top
  });
});
