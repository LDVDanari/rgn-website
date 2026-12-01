// Steam OpenID 2.0 sign-in. No password ever touches our server.
import { siteUrl } from './utils';

const STEAM_OPENID = 'https://steamcommunity.com/openid/login';

export function steamLoginUrl() {
  const params = new URLSearchParams({
    'openid.ns': 'http://specs.openid.net/auth/2.0',
    'openid.mode': 'checkid_setup',
    'openid.return_to': siteUrl('/api/auth/steam/callback'),
    'openid.realm': siteUrl(),
    'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
    'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
  });
  return `${STEAM_OPENID}?${params}`;
}

/** Verifies the callback with Steam and returns the SteamID64, or null. */
export async function verifySteamCallback(search: URLSearchParams): Promise<string | null> {
  if (search.get('openid.mode') !== 'id_res') return null;

  const returnTo = search.get('openid.return_to') || '';
  if (!returnTo.startsWith(siteUrl('/api/auth/steam/callback'))) return null;

  const claimed = search.get('openid.claimed_id') || '';
  const match = /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/.exec(claimed);
  if (!match) return null;

  const body = new URLSearchParams(search);
  body.set('openid.mode', 'check_authentication');

  const res = await fetch(STEAM_OPENID, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  });
  const text = await res.text();
  return /is_valid\s*:\s*true/i.test(text) ? match[1] : null;
}

export async function fetchSteamProfile(steamId: string) {
  const key = process.env.STEAM_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(
      `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${key}&steamids=${steamId}`,
      { cache: 'no-store' },
    );
    const data = await res.json();
    const p = data?.response?.players?.[0];
    if (!p) return null;
    return { name: String(p.personaname).slice(0, 64), avatar: p.avatarfull as string };
  } catch {
    return null;
  }
}
