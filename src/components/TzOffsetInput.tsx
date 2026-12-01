'use client';
import { useEffect, useState } from 'react';

/** Hidden field carrying the browser's timezone offset, so the server
 *  can turn a datetime-local value into the right UTC moment. */
export default function TzOffsetInput() {
  const [offset, setOffset] = useState('0');
  useEffect(() => setOffset(String(new Date().getTimezoneOffset())), []);
  return <input type="hidden" name="tzOffset" value={offset} />;
}
