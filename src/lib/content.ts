// Pure helpers. Every list on the site goes through visible() so drafts never ship (CONTENT_SCHEMA §5).
type Status = 'draft' | 'published' | 'archived';
type Item = { data: { status: Status; order?: number; featured?: boolean; start?: string; end?: string } };

export const isProd = import.meta.env.PROD;

export const visible = <T extends Item>(items: T[], { archived = false, prod = isProd } = {}) =>
  items.filter((i) => i.data.status === 'published' || (archived && i.data.status === 'archived') || (!prod && i.data.status === 'draft'));

export const byOrder = <T extends { data: { order?: number } }>(a: T, b: T) => (a.data.order ?? 999) - (b.data.order ?? 999);

// Current roles (no end) first, then newest start.
export const byRecency = <T extends { data: { start?: string; end?: string } }>(a: T, b: T) =>
  Number(!!a.data.end) - Number(!!b.data.end) || (b.data.start ?? '').localeCompare(a.data.start ?? '');

export const featured = <T extends Item>(items: T[], max = 3) => items.filter((i) => i.data.featured).sort(byOrder).slice(0, max);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtMonth = (ym?: string) => {
  if (!ym) return 'present';
  const [y, m] = ym.split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
};
export const fmtRange = (start?: string, end?: string) => (start ? `${fmtMonth(start)} – ${fmtMonth(end)}` : fmtMonth(end));
