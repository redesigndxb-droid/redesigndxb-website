// re imagine 2nd design: unlock tickets.
// POST {action:'lead', phone} -> {ticket} straight away once the visitor has given their details (no code).
// POST {action:'send', phone}  -> sends a 6-digit code by SMS (demo builds on *.pages.dev show the code on screen instead)
// POST {action:'verify', phone, code} -> {ticket}; re imagine accepts the ticket for one more design today.
// Real SMS: set TWILIO_SID, TWILIO_TOKEN and TWILIO_FROM (or swap in another SMS/WhatsApp provider in sendSms below).
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const day = () => new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10);

function normalise(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 10) d = '971' + d.slice(1);          // 050 123 4567
  if (d.length === 9 && d.startsWith('5')) d = '971' + d;                     // 50 123 4567
  return d.length >= 10 && d.length <= 15 ? d : null;
}

async function sendSms(env, to, text) {
  if (!env.TWILIO_SID || !env.TWILIO_TOKEN || !env.TWILIO_FROM) return false;
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_SID}/Messages.json`, {
    method: 'POST',
    headers: { authorization: 'Basic ' + btoa(env.TWILIO_SID + ':' + env.TWILIO_TOKEN), 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ To: '+' + to, From: env.TWILIO_FROM, Body: text })
  });
  return r.ok;
}

export async function onRequestPost({ request, env }) {
  if (!env.STATS) return json({ ok: false, message: 'Verification is not available right now.' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ ok: false }, 400); }
  const phone = normalise(b.phone);
  if (!phone) return json({ ok: false, message: 'Please enter a valid mobile number, e.g. 050 123 4567.' }, 400);
  const d = day(), ip = request.headers.get('cf-connecting-ip') || 'x';
  const demo = new URL(request.url).hostname.endsWith('.pages.dev');

  if (b.action === 'lead') {
    const kI = 'leadi:' + d + ':' + ip;
    const nI = parseInt(await env.STATS.get(kI)) || 0;
    if (nI >= 4) return json({ ok: false, message: 'Too many requests today. Please WhatsApp us on +971 50 658 8157.' }, 429);
    await env.STATS.put(kI, String(nI + 1), { expirationTtl: 172800 });
    const ticket = crypto.randomUUID();
    await env.STATS.put('otpok:' + ticket, phone, { expirationTtl: 86400 });
    return json({ ok: true, ticket });
  }

  if (b.action === 'send') {
    const kP = 'otpn:' + d + ':' + phone, kI = 'otpi:' + d + ':' + ip;
    const [nP, nI] = (await Promise.all([env.STATS.get(kP), env.STATS.get(kI)])).map(v => parseInt(v) || 0);
    if (nP >= 3 || nI >= 6) return json({ ok: false, message: 'Too many codes requested today. Please WhatsApp us on +971 50 658 8157.' }, 429);
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    await env.STATS.put('otp:' + phone, JSON.stringify({ c: code, t: 0 }), { expirationTtl: 600 });
    await Promise.all([env.STATS.put(kP, String(nP + 1), { expirationTtl: 172800 }), env.STATS.put(kI, String(nI + 1), { expirationTtl: 172800 })]);
    if (demo) return json({ ok: true, demo: true, code });
    const sent = await sendSms(env, phone, `Your re imagine code is ${code}. Re Design Interiors`);
    if (!sent) return json({ ok: false, message: 'We could not send a code right now. Please WhatsApp us on +971 50 658 8157.' }, 502);
    return json({ ok: true });
  }

  if (b.action === 'verify') {
    const raw = await env.STATS.get('otp:' + phone);
    if (!raw) return json({ ok: false, message: 'That code has expired. Please request a new one.' }, 400);
    const o = JSON.parse(raw);
    if (o.t >= 5) return json({ ok: false, message: 'Too many wrong tries. Please request a new code.' }, 429);
    if (String(b.code || '').replace(/\D/g, '') !== o.c) {
      o.t++; await env.STATS.put('otp:' + phone, JSON.stringify(o), { expirationTtl: 600 });
      return json({ ok: false, message: 'That code is not right. Please check and try again.' }, 400);
    }
    await env.STATS.delete('otp:' + phone);
    const ticket = crypto.randomUUID();
    await env.STATS.put('otpok:' + ticket, phone, { expirationTtl: 86400 });
    return json({ ok: true, ticket });
  }
  return json({ ok: false }, 400);
}
