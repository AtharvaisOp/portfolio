import { describe, expect, it } from 'vitest';
import { pick } from './glitch';
describe('pick', () => {
  it('stays inside the string at both ends of the range', () => {
    expect(pick('AB', 0)).toBe('A');
    expect(pick('AB', 0.9999)).toBe('B');
    expect(pick('AB', 1)).toBe('B');
  });
});
