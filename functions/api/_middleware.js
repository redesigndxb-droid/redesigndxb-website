// Runs before every /api/ address: blocks requests sent from other websites, oversized uploads and rapid-fire bots.
const MAX_BYTES = 4e6;       // the largest real request is two room photos of up to 1.5 MB each
const PER_MINUTE = 120;      // per internet connection; high enough for a whole office on one Wi-Fi
const seen = new Map();      // short-term memory only, separate on each Cloudflare server: slows floods, not an exact limit

const no = (status, message) => new Response(JSON.stringify({ ok: false, error: 'blocked', message }), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hostOf = u => { try { return new URL(u).host; } catch (e) { return ''; } };

export async function onRequest({ request, next }) {
  if (request.method === 'GET' || request.method === 'HEAD') return next();
  // browsers say which site a request comes from; some in-app browsers only send the referrer
  const o = request.headers.get('origin'), from = o && o !== 'null' ? o : request.headers.get('referer');
  if (hostOf(from) !== new URL(request.url).host) return no(403, 'This request was not sent from our website.');
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return no(413, 'That file is too large.');

  const ip = request.headers.get('cf-connecting-ip') || 'x', minute = Math.floor(Date.now() / 6e4);
  if (seen.size > 5000) seen.clear();
  const s = seen.get(ip), n = s && s.minute === minute ? s.n + 1 : 1;
  seen.set(ip, { minute, n });
  if (n > PER_MINUTE) return no(429, 'Too many requests. Please try again in a minute.');
  return next();
}
