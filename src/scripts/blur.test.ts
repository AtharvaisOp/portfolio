import { describe, expect, it } from 'vitest';
import { words } from './blur';
describe('words', () => {
  it('splits on any whitespace and drops empties', () => {
    expect(words('  Applied   cryptography\nin a system ')).toEqual(['Applied', 'cryptography', 'in', 'a', 'system']);
    expect(words('')).toEqual([]);
  });
});
