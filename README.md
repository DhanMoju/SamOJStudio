# Sam OJ Studio — website

Static site (plain HTML, CSS and JS). No build step.

```
public/
  index.html            Home (showreel + selected work)
  work/index.html       All work (filters, grid / index)
  work/<project>.html   One page per project
  about/index.html      About Sam
  book/index.html       3-step booking form (Web3Forms)
  assets/css/site.css   All styles, day + night themes
  assets/js/site.js     Theme toggle, menu, filters, booking
  img/                  Photos as WebP in 800 / 1600 / 2400 px + logos
  video/                Put the showreel here (see below)
  _headers              Long cache for images and video
```

## Deploy on Cloudflare
**Workers (like mfyconsult):** Workers & Pages → Create → Import a repository → pick this repo.
Build command: leave empty. Deploy command: `npx wrangler deploy` (uses `wrangler.jsonc`).

**Or Pages:** Create → Pages → Connect to Git → this repo.
Framework preset: None. Build command: empty. Build output directory: `public`.

## To finish
- **Booking form:** get a free access key at web3forms.com (use Sam's email) and paste it in
  `public/book/index.html` in place of `YOUR_WEB3FORMS_ACCESS_KEY`. Until then the form only shows the thank-you screen.
- **Showreel:** export `showreel-1080.mp4` (16:9, H.264, no audio, 20–30 s, ~2.5 Mbps ≈ 6–9 MB)
  and optionally `showreel-vertical.mp4` (9:16 for phones). Put both in `public/video/`.
- **Placeholders:** search the project for `[` to find `[EMAIL]`, `[NUMBER]`, `[HANDLE]`, `[PRICE]`, `[CLIENT]` etc.
- **New photos:** export WebP at 800, 1600 and 2400 px wide, name them `<name>-800.webp` etc. and add to `public/img/`.
