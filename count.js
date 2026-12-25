// Decides whether this visit is counted in the admin visitor stats.
// - Your own devices: opening redesigndxb.com/admin once on a phone or browser marks it as yours; it is never counted again.
//   Other browsers on the same phone or computer and connection are marked too, by a cookie from functions/_middleware.js.
// - Preview links (*.pages.dev) are never counted.
// - Robots, apps and automated checks (see functions/_auto.js) are never counted.
// - Other people: only their first visit is counted (every page they open during that first visit).
//   When they come back later, Cloudflare doesn't count them; instead one "returning visit" is sent to /api/return.
// It works by blocking the Cloudflare Web Analytics beacon on visits that should not count.
(function () {
  var count = true;
  if (navigator.webdriver) window.rdAuto = 1;
  if (window.rdAuto) count = false;
  else try {
    var ls = window.localStorage, ss = window.sessionStorage;
    if (/^\/admin/.test(location.pathname) || /\.pages\.dev$/.test(location.hostname) || /(^|;\s*)rd_owner=1/.test(document.cookie)) ls.setItem('rd_owner', '1');
    if (ls.getItem('rd_owner') === '1') {
      count = false;
    } else if (!ls.getItem('rd_seen')) {
      ls.setItem('rd_seen', new Date().toISOString().slice(0, 10));
      ss.setItem('rd_first', '1');
    } else if (ss.getItem('rd_first') !== '1') {
      count = false;
      if (ss.getItem('rd_back') !== '1') {
        ss.setItem('rd_back', '1');
        try { navigator.sendBeacon('/api/return'); } catch (e) {}
      }
    }
  } catch (e) { /* storage blocked: count the visit as normal */ }
  if (count) return;

  var isRum = function (u) { return /cloudflareinsights\.com|\/cdn-cgi\/rum/i.test(String(u || '')); };
  if (navigator.sendBeacon) {
    var sb = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (u, d) { return isRum(u) ? true : sb(u, d); };
  }
  if (window.fetch) {
    var f = window.fetch.bind(window);
    window.fetch = function (u, o) {
      return isRum(u && u.url ? u.url : u) ? Promise.resolve(new Response(null, { status: 204 })) : f(u, o);
    };
  }
  var open = XMLHttpRequest.prototype.open, send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this._rdSkip = isRum(u); return open.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function () { if (!this._rdSkip) return send.apply(this, arguments); };
})();
