// Adds to /admin/api/stats: the "Get the cost to build this" presses, and marks this phone or computer as the owner's.
// stats.js answers 200 only after checking the Access login, so nothing here runs for anyone else.
import { rememberOwner, OWN_COOKIE } from '../../_own.js';

const DAY = 864e5, dubai = t => new Date(t + 4 * 36e5).toISOString().slice(0, 10);

export async function onRequest({ request, env, next }) {
  const res = await next(), url = new URL(request.url);
  if (!/\/stats\/?$/.test(url.pathname) || res.status !== 200 || !env.STATS) return res;
  const data = await res.json();
  try { await rememberOwner(request, env); } catch (e) {}
  try {
    // same date ranges as stats.js
    const now = Date.now(), days = data.days || 7, half = data.half;
    let from = now - days * DAY, to = now;
    if (half) {
      from = Date.parse(dubai(now) + 'T00:00:00+04:00') + (half === 'pm' ? 12 * 36e5 : 0);
      to = Math.min(now, from + 12 * 36e5);
    }
    const dates = [];
    for (let i = 0; i < days; i++) dates.push(dubai(now - i * DAY));
    const sum = async k => (await Promise.all(dates.map(d => env.STATS.get('ev:' + k + ':' + d)))).reduce((s, v) => s + (parseInt(v) || 0), 0);
    if (data.events) data.events.rimc = { total: await sum('rimc'), fromAds: await sum('rimc_ad') };
    const lists = await Promise.all([...dates, dubai(now - days * DAY)].map(d => env.STATS.list({ prefix: 'cost:' + d + ':' })));
    data.costs = lists.flatMap(l => l.keys.map(k => k.metadata))
      .filter(m => m && m.st * 1000 >= from && m.st * 1000 <= to + 1000)
      .sort((x, y) => y.st - x.st).slice(0, 25);
  } catch (e) {}
  return new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'set-cookie': OWN_COOKIE } });
}
