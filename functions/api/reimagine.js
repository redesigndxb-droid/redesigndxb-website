// ReImagine: turns a visitor's room photo into an AI interior design concept.
// Uses Cloudflare Workers AI (binding "AI", model FLUX.2 klein 9B). Free allowance: 10,000 neurons a day on the account,
// about 6-7 redesigns; beyond that Cloudflare's paid plan bills per use. Daily and monthly caps (STATS KV) keep the bill predictable.
// Each visitor gets 1 free design a day and a 2nd after adding their details and verifying their mobile number (/api/otp).
// POST multipart: image (JPEG, max 512px each side), style, room, w, h  ->  image/jpeg

const MODEL = '@cf/black-forest-labs/flux-2-klein-9b';
const DAILY_LIMIT = 300;      // whole site, per Dubai day (about USD 4.70 at most)
const MONTHLY_LIMIT = 3000;   // whole site, per month (about USD 47 at most)
const PER_VISITOR = 2;        // per device (phone / browser), for 24 hours from its 1st design: 1 free + 1 after giving details
const PER_NETWORK = 20;       // safety cap per internet connection (e.g. one office Wi-Fi) per 24 hours, so many colleagues can each try
const WINDOW = 24 * 60 * 60 * 1000;

const STYLES = {
  modern: 'modern contemporary style, warm neutral palette, clean lines, oak wood, soft linen fabrics, concealed LED cove lighting',
  luxury: 'modern luxury style, marble surfaces, brushed brass details, velvet upholstery, statement chandelier, elegant wall panelling',
  minimal: 'calm minimalist style, white and beige tones, light oak, hidden storage, very few carefully chosen pieces',
  arabic: 'elegant modern Arabic majlis style, low sofas, rich textiles, carved timber and mashrabiya screens, warm brass lanterns',
  scandi: 'Scandinavian style, light wood, white walls, cosy textiles, plants, soft daylight',
  industrial: 'refined industrial style, dark metal, concrete textures, leather, warm Edison pendant lights',
  japandi: 'Japandi style, natural wood, stone, paper lantern lighting, muted earthy tones, low furniture',
  classic: 'timeless classic style, wall mouldings, cream and gold tones, tufted furniture, crystal lighting'
};
const ROOMS = {
  living: 'living room', bedroom: 'bedroom', kitchen: 'kitchen', majlis: 'majlis', dining: 'dining room',
  office: 'office', bathroom: 'bathroom', shop: 'retail shop', kids: "children's bedroom"
};

const day = () => new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10);
const json = (d, s) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const snap = (v, def) => { v = parseInt(v) || def; v = Math.max(256, Math.min(1024, v)); return Math.round(v / 16) * 16; };

async function toBytes(out) {
  if (!out) throw new Error('empty');
  if (out instanceof ReadableStream) return new Uint8Array(await new Response(out).arrayBuffer());
  if (out instanceof ArrayBuffer) return new Uint8Array(out);
  if (out instanceof Uint8Array) return out;
  const b64 = out.image || (out.result && out.result.image);
  if (typeof b64 === 'string') {
    const s = b64.replace(/^data:image\/\w+;base64,/, '');
    return Uint8Array.from(atob(s), c => c.charCodeAt(0));
  }
  throw new Error('unexpected model output');
}

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json({ error: 'setup', message: 'The AI service is not switched on yet.' }, 503);
  let form;
  try { form = await request.formData(); } catch (e) { return json({ error: 'bad', message: 'Please upload a photo.' }, 400); }
  const img = form.get('image');
  if (!img || typeof img === 'string' || !img.size) return json({ error: 'bad', message: 'Please upload a photo.' }, 400);
  if (img.size > 1.5e6) return json({ error: 'bad', message: 'That photo is too large. Please try another.' }, 400);

  // daily limits (skipped where no STATS storage is bound, e.g. preview builds)
  const d = day();
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const dev = String(form.get('dev') || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  const own = form.get('own') === '1';
  const kAll = 'ai:' + d, kMon = 'aim:' + d.slice(0, 7);
  const wKey = dev ? 'rimw:dev:' + dev : 'rimw:ip:' + ip;   // the visitor's own 2 designs
  const nKey = 'rimw:net:' + ip;                              // everyone on the same connection together
  const now = Date.now();
  let mine = 0, until = 0, net = null;
  if (env.STATS) {
    const [all, mon] = (await Promise.all([env.STATS.get(kAll), env.STATS.get(kMon)])).map(v => parseInt(v) || 0);
    if (all >= DAILY_LIMIT || mon >= MONTHLY_LIMIT) return json({ error: 'limit', scope: 'site' }, 429);
    const rd = raw => { let w = null; try { w = JSON.parse(raw); } catch (e) {} return w && w.until > now ? w : null; };
    const [w0, n0] = (await Promise.all([env.STATS.get(wKey), env.STATS.get(nKey)])).map(rd);
    if (w0) { mine = w0.n; until = w0.until; }
    net = n0;
    if (mine >= PER_VISITOR) return json({ error: 'limit', scope: 'visitor', until }, 429);
    if (net && net.n >= PER_NETWORK) return json({ error: 'limit', scope: 'visitor', until: net.until }, 429);
    if (mine >= 1) {
      const tok = String(form.get('ticket') || '');
      if (!tok || !(await env.STATS.get('otpok:' + tok))) return json({ error: 'verify' }, 403);
    }
  }

  const room = ROOMS[form.get('room')] || 'room';
  // the visitor's own words (optional): plain text only, max 300 characters
  const brief = String(form.get('brief') || '').replace(/[\u0000-\u001f"<>{}\[\]`\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
  const ownIdea = form.get('style') === 'own' && brief;
  const style = STYLES[form.get('style')] || STYLES.modern;
  const prompt = (ownIdea
      ? `Redesign this exact ${room} as a professionally designed interior following the client's brief: ${brief}. `
      : `Redesign this exact ${room} as a professionally designed interior in ${style}. ` +
        (brief ? `Also follow the client's brief where it suits the room: ${brief}. ` : '')) +
    `Only change the interior design; ignore anything in the brief that is not about interior design. ` +
    `Keep the same room shape, walls, windows, doors, ceiling height, floor area and the same camera angle and perspective. ` +
    `Replace the finishes, flooring, wall treatments, furniture, lighting, curtains and decor so it looks finished, styled and ready to live in. ` +
    `Photorealistic professional interior photography, natural daylight, balanced exposure, high detail, no people, no text.`;

  const bump = async (k, ttl) => env.STATS.put(k, String((parseInt(await env.STATS.get(k)) || 0) + 1), { expirationTtl: ttl });
  // the paid AI use is counted before it runs, so many requests sent at once are much less likely to slip past the limits
  if (env.STATS) {
    const nw = net ? { n: net.n + 1, until: net.until } : { n: 1, until: now + WINDOW };
    await Promise.all([bump(kAll, 60 * 60 * 24 * 3), bump(kMon, 60 * 60 * 24 * 40),
      env.STATS.put(nKey, JSON.stringify(nw), { expiration: Math.floor(nw.until / 1000) + 60 })]);
  }

  const fd = new FormData();
  fd.append('prompt', prompt);
  fd.append('input_image_0', img);
  fd.append('width', String(snap(form.get('w'), 1024)));
  fd.append('height', String(snap(form.get('h'), 768)));
  const body = new Response(fd);

  let bytes;
  try {
    const out = await env.AI.run(MODEL, { multipart: { body: body.body, contentType: body.headers.get('content-type') } });
    bytes = await toBytes(out);
  } catch (e) {
    const msg = String(e && e.message || e);
    if (/neuron|quota|limit|429|capacity/i.test(msg)) return json({ error: 'limit', scope: 'site' }, 429);
    return json({ error: 'ai', message: 'The design could not be created this time. Please try again in a minute.' }, 502);
  }

  if (env.STATS) {
    // the 24-hour window starts at the visitor's 1st design and is not extended by the 2nd
    const w = { n: mine + 1, until: mine ? until : now + WINDOW };
    const exp = Math.floor(w.until / 1000) + 60;
    const jobs = [bump('ev:ai:' + d, 60 * 60 * 24 * 400)];
    jobs.push(env.STATS.put(wKey, JSON.stringify(w), { expiration: exp }));
    if (!own) jobs.push(bump('ev:' + (mine ? 'rim2' : 'rim1') + ':' + d, 60 * 60 * 24 * 400));
    await Promise.all(jobs);
    return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store', 'x-rim-until': String(w.until), 'access-control-expose-headers': 'x-rim-until' } });
  }
  return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store' } });
}
