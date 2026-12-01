'use client';
import { useEffect, useState } from 'react';

type Style = 'full' | 'date' | 'short' | 'relative' | 'weekday' | 'time';

function fmt(d: Date, style: Style) {
  if (style === 'relative') {
    const diff = d.getTime() - Date.now();
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
    const mins = Math.round(diff / 60000);
    if (Math.abs(mins) < 60) return rtf.format(mins, 'minute');
    const hrs = Math.round(mins / 60);
    if (Math.abs(hrs) < 24) return rtf.format(hrs, 'hour');
    return rtf.format(Math.round(hrs / 24), 'day');
  }
  if (style === 'weekday') return d.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  if (style === 'time') return d.toLocaleString(undefined, { hour: 'numeric', minute: '2-digit' });
  const opts: Intl.DateTimeFormatOptions =
    style === 'date'
      ? { dateStyle: 'medium' }
      : style === 'short'
        ? { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
        : { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' };
  return d.toLocaleString(undefined, opts);
}

/** Renders a time in the viewer's own timezone. */
export default function LocalTime({ iso, style = 'full' }: { iso: string; style?: Style }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => setText(fmt(new Date(iso), style)), [iso, style]);
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text ?? new Date(iso).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'}
    </time>
  );
}
