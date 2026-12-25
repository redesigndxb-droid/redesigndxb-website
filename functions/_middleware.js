// Runs before every page on redesigndxb.com.
// 1) Adds /count.js (visitor stats) to every page.
// 2) Keeps the footer "Services" list and the "More services" cards on every page up to date from SERVICES below.
// 3) Serves the service pages listed in PAGES below (pages not stored as .html files).
// 4) Adds /snow.js (winter snow) to the homepage and /reimagine until 10 January 2027. To stop it sooner, set SNOW to false.

import { needsOwnCookie, OWN_COOKIE } from './_own.js';
import { secure } from './_secure.js';
import { isAutomated } from './_auto.js';

const SITE = 'https://redesigndxb.com';
const SNOW = true;
const SNOW_ENDS = Date.parse('2027-01-11T00:00:00+04:00');   // same date as in snow.js

// Every service page, in the order shown in the footer. To add a page: add it here (and in PAGES if it has no .html file) and in sitemap.xml.
const SERVICES = [
  ['interior-design-dubai', 'Interior design', 'Homes, villas and offices, designed in 3D'],
  ['bedroom-interior-design-dubai', 'Bedroom interiors', 'Master bedrooms, wardrobes and headboards'],
  ['kitchen-interior-design-dubai', 'Kitchen interiors', 'Custom kitchens, islands and tall units'],
  ['tv-wall-design-dubai', 'TV wall design', 'Feature walls with storage and lighting'],
  ['fit-out-company-dubai', 'Fit-out', 'Turnkey fit-out from shell to handover'],
  ['joinery-dubai', 'Joinery', 'Bespoke joinery from our Dubai workshop'],
  ['bespoke-furniture-dubai', 'Bespoke furniture', 'Custom furniture from our Dubai workshop'],
  ['exhibition-stand-design-dubai', 'Exhibition stands', 'Custom stands designed and built in-house'],
  ['exhibition-production-dubai', 'Exhibition production', 'Stand fabrication to your design or ours'],
  ['event-design-dubai', 'Events', 'Stages, activations and brand events'],
  ['event-production-dubai', 'Event production', 'Sets, stages and structures built in-house'],
  ['party-decoration-dubai', 'Party decor', 'Themed party decor, designed and set up'],
  ['theme-birthday-decoration-dubai', 'Birthday decor', 'Custom birthday themes for kids and adults'],
];

const STEPS = [
  ['Brief &amp; site visit', 'We meet, measure and understand your goals, budget and timeline. Free in Dubai.'],
  ['Design &amp; 3D', 'Concept, layouts and photoreal 3D, with an itemised quotation.'],
  ['Build', 'Approvals, fabrication in our workshop and work on site, with quality checks.'],
  ['Handover', 'Snagging, cleaning and styling, on time and on budget.'],
];

const PAGES = {
  'bedroom-interior-design-dubai': {
    nav: 'Bedroom interiors',
    title: 'Bedroom Interior Design in Dubai | Master Bedrooms &amp; Wardrobes | Re Design Interiors',
    desc: "Bedroom interior design in Dubai: master bedrooms, kids' rooms and guest rooms with panelled headboard walls, wardrobes, lighting and furniture, shown in photoreal 3D and built by Re Design Interiors.",
    kick: 'Bedroom interiors · Dubai', h1: 'Bedroom interior design <em>in Dubai.</em>',
    hero_p: 'Master bedrooms, kids\' rooms and guest rooms: layout, headboard walls, wardrobes and lighting, shown in photoreal 3D and built by our own team.',
    hero_img: 'hero-bedroom.jpg', hero_alt: 'Master bedroom with walnut panelled headboard wall and warm lighting',
    intro_h: 'A bedroom that feels <em>like a retreat.</em>',
    intro: ['The bedroom is the most personal room in the home. We design it around how you rest: the layout, the headboard wall, storage, lighting and the materials you touch every day.',
            'You see the full room in photoreal 3D before work starts, and our own workshop makes the headboards, wardrobes and bedside units so every detail fits.'],
    inc: [['Layout &amp; space planning', 'Bed, storage and seating placed to make the room work.'],
          ['Headboard feature walls', 'Panelled, upholstered-look or fluted walls behind the bed.'],
          ['Wardrobes &amp; walk-ins', 'Built-in wardrobes and dressing rooms made to measure.'],
          ['Lighting design', 'Ambient, bedside and cove lighting planned with the layout.'],
          ['Bedside &amp; dressing units', 'Bedside tables, dressing tables and vanity units.'],
          ['Curtains &amp; styling', 'Curtains, blinds, rugs and soft furnishing to finish the room.'],
          ["Kids' &amp; guest rooms", 'Rooms that grow with children and welcome guests.'],
          ['Photoreal 3D', 'See the finished room before anything is ordered.']],
    gal: [['hero-bedroom.jpg', 'Master bedroom with panelled headboard wall'], ['about-living.jpg', 'Sunlit double-height living room'], ['hero-living.jpg', 'Living room with travertine and oak']],
    sectors: "Master bedrooms · Kids' rooms · Guest rooms · Walk-in closets · Villas &amp; apartments",
    faq: [['Can you redesign just one bedroom?', 'Yes. We design single rooms as well as complete homes.'],
          ['Do you make the wardrobes and headboard wall?', 'Yes. They are made in our own workshop in Dubai and installed by our team.'],
          ['Will I see the design before work starts?', 'Always. The room is shown in photoreal 3D and signed off by you before anything is ordered.'],
          ['How long does a bedroom take?', 'It depends on the scope. You get a clear timeline with the quotation, including joinery production.']],
  },
  'kitchen-interior-design-dubai': {
    nav: 'Kitchen interiors',
    title: 'Kitchen Interior Design in Dubai | Custom Kitchens &amp; Islands | Re Design Interiors',
    desc: 'Kitchen interior design in Dubai: layouts, custom cabinets, islands, stone worktops, tall units and lighting, designed in photoreal 3D and made in our own Dubai workshop by Re Design Interiors.',
    kick: 'Kitchen interiors · Dubai', h1: 'Kitchen interior design <em>in Dubai.</em>',
    hero_p: 'Layouts, custom cabinets, islands, stone worktops and lighting, designed around how you cook and made in our own Dubai workshop.',
    hero_img: 'hero-kitchen.jpg', hero_alt: 'Kitchen with marble waterfall island and walnut tall units',
    intro_h: 'Designed for cooking, <em>built to last.</em>',
    intro: ['A good kitchen starts with how you cook and how your family uses the space. We plan the layout, storage and workflow first, then the look: cabinet finishes, stone, handles and lighting.',
            'Cabinets, islands and tall units are made in our own Dubai workshop and installed by our team, so everything fits the room exactly.'],
    inc: [['Layout &amp; workflow', 'Cooking, prep and storage zones planned around you.'],
          ['Custom cabinets', 'Base, wall and tall units in the finish you choose.'],
          ['Kitchen islands', 'Islands with storage, seating and waterfall ends.'],
          ['Worktops &amp; splashbacks', 'Marble, quartz and porcelain worktops and splashbacks.'],
          ['Tall units &amp; pantry', 'Pull-out pantries and full-height storage walls.'],
          ['Appliance integration', 'Built-in appliances planned into the design.'],
          ['Lighting', 'Task, under-cabinet and pendant lighting.'],
          ['Photoreal 3D', 'See the finished kitchen before production starts.']],
    gal: [['hero-kitchen.jpg', 'Kitchen with marble waterfall island'], ['hero-living.jpg', 'Open-plan living room'], ['about-living.jpg', 'Sunlit double-height living room']],
    sectors: 'Villa kitchens · Apartment kitchens · Open-plan kitchens · Pantries · Show kitchens',
    faq: [['Do you make the kitchen cabinets yourselves?', 'Yes. Cabinets, islands and tall units are made in our own workshop in Dubai.'],
          ['Can you design around my appliances?', 'Yes. Send us the appliance models and we plan the cabinets around them.'],
          ['Can you redo only the kitchen?', 'Yes. We take on single-room projects as well as complete homes.'],
          ['Will I see the kitchen in 3D first?', 'Yes. You approve the photoreal 3D before production starts.']],
  },
  'tv-wall-design-dubai': {
    nav: 'TV wall design',
    title: 'TV Wall Design in Dubai | TV Units &amp; Feature Walls | Re Design Interiors',
    desc: 'TV wall design in Dubai: feature walls with panelling, fluted timber, stone-look finishes, storage, hidden cables and lighting, designed in 3D and made in our own Dubai workshop by Re Design Interiors.',
    kick: 'TV wall design · Dubai', h1: 'TV wall design, <em>made to measure.</em>',
    hero_p: 'Feature TV walls with panelling, storage, shelves and lighting built in and the cables hidden, made in our own Dubai workshop.',
    hero_img: null, hero_alt: '',
    intro_h: 'The wall everyone <em>looks at.</em>',
    intro: ['The TV wall is the focal point of a living room, majlis or bedroom. We design it as a feature: panelling, fluted timber, stone-look or lacquer finishes, with storage, shelves and lighting built in.',
            'Every TV wall is shown in 3D, made to measure in our Dubai workshop and installed by our team, with cable routes planned so no wires show.'],
    inc: [['Feature wall design', 'A wall designed around your room, screen size and style.'],
          ['Wall panelling', 'Timber, veneer, fluted and slatted panels.'],
          ['TV units &amp; storage', 'Floating or full-height units with closed storage.'],
          ['Shelves &amp; niches', 'Display shelves and lit niches for decor.'],
          ['Hidden cables', 'Cable routes and access panels planned into the wall.'],
          ['LED &amp; cove lighting', 'Soft lighting that frames the screen.'],
          ['Bedroom &amp; majlis walls', 'Matching TV walls for bedrooms and majlis.'],
          ['Made &amp; installed', 'Produced in our workshop and installed by our team.']],
    gal: [['work-11.jpg', 'Timber slat feature wall'], ['work-14.jpg', 'Walnut wall panelling'], ['hero-bedroom.jpg', 'Panelled feature wall in a bedroom']],
    sectors: 'Living rooms · Majlis · Bedrooms · Home cinemas · Offices',
    faq: [['Can you hide the TV cables?', 'Yes. We plan cable routes and access panels into the design so no wires show.'],
          ['What finishes can I choose?', 'Timber, veneer, fluted panels, lacquer and stone-look finishes, with LED lighting.'],
          ['Can you make a TV wall for a bedroom?', 'Yes. We design TV walls for living rooms, bedrooms, majlis and offices.'],
          ['Will I see the design before it is made?', 'Yes. Every TV wall is shown in 3D for your approval before production.']],
  },
  'exhibition-production-dubai': {
    nav: 'Exhibition production',
    title: 'Exhibition Stand Production &amp; Fabrication in Dubai | Re Design Interiors',
    desc: 'Exhibition stand production and fabrication in Dubai: custom stands, joinery, finishes, graphics and installation for agencies and brands, built in our own UAE workshop to your design or ours.',
    kick: 'Exhibition production · Dubai', h1: 'Exhibition production <em>in Dubai.</em>',
    hero_p: 'Custom stand fabrication, joinery, finishes and installation for agencies and brands, built in our own Dubai workshop to your design or ours.',
    hero_img: 'work-19.jpg', hero_alt: 'Display wall with brass arches and lacquered shelving',
    intro_h: 'Your design, <em>built to the millimetre.</em>',
    intro: ['Many stands are designed by one company and built by another. We take your stand design, develop the shop drawings and fabricate every wall, counter and display in our Dubai workshop.',
            'Our production team handles finishes, graphics and lighting, then installs on site before the show opens and dismantles after it closes.'],
    inc: [['Shop drawings', 'Detailed production drawings from your design.'],
          ['Custom fabrication', 'Walls, structures and platforms built in our workshop.'],
          ['Joinery &amp; finishes', 'Lacquer, veneer, laminate and paint finishes.'],
          ['Counters &amp; displays', 'Reception counters, product displays and kiosks.'],
          ['Graphics &amp; lighting', 'Brand graphics and stand lighting integrated in the build.'],
          ['Flooring &amp; platforms', 'Raised floors and platforms for your stand.'],
          ['On-site installation', 'Our team builds the stand at the venue.'],
          ['Dismantle &amp; removal', 'Everything removed after the show closes.']],
    gal: [['work-19.jpg', 'Display wall with brass arches'], ['work-12.jpg', 'Outdoor brand stand with pergola'], ['work-05.jpg', 'Counter and brand display'], ['work-04.jpg', 'Lacquered retail display shelving'], ['work-01.jpg', 'Product display shelving'], ['work-07.jpg', 'Brand activation with lounge seating']],
    sectors: 'Exhibition agencies · Brands · Pavilions · Trade shows · Product launches',
    faq: [['Can you build a stand designed by another agency?', 'Yes. Send us the design or 3D and we prepare shop drawings, confirm finishes and build it.'],
          ['Do you also design stands?', 'Yes. We can build from your design, or design and build the stand together.'],
          ['Where are the stands made?', 'In our own workshop in Dubai, by our joinery, finishing and installation team.'],
          ['Do you install and dismantle?', 'Yes. We install before the show opens and remove everything after it closes.']],
  },
  'event-production-dubai': {
    nav: 'Event production',
    title: 'Event Production Company in Dubai | Stages, Sets &amp; Fabrication | Re Design Interiors',
    desc: 'Event production in Dubai: stage and set fabrication, branded structures, kiosks, backdrops, event furniture and installation, built in our own UAE workshop and delivered on time by Re Design Interiors.',
    kick: 'Event production · Dubai', h1: 'Event production in Dubai, <em>built in our own workshop.</em>',
    hero_p: 'Stages, sets, branded structures and event furniture, built to your design or ours and installed on time by our own team.',
    hero_img: 'work-12.jpg', hero_alt: 'Branded event pavilion with timber pergola and umbrellas',
    intro_h: 'From drawings <em>to show night.</em>',
    intro: ['Agencies, brands and organisers come to us when a design needs to be built properly and on time. We take your concept or ours, develop the production drawings, fabricate in our Dubai workshop and install on site.',
            'With joinery, finishing, branding and installation under one roof, there are fewer handovers and one team responsible for the result.'],
    inc: [['Production drawings', 'Detailed drawings developed from the event design.'],
          ['Stage &amp; set fabrication', 'Stages, sets and backdrops built in our workshop.'],
          ['Branded structures', 'Pavilions, arches, walls and photo spots.'],
          ['Kiosks &amp; counters', 'Bars, reception counters and brand kiosks.'],
          ['Event furniture', 'Custom seating, tables and display pieces.'],
          ['Branding &amp; signage', 'Graphics and signage applied to the build.'],
          ['Installation', 'Our team installs everything on site before the event.'],
          ['Dismantle &amp; removal', 'Everything removed after the event.']],
    gal: [['work-12.jpg', 'Branded event pavilion'], ['work-07.jpg', 'Outdoor activation with lounge'], ['work-10.jpg', 'Event lounge and seating']],
    sectors: 'Event agencies · Brands · Product launches · Corporate events · Festivals · Activations',
    faq: [['Do you work with event agencies?', 'Yes. We build for agencies and organisers from their designs, or design and build the full set-up ourselves.'],
          ['Can you build from our design?', 'Yes. Send us your design or 3D and we will prepare production drawings, confirm finishes and build it.'],
          ['Where is everything made?', 'In our own workshop in Dubai, by our joinery, finishing and installation team.'],
          ['Do you handle installation and dismantle?', 'Yes. We install on site before the event and remove everything afterwards.']],
  },
};

const esc = s => String(s).replace(/&(?!(?:amp|lt|gt|quot|#x27);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

// Pages left out of the footer list (still live and shown in the "More services" cards).
const FOOTER_HIDE = new Set(['bedroom-interior-design-dubai', 'kitchen-interior-design-dubai', 'tv-wall-design-dubai', 'exhibition-stand-design-dubai', 'event-design-dubai', 'party-decoration-dubai', 'theme-birthday-decoration-dubai']);

function footerList() {
  return SERVICES.filter(([s]) => !FOOTER_HIDE.has(s)).map(([s, n]) => `<li><a href="/${s}">${n}</a></li>`).join('');
}
function moreCards(current) {
  return SERVICES.filter(([s]) => s !== current).map(([s, n, d]) => `<a href="/${s}"><b>${n}</b><span>${d}</span></a>`).join('');
}

function renderPage(slug, p) {
  const url = `${SITE}/${slug}`;
  const img = p.hero_img || '36.jpg';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Service', name: plain(p.h1).replace(/\.$/, ''), serviceType: plain(p.nav), description: plain(p.desc), url, image: `${SITE}/img/${img}`,
      areaServed: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah'],
      provider: { '@type': 'HomeAndConstructionBusiness', name: 'Re Design Interiors', url: SITE + '/', telephone: '+971506588157', email: 'info@redesigndxb.com', address: { '@type': 'PostalAddress', addressLocality: 'Dubai', addressCountry: 'AE' } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: plain(p.nav), item: url }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) },
  ];
  const hero = p.hero_img ? `<img src="/img/${p.hero_img}" alt="${esc(p.hero_alt)}" fetchpriority="high">` : '';
  const gal = p.gal.length ? `<section class="band"><div class="wrap">
  <div class="shead"><div><span class="kick">Our work</span><h2>Recent <em>projects.</em></h2></div><p class="lead">A selection of spaces we have designed and built across the UAE.</p></div>
  <div class="sp-gal">${p.gal.map(([f, c]) => `<figure><img src="/img/${f}" alt="${esc(c)} by Re Design Interiors, Dubai" loading="lazy"><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
</div></section>

` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Re Design Interiors">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/img/${img}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Saira:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css?v=20261212a">
<link rel="stylesheet" href="/svc.css?v=2">
<script src="/pixel.js?v=1" async></script>
</head>
<body>

<header class="nav solid" id="hdr"><div class="in">
  <a class="brand" href="/" aria-label="Re Design Interiors home"><img class="logo-r" src="/img/logo-red.svg" alt="re design interiors"><img class="logo-w" src="/img/logo-white.svg" alt="re design interiors"></a>
  <nav id="nav"><a href="/#about">About</a><a href="/#services">Services</a><a href="/estimate">Instant estimate</a><a href="/#projects">Projects</a><a href="#contact">Contact</a></nav>
  <a class="tel" href="tel:+971506588157">+971 50 658 8157</a>
  <a class="btn solid" href="#contact">Get a quote</a>
  <button class="menu" id="menu" aria-label="Open menu" aria-expanded="false"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7h18M3 12h18M3 17h18"/></svg></button>
</div></header>

<section class="sp-hero${p.hero_img ? '' : ' plain'}" aria-label="Introduction">
  ${hero}
  <div class="txt">
    <span class="crumb"><a href="/">Home</a> / ${p.nav}</span>
    <h1>${p.h1}</h1>
    <p>${esc(p.hero_p)}</p>
    <div class="ctas"><a class="btn solid" href="#contact">Get a free consultation</a><a class="btn" href="/estimate">Get an instant estimate</a></div>
  </div>
</section>

<section class="band sp-intro"><div class="wrap"><div class="grid">
  <div><span class="kick">${p.kick}</span><h2>${p.intro_h}</h2></div>
  <div>${p.intro.map(x => `<p class="lead">${esc(x)}</p>`).join('')}<p class="lead" style="margin-top:16px"><b style="color:var(--ink);font-weight:600">We work with:</b> ${p.sectors}</p></div>
</div></div></section>

<section class="band alt"><div class="wrap">
  <div class="shead"><div><span class="kick">What's included</span><h2>Everything you need, <em>in one place.</em></h2></div></div>
  <ul class="inc">${p.inc.map(([t, d]) => `<li><b>${t}</b><span>${esc(d)}</span></li>`).join('')}</ul>
</div></section>

${gal}<section class="band alt"><div class="wrap">
  <div class="shead"><div><span class="kick">How it works</span><h2>Four clear <em>steps.</em></h2></div></div>
  <ol class="sp-steps">${STEPS.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
</div></section>

<section class="band faq"><div class="wrap"><div class="grid">
  <div><span class="kick">FAQ</span><h2>Good questions, <em>straight</em> answers.</h2></div>
  <div>${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></div></section>

<section class="band cta" id="contact"><div class="bg"><img src="/img/36.jpg" alt="" loading="lazy"></div><div class="wrap">
  <h2>Let's talk about <em>your project.</em></h2>
  <p>Call, WhatsApp or email us. The first consultation and site visit in Dubai are free.</p>
  <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center"><a class="btn solid" href="/#contact">Send an enquiry</a><a class="btn" href="tel:+971506588157">Call +971 50 658 8157</a><a class="btn" href="mailto:info@redesigndxb.com">info@redesigndxb.com</a></div>
</div></section>

<section class="band"><div class="wrap">
  <div class="shead"><div><span class="kick">More services</span><h2>Also from <em>Re Design.</em></h2></div></div>
  <div class="more-svc">${moreCards(slug)}</div>
</div></section>

<footer><div class="wrap">
  <div class="fgrid">
    <div><img src="/img/logo-white.svg" alt="re design interiors"><p>15+ years of turnkey interiors, joinery, events and exhibitions across the UAE. We define creativity.</p>
      <div class="soc"><a href="https://www.instagram.com/re_design_dxb/" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/></svg></a><a href="https://www.facebook.com/profile.php?id=61597538002256" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg></a></div></div>
    <div><h4>Explore</h4><ul><li><a href="/">Home</a></li><li><a href="/#about">About</a></li><li><a href="/estimate">Instant estimate</a></li><li><a href="/#projects">Projects</a></li><li><a href="/#faq">FAQ</a></li></ul></div>
    <div><h4>Services</h4><ul>${footerList()}</ul></div>
    <div><h4>Contact</h4><ul><li><a href="tel:+971506588157">+971 50 658 8157</a></li><li><a href="mailto:info@redesigndxb.com">info@redesigndxb.com</a></li><li><a href="/#contact">Dubai, UAE</a></li></ul></div>
  </div>
  <div class="legal"><span>© <span id="yr"></span> Re Design Interiors. All rights reserved.</span><span><a href="/privacy">Privacy policy</a> · redesigndxb.com</span></div>
</div></footer>

<a class="wa" href="https://wa.me/971506588157?text=Hi%20Re%20Design%2C%20I%27d%20like%20to%20discuss%20a%20project." aria-label="Chat on WhatsApp +971 50 658 8157"><span class="wa-t">Chat on WhatsApp</span><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.6 2.1 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg></a>
<script>
document.getElementById('yr').textContent=new Date().getFullYear();
(function(){var n=document.getElementById('nav'),m=document.getElementById('menu');m.onclick=function(){var o=n.classList.toggle('open');m.setAttribute('aria-expanded',o)};n.addEventListener('click',function(ev){if(ev.target.tagName==='A'){n.classList.remove('open');m.setAttribute('aria-expanded',false)}})})();
</script>
</body>
</html>
`;
}

// 4) Adds the security headers from _secure.js to every answer.
export async function onRequest(ctx) {
  return secure(await page(ctx), new URL(ctx.request.url).pathname);
}

async function page({ request, env, next }) {
  const path = new URL(request.url).pathname.replace(/\/+$/, '').replace(/^\//, '').replace(/\.html$/, '');
  let res;
  if (PAGES[path] && (request.method === 'GET' || request.method === 'HEAD')) {
    res = new Response(request.method === 'HEAD' ? null : renderPage(path, PAGES[path]), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' } });
  } else {
    res = await next();
  }
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
  let own = false;
  try { own = await needsOwnCookie(request, env); } catch (e) {}
  const rw = new HTMLRewriter();
  if (SNOW && Date.now() < SNOW_ENDS && ['', 'index', 'reimagine'].includes(path)) {
    rw.on('script[src^="site.js"]', { element(el) { el.setAttribute('src', 'site.js?v=20261225b'); } })
      .on('body', { element(el) { el.append('<script src="/snow.js?v=20261225a" defer></script>', { html: true }); } });
  }
  const out = rw
    .on('head', { element(el) { el.prepend((isAutomated(request) ? '<script>window.rdAuto=1</script>' : '') + '<script src="/count.js"></script>', { html: true }); } })
    .on('div.fgrid > div:nth-child(3) > ul', { element(el) { el.setInnerContent(footerList(), { html: true }); } })
    .on('div.more-svc', { element(el) { el.setInnerContent(moreCards(path), { html: true }); } })
    .transform(res);
  if (!own) return out;
  const marked = new Response(out.body, out);   // the owner's own device: not counted
  marked.headers.append('set-cookie', OWN_COOKIE);
  return marked;
}
