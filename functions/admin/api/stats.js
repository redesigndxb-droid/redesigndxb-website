// Visitor stats for the private admin page (redesigndxb.com/admin).
// Protected twice: Cloudflare Access in front, and a check of the Access login token here.
// Needs one secret on the Pages project: CF_API_TOKEN (Account Analytics: Read).

const ACCOUNT = '416dca98eade97b8f7bc71ce331b059e';
const SITE_TAG = '0b88d34f960942318c427e99fdd1cdfb';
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
  if (!env.CF_API_TOKEN) return json({ error: 'setup', message: 'Analytics key not added yet.' }, 503);

  const qs = new URL(request.url).searchParams;
  const half = ['am', 'pm'].includes(qs.get('half')) ? qs.get('half') : null;   // today in Dubai: 12am-12pm or 12pm-12am
  const days = half ? 1 : Math.min(Math.max(parseInt(qs.get('days')) || 7, 1), 90);
  let to = new Date();
  let from = new Date(to.getTime() - days * 864e5);
  if (half) {
    const midnight = Date.parse(new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10) + 'T00:00:00+04:00');
    from = new Date(midnight + (half === 'pm' ? 12 * 36e5 : 0));
    to = new Date(Math.min(Date.now(), from.getTime() + 12 * 36e5));
    if (to <= from) to = new Date(from.getTime() + 1000);
  }
  const hourly = days === 1;
  const f = `{siteTag: $s, datetime_geq: $from, datetime_leq: $to}`;
  const grp = (alias, dim, n, order = 'count_DESC') =>
    `${alias}: rumPageloadEventsAdaptiveGroups(limit: ${n}, filter: ${f}, orderBy: [${order}]) { count sum { visits } dimensions { ${dim} } }`;
  const query = `query($a: string!, $s: string!, $from: Time!, $to: Time!) { viewer { accounts(filter: {accountTag: $a}) {
    total: rumPageloadEventsAdaptiveGroups(limit: 1, filter: ${f}) { count sum { visits } }
    ${hourly ? grp('hours', 'datetimeHour', 48, 'datetimeHour_ASC') : grp('days', 'date', 100, 'date_ASC')}
    ${grp('pages', 'requestPath', 50)}
    ${grp('countries', 'countryName', 10)}
    ${grp('refs', 'refererHost', 40)}
    ${grp('devices', 'deviceType', 5)}
    ${grp('browsers', 'userAgentBrowser', 6)}
  } } }`;

  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + env.CF_API_TOKEN, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { a: ACCOUNT, s: SITE_TAG, from: from.toISOString(), to: to.toISOString() } })
  });
  const d = await r.json();
  if (d.errors && d.errors.length) return json({ error: 'analytics', message: d.errors[0].message }, 502);
  const a = d.data.viewer.accounts[0] || {};
  const map = (arr, k) => (arr || []).map(x => ({ name: x.dimensions[k] || '(direct / none)', views: x.count, visits: x.sum.visits }));
  const t = (a.total || [])[0] || { count: 0, sum: { visits: 0 } };
  // Instagram / Facebook: referrer sites plus the tracking links redesigndxb.com/instagram and /facebook
  const IG = /(^|\.)instagram\.com$/i, FB = /(^|\.)(facebook\.com|fb\.com|fb\.me)$/i;
  const sumRefs = re => (a.refs || []).filter(x => re.test(x.dimensions.refererHost || '')).reduce((s, x) => s + x.sum.visits, 0);
  const sumPath = re => (a.pages || []).filter(x => re.test(x.dimensions.requestPath || '')).reduce((s, x) => s + x.sum.visits, 0);
  const social = {
    instagram: { fromSite: sumRefs(IG), fromLink: sumPath(/^\/instagram\/?$/i) },
    facebook: { fromSite: sumRefs(FB), fromLink: sumPath(/^\/facebook\/?$/i) }
  };
  for (const k in social) social[k].total = social[k].fromSite + social[k].fromLink;
  // Returning visits: counted by the website itself (/api/return), one per comeback visit, stored per Dubai date.
  let returning = null;
  if (env.STATS) {
    const today = new Date(Date.now() + 4 * 36e5);
    const keys = [];
    for (let i = 0; i < days; i++) keys.push('ret:' + new Date(today.getTime() - i * 864e5).toISOString().slice(0, 10));
    const vals = await Promise.all(keys.map(k => env.STATS.get(k)));
    returning = vals.reduce((s, v) => s + (parseInt(v) || 0), 0);
  }
  // Website actions counted by /api/event (estimate sent, contact form, WhatsApp click, call click), per Dubai date.
  let events = null;
  if (env.STATS) {
    const today = new Date(Date.now() + 4 * 36e5);
    const dates = [];
    for (let i = 0; i < days; i++) dates.push(new Date(today.getTime() - i * 864e5).toISOString().slice(0, 10));
    const sum = async t => (await Promise.all(dates.map(d => env.STATS.get('ev:' + t + ':' + d)))).reduce((s, v) => s + (parseInt(v) || 0), 0);
    events = {};
    for (const t of ['est', 'form', 'wa', 'call', 'rim1', 'rim2', 'rimcb', 'rimwa', 'rimct', 'rimv', 'rimia', 'rimp', 'rimg', 'rimx']) events[t] = { total: await sum(t), fromAds: await sum(t + '_ad') };
  }
  return json({
    events,
    returning,
    social,
    user: user.email, days, half,
    views: t.count, visits: t.sum.visits,
    byDay: map(a.days, 'date'),
    // visits per hour, Dubai time (for 24 hours and the 12-hour views)
    byHour: hourly ? (() => {
      const got = {}; (a.hours || []).forEach(x => { got[Date.parse(x.dimensions.datetimeHour)] = x; });
      const out = [];
      for (let t = Math.floor(from.getTime() / 36e5) * 36e5; t <= to.getTime(); t += 36e5) {
        const h = new Date(t + 4 * 36e5).getUTCHours(), x = got[t];
        out.push({ name: (h % 12 || 12) + (h < 12 ? 'am' : 'pm'), views: x ? x.count : 0, visits: x ? x.sum.visits : 0 });
      }
      return out;
    })() : null,
    pages: map(a.pages, 'requestPath'),
    countries: map(a.countries, 'countryName'),
    refs: map(a.refs, 'refererHost'),
    devices: map(a.devices, 'deviceType'),
    browsers: map(a.browsers, 'userAgentBrowser')
  });
}
