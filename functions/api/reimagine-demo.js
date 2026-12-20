// TEMPORARY: makes the before/after sample images for the homepage ReImagine band. Delete after the images are saved.
const KEY = 'rd-demo-7Qk2vX';
const MODEL = '@cf/black-forest-labs/flux-2-klein-9b';
const cors = { 'access-control-allow-origin': '*', 'cache-control': 'no-store' };
async function run(env, fields) {
  const fd = new FormData();
  for (const k in fields) fd.append(k, fields[k]);
  const r = new Response(fd);
  const out = await env.AI.run(MODEL, { multipart: { body: r.body, contentType: r.headers.get('content-type') } });
  if (out && typeof out.image === 'string') return out.image;
  const buf = new Uint8Array(await new Response(out).arrayBuffer());
  let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]);
  return btoa(s);
}
export async function onRequestGet({ request, env }) {
  if (new URL(request.url).searchParams.get('k') !== KEY || !env.AI) return new Response('no', { status: 404 });
  try {
    const before = await run(env, {
      prompt: 'Realistic smartphone photo of an empty unfurnished apartment living room in Dubai, plain white painted walls, beige porcelain floor tiles, one large window with daylight and a plain ceiling, nothing in the room, slightly dull lighting, eye-level wide angle',
      width: '512', height: '384', seed: '7'
    });
    const blob = new Blob([Uint8Array.from(atob(before), c => c.charCodeAt(0))], { type: 'image/jpeg' });
    const after = await run(env, {
      prompt: 'Redesign this exact living room as a professionally designed interior in modern luxury style, marble surfaces, brushed brass details, velvet upholstery, statement chandelier, elegant wall panelling. Keep the same room shape, walls, window, ceiling height and the same camera angle and perspective. Replace the finishes, furniture, lighting, curtains and decor so it looks finished and styled. Photorealistic professional interior photography, natural daylight, high detail, no people, no text.',
      input_image_0: blob, width: '1024', height: '768', seed: '7'
    });
    return new Response(JSON.stringify({ before, after }), { headers: { ...cors, 'content-type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e && e.message || e) }), { status: 500, headers: { ...cors, 'content-type': 'application/json' } });
  }
}
// POST ?k=KEY with multipart "before" and "after" JPEG files: saves the homepage sample images (served by /api/rim-img).
export async function onRequestPost({ request, env }) {
  if (new URL(request.url).searchParams.get('k') !== KEY || !env.STATS) return new Response('no', { status: 404 });
  const f = await request.formData();
  for (const n of ['before', 'after']) {
    const file = f.get(n);
    if (file && typeof file !== 'string') await env.STATS.put('rim:' + n, await file.arrayBuffer());
  }
  return new Response('saved', { headers: cors });
}
// DELETE ?k=KEY: resets today's re imagine count for the caller (demo testing only).
export async function onRequestDelete({ request, env }) {
  if (new URL(request.url).searchParams.get('k') !== KEY || !env.STATS) return new Response('no', { status: 404 });
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const dev = (new URL(request.url).searchParams.get('dev') || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  await env.STATS.delete('rimw:ip:' + ip);
  await env.STATS.delete('rimw:net:' + ip);
  if (dev) await env.STATS.delete('rimw:dev:' + dev);
  return new Response('reset', { headers: cors });
}
