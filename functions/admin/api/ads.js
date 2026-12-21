// Live Meta (Instagram / Facebook) ad numbers for the private admin page.
// Protected like stats.js: Cloudflare Access in front, plus a check of the Access login here.
// Needs one secret on the Pages project: META_TOKEN (a Meta access token with ads_read on the ad account).
// Optional: META_API_VERSION (default v26.0).

const AD_ACCOUNT = '1431128565761839';
const TEAM = 'https://holy-king-3ae1.cloudflareaccess.com';
const AUD = '8d8a754cca7e8cad972f31e3048565ffb8c4a39c268c18c0555553b9e10f108d';
const OWNER = 'redesigndxb@gmail.com';

const json = (d, s = 200) => new Response(JSON.stringify(d), {
  status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));

async function signedIn(request) {
  const cookie = request.headers.get('cookie') || '';
  const tok = request.headers.get('cf-access-jwt-assertion') || (cookie.match(/CF_Authorization=([^;]+)/) || [])[1];
  if (!tok) return false;
  const [h, p, sig] = tok.split('.');
  if (!sig) return false;
  const head = JSON.parse(new TextDecoder().decode(b64u(h)));
  const body = JSON.parse(new TextDecoder().decode(b64u(p)));
  const { keys } = await (await fetch(TEAM + '/cdn-cgi/access/certs', { cf: { cacheTtl: 3600 } })).json();
  const jwk = keys.find(k => k.kid === head.kid);
  if (!jwk) return false;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(sig), new TextEncoder().encode(h + '.' + p));
  const aud = Array.isArray(body.aud) ? body.aud : [body.aud];
  return ok && aud.includes(AUD) && body.exp * 1000 > Date.now() && (body.email || '').toLowerCase() === OWNER;
}

const num = v => +v || 0;
const act = (row, type) => num(((row.actions || []).find(a => a.action_type === type) || {}).value);

function metrics(r) {
  const spend = num(r.spend), visits = act(r, 'landing_page_view'), clicks = num(r.inline_link_clicks), impressions = num(r.impressions);
  return {
    spend, impressions, reach: num(r.reach), clicks, visits,
    ctr: impressions ? clicks / impressions * 100 : 0,
    costPerVisit: visits ? spend / visits : null,
    videoViews: act(r, 'video_view')
  };
}

export async function onRequestGet({ request, env }) {
  let ok = false;
  try { ok = await signedIn(request); } catch (e) { ok = false; }
  if (!ok) return json({ error: 'Not signed in' }, 401);
  if (!env.META_TOKEN) return json({ error: 'setup' }, 503);

  const V = env.META_API_VERSION || 'v26.0';
  const days = Math.min(90, Math.max(1, +new URL(request.url).searchParams.get('days') || 7));
  // Meta's own presets (last_7d etc.) leave out today, so use a date range that ends today (Dubai time)
  const day = n => new Date(Date.now() + 4 * 36e5 - n * 864e5).toISOString().slice(0, 10);
  const range = 'time_range=' + encodeURIComponent(JSON.stringify({ since: day(days - 1), until: day(0) }));
  const base = `https://graph.facebook.com/${V}/act_${AD_ACCOUNT}`;
  const tok = 'access_token=' + encodeURIComponent(env.META_TOKEN);
  const F = 'campaign_id,campaign_name,ad_id,ad_name,spend,impressions,reach,inline_link_clicks,actions';

  const get = async url => {
    const r = await fetch(url);
    const j = await r.json();
    if (j.error) throw new Error(j.error.message || 'Meta error');
    return j;
  };

  try {
    const [camps, ads, campIns, adIns, total] = await Promise.all([
      get(`${base}/campaigns?fields=name,effective_status,daily_budget,lifetime_budget,start_time,stop_time&limit=50&${tok}`),
      get(`${base}/ads?fields=name,effective_status,campaign_id&limit=200&${tok}`),
      get(`${base}/insights?level=campaign&${range}&fields=${F}&limit=200&${tok}`),
      get(`${base}/insights?level=ad&${range}&fields=${F}&limit=500&${tok}`),
      get(`${base}/insights?${range}&fields=spend,impressions,reach,inline_link_clicks,actions&${tok}`)
    ]);
    const cIns = Object.fromEntries((campIns.data || []).map(r => [r.campaign_id, metrics(r)]));
    const aIns = Object.fromEntries((adIns.data || []).map(r => [r.ad_id, metrics(r)]));
    const campaigns = (camps.data || []).map(c => ({
      id: c.id, name: c.name, status: c.effective_status,
      dailyBudget: c.daily_budget ? num(c.daily_budget) / 100 : null,
      stop: c.stop_time || null, start: c.start_time || null,
      m: cIns[c.id] || null,
      ads: (ads.data || []).filter(a => a.campaign_id === c.id).map(a => ({ id: a.id, name: a.name, status: a.effective_status, m: aIns[a.id] || null }))
        .sort((x, y) => (y.m ? y.m.spend : 0) - (x.m ? x.m.spend : 0))
    }))
      // show campaigns that are running or had results in this period
      .filter(c => c.status === 'ACTIVE' || c.m)
      .sort((a, b) => (b.status === 'ACTIVE') - (a.status === 'ACTIVE') || (b.m ? b.m.spend : 0) - (a.m ? a.m.spend : 0));
    return json({ days, since: day(days - 1), until: day(0), currency: 'AED', total: total.data && total.data[0] ? metrics(total.data[0]) : metrics({}), campaigns, at: new Date().toISOString() });
  } catch (e) {
    return json({ error: 'meta', message: String(e.message || e).slice(0, 300) }, 502);
  }
}
