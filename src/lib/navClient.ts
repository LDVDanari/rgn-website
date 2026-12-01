// Client-safe copy of the enabled nav (site config is plain data).
import { modules, nav } from '@/config/site';

export function enabledNavClient() {
  return [{ module: 'announcements' as const, label: 'Home', href: '/' }, ...nav].filter((n, i) => i === 0 || modules[n.module]);
}
