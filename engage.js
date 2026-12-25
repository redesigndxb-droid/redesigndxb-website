/* Visitor engagement for the admin page (redesigndxb.com/admin):
   how long each visit lasts, which pages were opened and in what order, and which gallery photos were viewed.
   Anonymous: a random visit id only, no names, phone numbers or emails. Your own devices (opened /admin once) are skipped.
   Time only counts while the page is on screen and the visitor has moved, scrolled or tapped in the last 2 minutes.
   Loaded by /pixel.js. Sends to /api/engage, stored in the STATS KV namespace. */
(function () {
  var ls, ss;
  try { ls = window.localStorage; ss = window.sessionStorage; } catch (e) { return; }
  try { if (/^\/admin/.test(location.pathname) || ls.getItem('rd_owner') === '1') return; } catch (e) { return; }
  if (window.rdAuto || navigator.webdriver) return;          // automated browsers and test checks, not real visitors
  if (window.rdEngage) return;
  window.rdEngage = 1;

  var now = Date.now(), S = null;
  try { S = JSON.parse(ss.getItem('rd_eng') || 'null'); } catch (e) {}
  if (!S || !S.id || now - (S.lt || 0) > 30 * 60e3) {           // a new visit after 30 minutes away
    var h = '', q = location.search, p0 = location.pathname;
    try { h = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
    var src = /[?&](utm_source=meta\b|fbclid=)/.test(q) ? 'Meta ad'
      : /^\/instagram/.test(p0) || /instagram\.com$/.test(h) ? 'Instagram'
      : /^\/facebook/.test(p0) || /(facebook\.com|fb\.com|fb\.me)$/.test(h) ? 'Facebook'
      : /(^|\.)google\./.test(h) ? 'Google'
      : /bing\.com$/.test(h) ? 'Bing'
      : /whatsapp|wa\.me$/.test(h) ? 'WhatsApp'
      : /linkedin\.com$|lnkd\.in$/.test(h) ? 'LinkedIn'
      : (!h || /redesigndxb\.com$/.test(h)) ? 'Direct' : h.slice(0, 30);
    var seen = false, first = false;
    try { seen = !!ls.getItem('rd_seen'); first = ss.getItem('rd_first') === '1'; } catch (e) {}
    S = {
      id: Math.random().toString(36).slice(2, 10) + now.toString(36),
      st: Math.floor(now / 1000),
      d: new Date(now + 4 * 36e5).toISOString().slice(0, 10),   // Dubai date the visit started
      s: src, r: seen && !first ? 1 : 0,
      t: 0, n: 0, p: [], g: [], o: 0, j: 0, lt: now
    };
  }

  var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1');
  if (/^\/(instagram|facebook)$/.test(path)) path = '/';
  S.n++;
  var last = S.p[S.p.length - 1];
  var cur = last && last[0] === path ? last : null;
  if (!cur && S.p.length < 15) { cur = [path, 0]; S.p.push(cur); }

  var save = function () { S.lt = Date.now(); try { ss.setItem('rd_eng', JSON.stringify(S)); } catch (e) {} };
  var sent = '';
  var send = function () {
    var body = JSON.stringify({ id: S.id, st: S.st, d: S.d, s: S.s, r: S.r, t: S.t, n: S.n, p: S.p, g: S.g, o: S.o, j: S.j });
    if (body === sent) return;
    sent = body;
    try { navigator.sendBeacon('/api/engage', body); } catch (e) {}
  };
  save();

  /* active time, one second at a time */
  var input = Date.now(), since = 0;
  var poke = function (e) {
    if (e && e.type === 'scroll' && e.target !== document) return;   // the gallery moves by itself: that is not the visitor
    input = Date.now();
  };
  ['scroll', 'mousemove', 'touchstart', 'keydown', 'click', 'wheel'].forEach(function (ev) {
    addEventListener(ev, poke, { passive: true, capture: true });
  });
  setInterval(function () {
    if (document.hidden || Date.now() - input > 120e3) return;
    S.t++; if (cur) cur[1]++;
    save();
    if (++since >= 60) { since = 0; send(); }
  }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { save(); send(); } else poke(); });
  addEventListener('pagehide', function () { save(); send(); });
  setTimeout(send, 3000);

  /* gallery: opened, photos viewed, and whether the projects / gallery section was seen */
  var watch = function () {
    var lb = document.getElementById('lb'), img = document.getElementById('lbI');
    if (lb && window.MutationObserver) {
      var wasOpen = lb.hasAttribute('open');
      new MutationObserver(function () {
        var open = lb.hasAttribute('open');
        if (open && !wasOpen) { S.o++; save(); }
        wasOpen = open;
      }).observe(lb, { attributes: true, attributeFilter: ['open'] });
    }
    if (img && window.MutationObserver) {
      new MutationObserver(function () {
        var m = /img\/([\w-]+?)(?:-s)?\.(?:jpe?g|png|webp)/i.exec(img.getAttribute('src') || '');
        if (m && S.g.indexOf(m[1]) < 0 && S.g.length < 40) { S.g.push(m[1]); save(); }
      }).observe(img, { attributes: true, attributeFilter: ['src'] });
    }
    var sec = document.getElementById('projects') || document.querySelector('.sp-gal');
    if (sec && window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { S.j = 1; save(); io.disconnect(); } });
      }, { threshold: 0.25 });
      io.observe(sec);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
