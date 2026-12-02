# Tapi website

Static marketing site for Tapi, the AI travel concierge for Nigeria. Plain HTML, CSS and JavaScript. No build step.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel choose **Add New > Project**, import the repository, set **Framework Preset** to **Other**, leave the build command and output directory empty, and deploy.
3. Add your domain `tapitravels.com` under **Settings > Domains**.
4. Edit `assets/js/config.js` (see below), commit, and Vercel redeploys.

`vercel.json` turns on clean URLs (`/pricing` instead of `/pricing.html`), sets the security headers and sets caching.

## Home page

## Try page and demo

`/try` embeds the interactive app demo (`demo/app.html`, styled by `assets/css/demo.css`, scripted by `assets/js/demo.js`) in an iframe, beside a list of its screens (`assets/css/try.css`, `assets/js/try.js`). It runs on sample data. `vercel.json` lets only `/demo/*` be framed (by this site) and allows the two hero videos; everything else keeps the strict headers. To change demo content, edit the data at the top of `assets/js/demo.js`.

## Look

No gradients or glow: flat paper and ink, with a flight route (ABV to LOS) as the one recurring graphic: the dotted arc on the home hero, the label above each page title, and the boarding pass that closes each marketing page.

Every page loads `assets/css/premium.css` and `assets/js/premium.js`, which add the page headers, the entrance motion and the boarding-pass closing section on the marketing pages. The home page also loads `assets/css/home.css` and `assets/js/home.js` for the TAPI hero and the status ticker.

- **Hero:** the word TAPI sits over a pill-shaped window that opens from a hairline onto a looping sky video. The design is adapted from the free "Wild Pil" design on MotionSites.
- **Videos:** the hero sky and the closing band at the bottom are hosted on the MotionSites CDN; the URLs are in `index.html`. To use your own footage, replace the `<source src>` in `.pill` (and the host in the `media-src` rule of `vercel.json`). Short, muted, loopable MP4s of 3 to 6 MB work best.
- If a video fails to load, a CSS sky gradient shows instead. With JavaScript off or reduced motion on, the page shows its finished state with nothing hidden.

Copy changed on the home page, so run `npm run strings` and then `npm run translate` to refresh the locale files.

`.claude/skills/` holds the MotionSites and humanizer skills used to build the site. `.vercelignore` keeps that folder out of the deploy.

## Settings: `assets/js/config.js`

| Setting | What it does |
|---|---|
| `appUrl` | Where the Tapi web app lives. **Sign in** and **Get started** send people here. Change it from the placeholder `https://app.tapitravels.com/`. |
| `inlineAuth` | `false` (default): the account pages hand people to the app's own sign-in and sign-up. `true`: sign-in and sign-up run on this site and redirect to the app. Use `true` only when the Tapi API (`/v1/account/*`) is on the same origin as this site, because the session is stored in this origin's `sessionStorage`. |
| `apiBase` | API address for inline auth. Empty means the same origin. If you set another origin you must also allow it in `connect-src` in `vercel.json` and enable CORS on the API. |
| `whatsapp` | Your WhatsApp number, digits only with country code. Empty hides the WhatsApp buttons. |
| `liveTranslate`, `translateApi` | Turns the on-demand translation fallback on or off. |

## Languages

The header toggle offers English (default), Hausa, Igbo, Yorùbá, Français, العربية, 中文, Русский and Deutsch. Arabic switches the layout right to left. The choice is remembered, and `?lang=fr` in a link sets it.

English text lives in the HTML. Each language has a file in `assets/locales/` that maps an English string to its translation. Anything missing stays English until it is filled in one of two ways:

1. **Pre-fill (recommended).** On your own machine, with Node 18 or newer:
   ```
   npm run strings                                   # lists every English string in assets/locales/source.json
   GOOGLE_TRANSLATE_API_KEY=your_key npm run translate
   ```
   This writes the missing translations into the locale files. Hand-written entries are never overwritten. Commit the result. Run both commands again whenever you change copy.
2. **On demand.** Set `GOOGLE_TRANSLATE_API_KEY` in Vercel under **Settings > Environment Variables**. `api/translate.js` then translates any missing string when a visitor switches language, and the visitor's browser remembers the result. Restrict the key to the Cloud Translation API and set a quota alert in Google Cloud.

Machine translation is a starting point. Have native speakers review Hausa, Igbo and Yoruba before launch.

Search engines only see the English pages. To rank in other languages you would need separate pages per language (for example `/fr/`) with `hreflang` tags.

## Contact and demo forms

They open the visitor's email app with the message ready, addressed to `hello@tapitravels.com`. No server stores them. To collect them on a server, point the two forms at a form service or your own endpoint.

## Structure

```
index.html, pricing.html, ...      one HTML file per page
solutions/                         solutions pages
assets/css/site.css                all styles
assets/js/                         config, site, forms, i18n, fx (animation and chart)
assets/img/                        WebP images and the social share image
assets/locales/                    translation files
api/translate.js                   optional translation function
scripts/                           string extraction and translation scripts
vercel.json                        headers, caching, clean URLs
robots.txt, sitemap.xml, llms.txt  search and AI-search files
```

## Before launch

- Replace `appUrl` with the real app address.
- Move hello@tapitravels.com, Instagram and X handles if they differ.
- Terms, Privacy and Refunds are drafts with blanks. Have a lawyer complete them.
- Add `integrity` and `crossorigin` hashes to the two CDN scripts (Anime.js, ECharts) in `assets/js/fx.js`, or host them yourself.
- Check the site in Google Search Console and submit `sitemap.xml`.

## Early-access sign-up

`/sign-up` is a four-step flow (who you are, contact details, what you need, review and consent). It posts JSON to `api/waitlist.js`, which validates it and forwards it to the URL in the Vercel environment variable `WAITLIST_WEBHOOK_URL`. Use these details for first onboarding when Tapi goes live. Without the variable the function answers 503 and the page opens an email draft to hello@tapitravels.com instead, so no sign-up is lost.

A simple webhook is a Google Apps Script web app (deploy as "Anyone") bound to a Sheet:

```js
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  SpreadsheetApp.getActiveSheet().appendRow([d.receivedAt, d.role, d.name, d.email, d.whatsapp, d.city, d.company, d.interests.join(', '), d.lang]);
  return ContentService.createTextOutput('ok');
}
```

"Get started" links point to `/sign-up` while `appLive: false` in `assets/js/config.js`. Set it to `true` when the app is live and they go to the app instead. `/book-a-demo` redirects to `/try`.
