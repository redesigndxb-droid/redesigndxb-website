// Counts one "returning visit" (someone who has been to the site before, on a new visit).
// Called once per comeback visit by /count.js. Stored in the STATS KV namespace (rd-stats) per Dubai date.
import { isAutomated } from '../_auto.js';
export async function onRequestPost({ request, env }) {
  if (env.STATS && !isAutomated(request)) {
    const key = 'ret:' + new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10);
    const n = (parseInt(await env.STATS.get(key)) || 0) + 1;
    await env.STATS.put(key, String(n), { expirationTtl: 60 * 60 * 24 * 400 });
  }
  return new Response(null, { status: 204 });
}
