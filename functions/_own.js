// Recognises the owner's own visits so they are never counted in the admin stats.
// Every time the admin page is opened (signed in), this connection + phone/computer model is remembered for 30 days.
// Any browser on it, including private windows and the Instagram / Facebook apps, then gets the rd_owner cookie,
// which /count.js turns into the "do not count" mark. Only a scrambled code is stored, not the IP address.
export const OWN_COOKIE = 'rd_owner=1; Path=/; Max-Age=34560000; Secure; SameSite=Lax';

async function ownKey(request) {
  let ip = request.headers.get('cf-connecting-ip') || '';
  if (!ip) return null;
  if (ip.includes(':')) ip = ip.split(':').slice(0, 4).join(':');          // IPv6 changes often inside the same home network
  const model = ((request.headers.get('user-agent') || '').match(/\(([^)]*)\)/) || [])[1] || '';
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + '|' + model)));
  return 'own:' + [...h.slice(0, 12)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export async function rememberOwner(request, env) {
  const k = env.STATS && await ownKey(request);
  if (k) await env.STATS.put(k, '1', { expirationTtl: 30 * 86400 });
}
export async function needsOwnCookie(request, env) {
  if (!env.STATS || /(^|;\s*)rd_owner=1/.test(request.headers.get('cookie') || '')) return false;
  const k = await ownKey(request);
  return !!k && (await env.STATS.get(k)) === '1';
}
