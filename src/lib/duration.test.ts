import { describe, expect, it } from 'vitest';
import { fmtDuration } from './content';

describe('fmtDuration', () => {
  it('counts both ends of a range', () => expect(fmtDuration('2026-10', '2026-12')).toBe('3 mo'));
  it('counts an open role up to now', () => expect(fmtDuration('2025-02', undefined, new Date(2026, 11, 14))).toBe('1 yr 11 mo'));
  it('drops zero months', () => expect(fmtDuration('2025-01', '2025-12')).toBe('1 yr'));
  it('never shows less than a month', () => expect(fmtDuration('2026-12', '2026-11')).toBe('1 mo'));
});
