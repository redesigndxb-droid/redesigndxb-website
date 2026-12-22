// re imagine 2nd design: unlock tickets.
// POST {action:'lead', phone} -> {ticket} straight away once the visitor has given their details (no code).
// The unused SMS code option was removed (Dec 2026), so it can never be used to send texts at Re Design's cost.
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const day = () => new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10);

function normalise(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 10) d = '971' + d.slice(1);          // 050 123 4567
  if (d.length === 9 && d.startsWith('5')) d = '971' + d;                     // 50 123 4567
  return d.length >= 10 && d.length <= 15 ? d : null;
}

export async function onRequestPost({ request, env }) {
  if (!env.STATS) return json({ ok: false, message: 'Verification is not available right now.' }, 503);
  let b; try { b = (await request.json()) || {}; } catch (e) { return json({ ok: false }, 400); }
  const phone = normalise(b.phone);
  if (!phone) return json({ ok: false, message: 'Please enter a valid mobile number, e.g. 050 123 4567.' }, 400);
  const d = day(), ip = request.headers.get('cf-connecting-ip') || 'x';

  if (b.action === 'lead') {
    const kI = 'leadi:' + d + ':' + ip;
    const nI = parseInt(await env.STATS.get(kI)) || 0;
    if (nI >= 4) return json({ ok: false, message: 'Too many requests today. Please WhatsApp us on +971 50 658 8157.' }, 429);
    await env.STATS.put(kI, String(nI + 1), { expirationTtl: 172800 });
    const ticket = crypto.randomUUID();
    await env.STATS.put('otpok:' + ticket, phone, { expirationTtl: 86400 });
    return json({ ok: true, ticket });
  }

  return json({ ok: false }, 400);
}
