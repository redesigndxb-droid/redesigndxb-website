// Security headers added to every page and API answer. The same list for plain files (images, styles) is in /_headers.
const HEADERS = {
  'strict-transport-security': 'max-age=31536000',                       // always use the secure https address
  'x-content-type-options': 'nosniff',                                   // files are only used as what they are
  'x-frame-options': 'SAMEORIGIN',                                       // other sites cannot show this site inside theirs
  'content-security-policy': "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; upgrade-insecure-requests",
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'microphone=(), geolocation=(), payment=(), usb=()'
};
export function secure(res, path) {
  const out = new Response(res.body, res);
  for (const k in HEADERS) out.headers.set(k, HEADERS[k]);
  if (/^\/admin(\/|$)/i.test(path)) {
    out.headers.set('cache-control', 'no-store');
    out.headers.set('x-robots-tag', 'noindex, nofollow');
  }
  return out;
}
