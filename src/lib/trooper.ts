// Stable, fun identifiers for Trooper ID cards, derived from the SteamID.
import type { Role } from '@prisma/client';

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** e.g. "CT-4471". Same SteamID always gets the same number. */
export function ctNumber(steamId: string) {
  return `CT-${String(hash(steamId) % 9000 + 1000)}`;
}

export const clearance: Record<Role, { level: string; label: string }> = {
  USER: { level: 'C-1', label: 'Trooper' },
  STAFF: { level: 'C-3', label: 'Staff' },
  ADMIN: { level: 'C-5', label: 'Command' },
};

/** Bars for the card's barcode, as widths 1–3. */
export function barcode(steamId: string, n = 42) {
  let h = hash(steamId + 'bars');
  return Array.from({ length: n }, () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    return (h % 3) + 1;
  });
}
