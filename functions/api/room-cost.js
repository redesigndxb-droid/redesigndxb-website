// Approximate cost for a re imagine design.
// 1) An AI vision model estimates the room's length, width and wall height from the visitor's photo.
// 2) It lists the fit-out work it can see in the AI design (false ceiling, panelling, TV wall, wardrobes...).
// 3) Prices are read live from the RATES block in estimate.html, so there is only one price list to keep up to date.
// The AI never sets a price: it only gives sizes and work items. The page multiplies them by the Re Design rates.
// POST multipart: before (JPEG), after (JPEG), room  ->  JSON. Photos are not stored.

const MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/google/gemma-4-26b-a4b-it'];
const DAILY_LIMIT = 400;     // whole site, per Dubai day
const PER_NETWORK = 30;      // per internet connection, per Dubai day

const ROOMS = {
  living: 'living room', bedroom: 'bedroom', kitchen: 'kitchen', majlis: 'majlis', dining: 'dining room',
  office: 'office', bathroom: 'bathroom', shop: 'retail shop', kids: "children's bedroom"
};
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const num = (v, lo, hi) => { v = parseFloat(v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null; };

async function dataUrl(file) {
  const b = new Uint8Array(await file.arrayBuffer());
  let s = '';
  for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
  return 'data:image/jpeg;base64,' + btoa(s);
}

function parse(out) {
  let t = out && (out.response ?? out.choices?.[0]?.message?.content ?? out.result?.response);
  if (t && typeof t === 'object') return t;
  const m = String(t || '').match(/\{[\s\S]*\}/);
  if (!m) throw new Error('no json: ' + String(t).slice(0, 120));
  return JSON.parse(m[0]);
}

// asks the first model; if it fails, or has not answered in 6 seconds, asks the second too and takes whichever answers first
async function ask(env, prompt, url, times) {
  const t0 = Date.now();
  const one = async model => {
    const out = await env.AI.run(model, {
      messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url } }] }],
      max_tokens: 1200, temperature: 0
    });
    const v = parse(out);
    times.push(model.split('/').pop().slice(0, 12) + ';dur=' + (Date.now() - t0));
    return v;
  };
  const first = one(MODELS[0]);
  const second = new Promise((ok, no) => {
    let on = false, go = () => { if (!on) { on = true; one(MODELS[1]).then(ok, no); } };
    const timer = setTimeout(go, 6000);
    first.then(() => clearTimeout(timer), () => { clearTimeout(timer); go(); });
  });
  return Promise.any([first, second]);
}

async function rates({ request, env }) {
  const r = await env.ASSETS.fetch(new Request(new URL('/estimate', request.url)));
  const html = await r.text(), items = {};
  const re = /\['(\w+)','([^']+)','[^']*','(area|size|unit)',\[(\d+),(\d+),(\d+)\]/g;
  let m;
  while ((m = re.exec(html))) items[m[1]] = { name: m[2], unit: m[3], rate: [+m[4], +m[5], +m[6]] };
  for (const k of ['floor', 'ceil', 'paint', 'wall', 'join', 'tv', 'bath', 'kit']) if (!items[k]) throw new Error('rate missing: ' + k);
  return items;
}

const measurePrompt = room => `You are a quantity surveyor. This is a phone photo of a ${room} in the UAE. Estimate the real size of the WHOLE room in metres, including the part behind and beside the camera that is not visible.
Use objects of known size as your scale: internal door 2.1 m high and 0.9 m wide, light switch 1.2 m above the floor, electrical socket plate 8.6 cm, sofa seat height 0.45 m, 3-seat sofa 2.1 m wide, double bed 1.6 to 1.8 m wide, kitchen worktop 0.9 m high, floor tiles usually 60 x 60 cm, dining chair 0.9 m high. Count floor tiles if you can see them. Phone cameras are wide angle, so far walls look further away than they are. Typical UAE wall heights are 2.6 to 3.2 m.
Reply with JSON only, no other text:
{"is_room": true or false, "references": "objects used as scale, max 12 words", "length_m": number, "width_m": number, "height_m": number, "confidence": "low" or "medium" or "high"}
length_m is the longer side. If the photo is not an indoor room, set is_room to false.`;

const scopePrompt = room => `You are a fit-out estimator. This is an interior design image of a ${room}. List only the built-in fit-out work you can clearly see. Do not count loose furniture, curtains, rugs or lamps.
Reply with JSON only, no other text:
{"false_ceiling": true if the ceiling has a dropped level, tray, cove light or gypsum feature, otherwise false,
"tv_wall": true if there is a TV on a designed feature wall or built-in TV unit, otherwise false,
"panelled_wall_width_m": total width in metres of walls covered in wood, fluted, stone or moulded panelling, not counting the TV wall, 0 if none,
"wardrobe_width_m": total width in metres of full-height built-in wardrobes, cabinets or shelving, not counting kitchen cabinets or the TV wall, 0 if none}`;

export async function onRequestPost(ctx) {
  const { request, env } = ctx;
  let form;
  try { form = await request.formData(); } catch (e) { return json({ error: 'bad' }, 400); }
  const before = form.get('before'), after = form.get('after');
  for (const f of [before, after]) if (!f || typeof f === 'string' || !f.size || f.size > 1.5e6) return json({ error: 'bad' }, 400);

  let items;
  try { items = await rates(ctx); } catch (e) { return json({ error: 'rates', detail: String(e.message || e) }, 500); }

  const day = new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10);
  const kAll = 'rc:' + day, kNet = 'rc:' + day + ':' + (request.headers.get('cf-connecting-ip') || 'x');
  let allowed = !!env.AI, a = 0, n = 0;
  if (env.STATS && allowed) {
    [a, n] = (await Promise.all([env.STATS.get(kAll), env.STATS.get(kNet)])).map(v => parseInt(v) || 0);
    allowed = a < DAILY_LIMIT && n < PER_NETWORK;
  }
  // without AI the page still works: the visitor types the room size
  if (!allowed) return json({ items, size: null, scope: null });
  if (env.STATS) await Promise.all([env.STATS.put(kAll, String(a + 1), { expirationTtl: 172800 }), env.STATS.put(kNet, String(n + 1), { expirationTtl: 172800 })]);

  const room = ROOMS[form.get('room')] || 'room';
  const [u1, u2] = await Promise.all([dataUrl(before), dataUrl(after)]);
  const times = [];
  const [m, s] = await Promise.allSettled([ask(env, measurePrompt(room), u1, times), ask(env, scopePrompt(room), u2, times)]);

  let size = null, scope = null;
  if (m.status === 'fulfilled' && m.value.is_room !== false) {
    const v = m.value, l = num(v.length_m, 1.2, 20), w = num(v.width_m, 1, 20), h = num(v.height_m, 2.2, 6);
    if (l && w && h) size = { l: Math.max(l, w), w: Math.min(l, w), h, refs: String(v.references || '').slice(0, 120), conf: ['low', 'medium', 'high'].includes(v.confidence) ? v.confidence : 'low' };
  }
  if (s.status === 'fulfilled') {
    const v = s.value;
    scope = { ceil: v.false_ceiling === true, tv: v.tv_wall === true, wall: num(v.panelled_wall_width_m, 0, 20) || 0, join: num(v.wardrobe_width_m, 0, 12) || 0 };
  }
  const res = json({ items, size, scope });
  res.headers.set('server-timing', times.join(', '));   // how long each AI model took
  return res;
}
