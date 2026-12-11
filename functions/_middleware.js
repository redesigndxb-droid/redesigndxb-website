// Adds /count.js to the top of every page, so visitor stats skip your own visits and repeat visits.
export async function onRequest({ next }) {
  const res = await next();
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
  return new HTMLRewriter()
    .on('head', { element(el) { el.prepend('<script src="/count.js"></script>', { html: true }); } })
    .transform(res);
}
