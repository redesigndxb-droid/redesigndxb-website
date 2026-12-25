// Counts website actions for the admin page: estimate sent, contact form sent, WhatsApp click, call click,
// and re imagine call backs / WhatsApp / call-or-email taps (rim1 and rim2 designs are counted by /api/reimagine).
// Called by /pixel.js (navigator.sendBeacon). Your own devices (opened /admin once) are not counted.
// Stored in the STATS KV namespace per Dubai date: ev:<type>:<date>, plus ev:<type>_ad:<date> when the visit came from a Meta ad.
import { isAutomated } from '../_auto.js';
const TYPES = { est: 1, form: 1, wa: 1, call: 1, rimcb: 1, rimwa: 1, rimct: 1, rimv: 1, rimia: 1, rimp: 1, rimg: 1, rimx: 1, rimc: 1 };
export async function onRequestPost({ request, env }) {
  if (isAutomated(request)) return new Response(null, { status: 204 });
  const u = new URL(request.url);
  const t = u.searchParams.get('t');
  // re imagine: details of one cost request, for the "Latest cost requests" list (no name or number)
  if (env.STATS && t === 'rimcd') {
    let b = {};
    try { const x = await request.text(); if (x.length < 1000) b = JSON.parse(x) || {}; } catch (e) {}
    const s = (v, n) => String(v || '').replace(/\u2013/g, '-').replace(/[^\w .,\-]/g, '').slice(0, n);
    const now = Date.now(), d = new Date(now + 4 * 36e5).toISOString().slice(0, 10);
    await env.STATS.put('cost:' + d + ':' + now + Math.random().toString(36).slice(2, 7), '', {
      metadata: { st: Math.floor(now / 1000), room: s(b.room, 20), style: s(b.style, 20), size: s(b.size, 40), cost: s(b.cost, 40), ad: u.searchParams.get('ad') === '1' ? 1 : 0, c: (request.cf && request.cf.country) || '' },
      expirationTtl: 60 * 60 * 24 * 400
    });
    return new Response(null, { status: 204 });
  }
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
