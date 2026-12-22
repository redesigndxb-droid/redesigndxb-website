// Adds the approximate cost card (/rim-cost.js) to the re imagine page.
export async function onRequest({ next }) {
  const res = await next();
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
  return new HTMLRewriter()
    .on('body', { element(el) { el.append('<script src="/rim-cost.js?v=1"></script>', { html: true }); } })
    .transform(res);
}
