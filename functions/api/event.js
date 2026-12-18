// Counts website actions for the admin page: estimate sent, contact form sent, WhatsApp click, call click.
// Called by /pixel.js (navigator.sendBeacon). Your own devices (opened /admin once) are not counted.
// Stored in the STATS KV namespace per Dubai date: ev:<type>:<date>, plus ev:<type>_ad:<date> when the visit came from a Meta ad.
const TYPES = { est: 1, form: 1, wa: 1, call: 1 };
export async function onRequestPost({ request, env }) {
  const u = new URL(request.url);
  const t = u.searchParams.get('t');
  if (env.STATS && TYPES[t]) {
    const day = new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10);
    const bump = async k => {
      const n = (parseInt(await env.STATS.get(k)) || 0) + 1;
      await env.STATS.put(k, String(n), { expirationTtl: 60 * 60 * 24 * 400 });
    };
    await bump('ev:' + t + ':' + day);
    if (u.searchParams.get('ad') === '1') await bump('ev:' + t + '_ad:' + day);
  }
  return new Response(null, { status: 204 });
}
