import { notFound } from 'next/navigation';
import { modules, nav, type ModuleKey } from '@/config/site';

export function isEnabled(key: ModuleKey) {
  return modules[key] === true;
}

/** Call at the top of a page/route: 404s if the module is switched off. */
export function requireModule(key: ModuleKey) {
  if (!isEnabled(key)) notFound();
}

export function enabledNav() {
  return nav.filter((n) => isEnabled(n.module));
}
