// "How visitors spend their time" for the private admin page (redesigndxb.com/admin).
// Reads the visit summaries saved by /api/engage (STATS KV, keys es:<Dubai date>:<visit id>).
// Protected twice: Cloudflare Access in front, and a check of the Access login token here.

const TEAM = 'https://holy-king-3ae1.cloudflareaccess.com';
const AUD = '8d8a754cca7e8cad972f31e3048565ffb8c4a39c268c18c0555553b9e10f108d';
const OWNER = 'redesigndxb@gmail.com';

const json = (d, s = 200) => new Response(JSON.stringify(d), {
  status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});

const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));

async function verify(token) {
  if (!token) return null;
  const [h, p, sig] = token.split('.');
  if (!sig) return null;
  const head = JSON.parse(new TextDecoder().decode(b64u(h)));
  const body = JSON.parse(new TextDecoder().decode(b64u(p)));
  const { keys } = await (await fetch(TEAM + '/cdn-cgi/access/certs', { cf: { cacheTtl: 3600 } })).json();
  const jwk = keys.find(k => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(sig), new TextEncoder().encode(h + '.' + p));
  const aud = Array.isArray(body.aud) ? body.aud : [body.aud];
  if (!ok || !aud.includes(AUD) || body.exp * 1000 < Date.now()) return null;
  if ((body.email || '').toLowerCase() !== OWNER) return null;
  return body;
}

export async function onRequestGet({ request, env }) {
  const cookie = request.headers.get('cookie') || '';
  const tok = request.headers.get('cf-access-jwt-assertion') || (cookie.match(/CF_Authorization=([^;]+)/) || [])[1];
  let user;
  try { user = await verify(tok); } catch (e) { user = null; }
  if (!user) return json({ error: 'Not signed in' }, 401);
  if (!env.STATS) return json({ error: 'setup', message: 'Visitor storage (STATS) is not connected.' }, 503);

  // same date ranges as /admin/api/stats
  const qs = new URL(request.url).searchParams;
  const half = ['am', 'pm'].includes(qs.get('half')) ? qs.get('half') : null;
  const days = half ? 1 : Math.min(Math.max(parseInt(qs.get('days')) || 7, 1), 90);
  let to = Date.now(), from = to - days * 864e5;
  if (half) {
    const midnight = Date.parse(new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10) + 'T00:00:00+04:00');
    from = midnight + (half === 'pm' ? 12 * 36e5 : 0);
    to = Math.min(Date.now(), from + 12 * 36e5);
  }
  // visits are filed under the Dubai date they started
  const dates = [];
  for (let t = from - 864e5; t <= to + 864e5; t += 864e5) {
    const d = new Date(t + 4 * 36e5).toISOString().slice(0, 10);
    if (!dates.includes(d)) dates.push(d);
  }
  const visits = [];
  for (const d of dates) {
    let cursor;
    do {
      const r = await env.STATS.list({ prefix: 'es:' + d + ':', cursor, limit: 1000 });
      for (const k of r.keys) {
        const m = k.metadata;
        if (m && m.st * 1000 >= from && m.st * 1000 <= to) visits.push(m);
      }
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor);
  }
  return json(summarise(visits, user.email));
}

const add = (o, k, f) => { const x = o[k] || (o[k] = { name: k, visits: 0, time: 0 }); x.visits++; if (f) f(x); return x; };
const top = (o, n, by = 'visits') => Object.values(o).sort((a, b) => b[by] - a[by]).slice(0, n);

function summarise(visits, user) {
  const n = visits.length;
  const times = visits.map(v => v.t).sort((a, b) => a - b);
  const total = times.reduce((s, t) => s + t, 0);
  const BUCKETS = [['Under 10 sec', 0, 10], ['10–30 sec', 10, 30], ['30 sec – 1 min', 30, 60], ['1–3 min', 60, 180], ['3–10 min', 180, 600], ['Over 10 min', 600, 1e9]];
  const pages = {}, exits = {}, landing = {}, journeys = {}, sources = {}, devices = {}, photos = {};
  let gallerySeen = 0, galleryOpened = 0, photoViews = 0, engaged = 0, bounced = 0, pageCount = 0, returning = 0;
  for (const v of visits) {
    const p = v.p || [];
    pageCount += v.n || p.length || 1;
    if (v.r) returning++;
    if (v.t >= 30 || (v.n || 0) >= 2) engaged++;
    if ((v.n || 1) <= 1 && v.t < 10) bounced++;
    p.forEach(([path, sec]) => add(pages, path, x => { x.time += sec; }));
    if (p.length) { add(landing, p[0][0]); add(exits, p[p.length - 1][0]); }
    const seq = p.map(x => x[0]).filter((x, i, a) => x !== a[i - 1]).slice(0, 5);
    if (seq.length) add(journeys, seq.join(' › '), x => { x.time += v.t; x.steps = seq; });
    add(sources, v.s || 'Direct', x => { x.time += v.t; });
    add(devices, { m: 'Mobile', t: 'Tablet', d: 'Computer' }[v.d] || 'Computer', x => { x.time += v.t; });
    if (v.j) gallerySeen++;
    if (v.o || (v.g && v.g.length)) galleryOpened++;
    (v.g || []).forEach(k => { photoViews++; add(photos, k); });
  }
  const avg = o => Object.values(o).forEach(x => { x.avg = x.visits ? Math.round(x.time / x.visits) : 0; });
  avg(pages); avg(sources); avg(devices); avg(journeys);
  return {
    user,
    visits: n,
    returning,
    avgTime: n ? Math.round(total / n) : 0,
    medianTime: n ? times[Math.floor((n - 1) / 2)] : 0,
    totalTime: total,
    engaged, bounced,
    pagesPerVisit: n ? +(pageCount / n).toFixed(1) : 0,
    buckets: BUCKETS.map(([name, lo, hi]) => ({ name, visits: times.filter(t => t >= lo && t < hi).length })),
    pages: top(pages, 15),
    landing: top(landing, 8),
    exits: top(exits, 8),
    journeys: top(journeys, 8).map(x => ({ steps: x.steps, visits: x.visits, avg: x.avg })),
    sources: top(sources, 10),
    devices: top(devices, 3),
    gallery: { seen: gallerySeen, opened: galleryOpened, photoViews, perOpener: galleryOpened ? +(photoViews / galleryOpened).toFixed(1) : 0, top: top(photos, 12) },
    recent: visits.slice().sort((a, b) => b.st - a.st).slice(0, 30)
      .map(v => ({ st: v.st, t: v.t, n: v.n, s: v.s, r: v.r, d: v.d, c: v.c, p: v.p || [], g: (v.g || []).length, o: v.o || 0 }))
  };
}
