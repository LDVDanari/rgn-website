export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'item';
}

export function siteUrl(path = '') {
  const base = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  return `${base}${path}`;
}

export function excerpt(markdown: string, len = 180) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > len ? `${text.slice(0, len).trimEnd()}…` : text;
}

/** Turn a datetime-local value + the browser's timezone offset into a real UTC Date. */
export function parseLocalDateTime(value: string, tzOffsetMinutes: number) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  return new Date(Date.UTC(y, mo - 1, d, h, mi) + tzOffsetMinutes * 60_000);
}

export const eventTypeLabel: Record<string, string> = {
  OPERATION: 'Operation',
  EVENT: 'Event',
  TRAINING: 'Training',
  MEETING: 'Meeting',
};
