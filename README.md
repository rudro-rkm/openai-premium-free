# OpenAI Premium guide — free OpenAI Plus month

A fast, dependency-free landing page in the spirit of the reference site, built around the **real 30-day free trial of OpenAI's Plus plan** (what many people search for as "free OpenAI Premium"). No build step, no framework, no tracking.

It has the same funnel shape as the reference:

1. Visitor pastes a link to one of your X posts.
2. Visitor likes that post on X.
3. Visitor follows you on X.
4. The page unlocks the official OpenAI trial link and shows step-by-step claim instructions.

The hero art is pure CSS/HTML/JS (animated sample chat, sticker, floating chips, equalizer bars) and the unlock confetti is a tiny canvas script.

## About the offer (checked December 26, 2026)

- **Official trial link:** <https://chatgpt.com/explore/plus?promo_campaign=plus-1-month-free>
- Signed out, that page currently shows **"Free 30-day trial"**, the Plus plan, and a **Claim free offer** button.
- **It is a targeted offer, not a universal free month.** After signing in, OpenAI decides whether an account is eligible. Eligible accounts usually must have never had Plus before. If the page shows the regular price, the account isn't eligible and shouldn't pay.
- **A valid payment card is required** to start the trial, even though the first month costs $0.
- **It auto-renews at the regular Plus price.** In the US that is **$20/month**; local price and tax vary. Cancel at least 24 hours before renewal if you only want the free month (Settings → Subscription on the web).
- **There is no individual plan called "OpenAI Premium."** The page uses that phrase as the search hook, then explains that the actual plan is OpenAI Plus. If OpenAI ends the promotion, the link may show the regular price or no trial — update the copy or switch `OFFER_URL` back to `https://chatgpt.com/`.

The page also tells visitors that OpenAI's free plan is still $0 and needs no card if they aren't eligible.

> **Naming note:** The site copy uses "OpenAI" throughout rather than the ChatGPT brand. On OpenAI's own pages the Plus plan is labelled "ChatGPT Plus", so the claim instructions say "the Plus plan card" — that way visitors can match it on the official page without the site showing a different brand name.

## Files

```
index.html          Markup, copy, perks, meta tags (source version)
styles.css          All layout, effects and responsive rules
app.js              Config + unlock flow + hero demo + confetti
assets/fonts.css    Bricolage Grotesque, Manrope, Instrument Serif (embedded woff2)
favicon.svg         Gradient sparkle favicon
og.png              1200×630 social share image
robots.txt          Allow all crawlers
build.js            Bundles everything into standalone.html
standalone.html     Generated single-file version (CSS, JS, fonts and favicon inlined)
```

## Run it locally

Just open `index.html` in a browser — fonts are embedded, so it works from `file://`.

Or serve the folder:

```bash
python3 -m http.server 8080
# http://localhost:8080/
```

## One-file version

If your host only takes a single HTML document (or you just want to send someone one file), use `standalone.html`. It contains the CSS, JS, fonts and favicon inline and works offline.

After editing the source files, rebuild it with:

```bash
node build.js
```

## Make it yours

Open `app.js` and edit the config block at the very top:

```js
var CONFIG = {
  HANDLE: "rudro_rkm",                 // your X handle, without the @
  POST_ID: "",                         // optional fixed post ID for the Like step
  OFFER_URL: "https://chatgpt.com/explore/plus?promo_campaign=plus-1-month-free", // unlocked link
  WAIT_MS: 5000                        // ms visitor must stay on X before returning
};
```

- `HANDLE` updates the header chip, all step hints, the follow button, footer credit and the URL validation rule automatically. It is pre-set to `@rudro_rkm` (`https://x.com/rudro_rkm`).
- `POST_ID` is optional. Leave it blank to like whichever post the visitor pasted. Set it to a numeric post ID if you want every visitor to like one specific post.
- `OFFER_URL` is the official trial link. It also fills the button, the copy row, and the visible host text on the page.
- `WAIT_MS` is how long the visitor needs to stay away before coming back counts as complete.

The claim instructions and "Good to know" fine print live in the final-step markup in `app.js`. Most other copy lives directly in `index.html` (headline, tags, stat strip, perks, trust row, footer). Colors and the main gradient are CSS variables at the top of `styles.css`.

## How the unlock works

- Progress (`k`, pasted URL, post ID) is saved in `localStorage` under `openai_free_guide_v1:<handle>`, so a refresh keeps the visitor on their step.
- The Like and Follow steps open X in a new tab. When the visitor comes back after at least `WAIT_MS`, the page advances. A small `pointerdown` / fallback timer handles browsers where the opener tab does not fire a normal blur/visibility event.
- **This is a client-side engagement flow, not verification.** It cannot prove a like or follow actually happened — anyone with dev tools can bypass it. If you need real verification, that requires the X API and a backend.
- "Start over" resets the saved state.

## Deploying

Upload the whole folder to any static host (Netlify Drop, Cloudflare Pages, GitHub Pages, Vercel, etc.). No environment variables or server code are needed.

After you have a live domain, update the social tags in `index.html` to absolute URLs:

```html
<meta property="og:url" content="https://your-domain.example/">
<meta property="og:image" content="https://your-domain.example/og.png">
<meta name="twitter:image" content="https://your-domain.example/og.png">
```

Some scrapers resolve relative `og:image` paths, but absolute URLs are the reliable choice.

## Notes before publishing

- **Re-check the trial page before a big campaign.** Targeted promotions can end or change at any time. Open <https://chatgpt.com/explore/plus?promo_campaign=plus-1-month-free> in a normal browser: if it no longer shows "Free 30-day trial" / "Claim free offer", update the headline, stats, instructions and fine print.
- Keep the eligibility, card-required and auto-renewal disclosures visible. Don't promise that every visitor will get the free month.
- If you change `OFFER_URL` to a non-OpenAI destination, update the "Official", "OpenAI Premium", "Free for 30 days" and "No login on this page" claims so they stay accurate.
- Keep the independence disclaimer in the footer (not affiliated with or endorsed by OpenAI).
- The page does not collect emails, passwords or card details, and sends visitors only to `chatgpt.com`.
