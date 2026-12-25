// Stores one visit summary for the admin "How visitors spend their time" section.
// Called by /engage.js (navigator.sendBeacon) a few times per visit; each call replaces the visit's summary.
// Stored in the STATS KV namespace as key es:<Dubai date>:<visit id>, with the summary in the key's metadata
// (so the admin page can read thousands of visits with a few list calls). Kept 400 days.
import { isAutomated } from '../_auto.js';
const clamp = (n, lo, hi) => Math.min(Math.max(Math.floor(Number(n) || 0), lo), hi);

// Opening /api/engage shows whether this browser would be counted (for testing).
export function onRequestGet({ request }) {
  return new Response(JSON.stringify({ counted: !isAutomated(request) }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

export async function onRequestPost({ request, env }) {
  const done = new Response(null, { status: 204 });
  if (!env.STATS) return done;
  const ua = request.headers.get('user-agent') || '';
  if (isAutomated(request)) return done;
  let b;
  try {
    const txt = await request.text();
    if (txt.length > 5000) return done;
    b = JSON.parse(txt);
  } catch (e) { return done; }
  if (!b || !/^[a-z0-9]{8,24}$/.test(b.id || '') || !/^\d{4}-\d{2}-\d{2}$/.test(b.d || '')) return done;
  const dayMs = Date.parse(b.d + 'T00:00:00+04:00');
  if (!(Math.abs(Date.now() - dayMs) < 3 * 864e5)) return done;

  const p = (Array.isArray(b.p) ? b.p : []).slice(0, 15)
    .filter(x => Array.isArray(x) && typeof x[0] === 'string' && /^\/[\w\-\/.]{0,50}$/.test(x[0]))
    .map(x => [x[0], clamp(x[1], 0, 14400)]);
  const g = (Array.isArray(b.g) ? b.g : []).filter(x => typeof x === 'string' && /^[\w-]{1,30}$/.test(x)).slice(0, 40);
  const meta = {
    st: clamp(b.st, dayMs / 1000 - 3600, Date.now() / 1000 + 60),
    t: clamp(b.t, 0, 14400),
    n: clamp(b.n, 1, 500),
    s: String(b.s || 'Direct').replace(/[^\w .-]/g, '').slice(0, 30) || 'Direct',
    r: b.r ? 1 : 0,
    d: /iPad|Tablet|PlayBook|Silk/i.test(ua) ? 't' : /Mobi|Android|iPhone|iPod/i.test(ua) ? 'm' : 'd',
    c: (request.cf && request.cf.country) || '',
    o: clamp(b.o, 0, 500),
    j: b.j ? 1 : 0,
    p, g
  };
  // KV metadata must stay under 1024 bytes
  while (JSON.stringify(meta).length > 1000 && (meta.g.length || meta.p.length > 1)) {
    if (meta.g.length > 10) meta.g.pop(); else if (meta.p.length > 1) meta.p.pop(); else meta.g.pop();
  }
  await env.STATS.put('es:' + b.d + ':' + b.id, '', { metadata: meta, expirationTtl: 60 * 60 * 24 * 400 });
  return done;
}
