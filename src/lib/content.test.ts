import { describe, expect, it } from 'vitest';
import { byRecency, featured, fmtRange, visible } from './content';

const item = (status: string, extra: Record<string, unknown> = {}): any => ({ data: { status, ...extra } });

describe('content helpers', () => {
  it('drops drafts in production and archived unless asked', () => {
    const list = [item('draft'), item('published'), item('archived')];
    expect(visible(list, { prod: true })).toHaveLength(1);
    expect(visible(list, { prod: true, archived: true })).toHaveLength(2);
    expect(visible(list, { prod: false })).toHaveLength(2);
  });
  it('caps featured at 3, in order', () => {
    const list = [4, 2, 1, 3].map((order) => item('published', { featured: true, order }));
    expect(featured(list).map((i) => i.data.order)).toEqual([1, 2, 3]);
  });
  it('puts current roles first', () => {
    const list = [item('published', { start: '2025-02', end: '2025-06' }), item('published', { start: '2024-01' })];
    expect(list.sort(byRecency)[0].data.start).toBe('2024-01');
  });
  it('formats ranges', () => {
    expect(fmtRange('2026-10')).toBe('Oct 2026 – present');
    expect(fmtRange(undefined, '2025')).toBe('2025');
  });
});
