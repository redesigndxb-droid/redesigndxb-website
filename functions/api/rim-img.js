// Serves the homepage ReImagine sample images (saved in STATS KV as rim:before / rim:after).
export async function onRequestGet({ request, env }) {
  const n = new URL(request.url).searchParams.get('n') === 'before' ? 'before' : 'after';
  const buf = env.STATS ? await env.STATS.get('rim:' + n, 'arrayBuffer') : null;
  if (!buf) return new Response('Not found', { status: 404 });
  return new Response(buf, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400' } });
}
