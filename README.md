# Re Design Interiors — redesigndxb.com

Source for the Re Design Interiors website, deployed automatically by Cloudflare Pages on every commit to `main`.

- `index.html` — page structure and text
- `site.css` — styles
- `site.js` — slideshow, projects, gallery, FAQ and contact form
- `estimate.html` — Instant Fit-out Estimate (rates in the `RATES` block)
- `admin/` — private admin dashboard (protected by Cloudflare Access, owner email only)
- `functions/admin/api/stats.js` — visitor stats for the admin page (needs the `CF_API_TOKEN` secret)
- `img/` — photos, hero images and logos
