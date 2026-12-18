# FotoVerifai website

The site lives in `website/`. It is plain HTML, CSS and JavaScript: there is no build step, so what is in the folder is what gets served.

The three files next to this README (`FotoVerifai-Pricing.html`, `fotoverifai-hero-visual-claude.html`, `FotoVerifai-illustration.mp4`) are the originals the pricing page, hero visual and illustration video were built from. The site does not load them.

`use-case-original.mp4` is the uncompressed 57 MB original of the "See FotoVerifai in action" video. The site uses the 7.5 MB version in `website/video/use-case.mp4`; the original is kept only as a backup and can be deleted. It is left out of the GitHub repository (see `.gitignore`) because of its size, so it exists only on the computer the site was built on.

## Preview it

```bash
python3 -m http.server 4173 --directory website
```

Then open http://localhost:4173/.

## Publish it

The site is published with GitHub Pages at https://raefeid.github.io/fotoverifai-website/.

Publishing is automatic: every push to the `main` branch that changes something in `website/` republishes the site, usually within a minute or two. The steps are in `.github/workflows/pages.yml`, and each run shows up in the repository's Actions tab, where it can also be started by hand.

The site uses only relative links, so it works from that sub-address as it is. Keep links relative (`css/styles.css`, not `/css/styles.css`) or they will break there.

**Versions.** The site as it stood on 5 December 2026 is kept under the tag `site-2026-12-05` in the GitHub repository (Releases/Tags, or `git checkout site-2026-12-05`). The version after it was brought in on 18 December 2026 from the staging site https://fotoverifaistaging.vercel.app (its files were dated 15 December) by copying the 28 pages, style sheets and scripts that differed; everything else was already identical. That staging site is edited outside this repository, so before changing the site here, check that this folder still matches it, or the two will drift apart.

To host it somewhere else, upload the contents of `website/` as the site root. On Vercel, set the project's Root Directory to `website`; no framework or build command is needed.

## Where things are

| What | Where |
| --- | --- |
| English pages | `website/*.html` |
| Arabic pages (same names) | `website/ar/*.html` |
| Header, footer, menu, scroll animations | `website/js/site.js` (injected on every page) |
| Main styles (every page except pricing) | `website/css/styles.css` |
| Pricing page styles and logic | `website/css/pricing.css`, `website/js/pricing-page.js` |
| Header and footer styles for the pricing page | `website/css/site-chrome.css` |
| Hero animation | `website/css/hero-visual.css`, `website/js/hero-visual.js` |
| "One application. All its documents. One price." demo | `website/css/case-demo.css`, `website/js/case-demo.js` |
| Live demo prototype (`live-demo.html`) | `website/css/live-demo.css`, `website/js/live-demo*.js` |
| Videos and their poster images | `website/video/` |

## Live demo prototype

`website/live-demo.html` (Arabic: `website/ar/live-demo.html`) is a clickable prototype of the planned live demo. It is scripted: no engine is connected, nothing is uploaded or sent, and progress is kept only in the visitor's browser tab. The "Try the live demo" buttons on the home and Our Solution pages and the footer's "Live demo" link (in `site.js`) open it, and the Real estate, Government and Banking cards on the Use Cases page open it on their sector (Telecom still opens the demo on the home page, because the prototype has no Telecom data); the pages carry `noindex`, so search engines skip them.

- **Three levels, one per plan**: Information Extraction (`#/x`), Document Understanding (`#/u`), Transaction Processing & Audit (`#/t`), then a summary (`#/done`). Each level runs a sample, lets the visitor change one thing, then lets them try it.
- **Sample data**: `website/js/live-demo-data.js`. Four sectors (Government, Banking, Real estate, Finance teams), each with one packet of documents, its rules and its planted problems. The sample documents are drawn in HTML from this data, so changing a value there changes the page, the extracted field and the highlight together. Telecom and Insurance are listed as "Coming next" and have no data.
- **Placeholders to replace**: the gallery of trained document types (`GALLERY`, 51 invented entries), the upload privacy sentence, and the API requests shown in Developer view (`api.example.com`).
- **Code**: `live-demo.js` is the shell (level bar, sample-document renderer, guided tour, developer view, summary); `live-demo-x.js` is level 1; `live-demo-ut.js` is levels 2 and 3 and must load last because it starts the app.
- **Presenter mode**: add `?presenter=1` to the address to unlock every step and lift the upload limit (`?presenter=0` turns it off). `?sector=banking` (or `government`, `real-estate`, `finance`) opens a sector directly.
- **Request a demo**: the summary links to `request-demo.html?sector=…`, and `site.js` pre-selects that sector in the form.

## Things to know before editing

- **Every change has two homes.** Each English page has an Arabic twin in `website/ar/`. Edit both.
- **Prices** are written in `website/pricing.html` and `website/ar/pricing.html` as `data-usd-cents="5000"` (the monthly price in US cents). The page works out other currencies and the yearly price from that number, so change it there and nowhere else. The price table in the FAQ uses the same attribute. That table (under "What is the monthly minimum, and what happens if we go over?") states the monthly plan's minimum for each of the three plans: its prices are also marked `data-list-price`, so they stay at the monthly plan's amounts whichever billing option is selected, while still following the currency switch.
- **Yearly view**: with Yearly selected, a price marked `data-per-year` is shown for the full year (12 × the discounted monthly price); prices without it stay per month. `data-yearly-only` and `data-monthly-only` show a piece of text in one mode only. The cost calculator follows the same switch: with Yearly selected its total and every line are for the 12 months. The yearly plan is paid yearly, not monthly, so neither the plan cards nor the calculator show a per-month figure or a "billed monthly" note for it; the "How does the yearly plan work?" FAQ answer says it is billed yearly. The markers are listed at the top of `website/js/pricing-page.js`.
- **Size of the home page hero animation**: the rules under "Size of the animation" in `website/css/styles.css`. On laptops and desktops the text column is only as wide as its longest line needs, and the animation takes the rest of the row and reaches a little past the page margin on wide screens. That makes it 15% to 25% larger than an even two-column split, depending on the screen. If the hero's bold one-line sentence gets longer, widen the text column in that rule (the `552px` and `456px` values) or the sentence will wrap. On phones the animation already fills the screen width.
- **Wide screens: larger home page hero and wider header**: on windows wider than 1440px and taller than 825px the whole home page hero (heading, text, buttons and animation) grows gradually, reaching 15% larger at about 1640px wide and 910px tall. One value drives it: `--wide-grow` in `:root` in `website/css/styles.css`. Each hero size adds its share of that value (the multiplier is the size × .0015), so anything new added to the hero needs the same treatment to grow with the rest. The header widens by the same amount on every page, so the logo stays above the hero heading and the "Request a Demo" button above the animation; that rule is `.header-inner` in `styles.css`, repeated with its own copy of `--wide-grow` in `website/css/site-chrome.css` for the pricing page. All other sections keep the 1200px page width. Windows up to 1440px wide are unchanged, because the animation already reaches close to the screen edge there.
- **Headline figures** (99.9%, 100M+ pages, 15+ industries) appear in two places: the stats row on the home page and the navy card on the About page. Change both, in both languages. The About card's numbers shrink to fit the card on phones and small tablets (the `clamp(...cqw...)` font size in the card's inline styles), so a longer figure does not push the page wider than the screen.
- **Hero background video** (`website/video/hero.webm` and `hero.mp4`, with the still image `hero-poster.jpg`): an 18-second loop made from the original 20-second clip. The first 4 seconds, where a large number and a block of code text fly past, are cut; playback is slowed to 80% (the 30-frames-a-second footage plays at 24); and the last 2 seconds are blended into the first 2 so the loop restarts without a visible jump. The still image is the loop's first frame. The original clip is in the repository history (the first commit). The links to these files on the two home pages end in a `?v=` tag like the CSS links; change it if the video is replaced.
- **Plan cards are deliberately compact** (tight spacing, slightly smaller type). They were sized so the heading, switches and all three cards fit in one screen on a laptop; since the top band became a full-size hero (next point) the cards start lower and no longer all fit in the first screen. The sizes are the `.plan…`, `.price`, `.meter` and `.benefits` rules near the top of `website/css/pricing.css`; phones keep larger type in the `max-width: 760px` block.
- **The navy band at the top of the pricing page is a full-size hero**: a large title, a one-line intro and the illustration. (Until the 15 December version it was a slim strip of about 140px.) Its sizes are the `.hero…` rules near the top of `website/css/pricing.css`; the illustration's size is the `width` on `.hero-art`. The illustration moves in a 6-second loop (a scan line sweeps the document, then a check seal and "Document verified" appear); the rules are under "Hero illustration motion" in the same file, and visitors who ask for reduced motion see it still. On phones the label sits on its own line and the illustration sits beside the title and intro (the `max-width: 520px` block).
- **The pricing page has no section bar.** The strip of links under the header (Plans / Features / Enterprise / Cost calculator / FAQs, with a "Talk to sales" button) was removed in the 15 December version, together with its code in `pricing-page.js`. Other pages link straight to parts of the pricing page instead (`pricing.html#feature-comparison`, `pricing.html#enterprise`).
- **Pricing colours** are the same navy and green as the rest of the site, written out in `website/css/pricing.css` (the page does not share variables with `styles.css`). The top band uses `#0b1220`, the background of the other pages' heroes. If the site palette changes, change it there too.
- **Yearly discount**: `YEARLY_DISCOUNT_PERCENT` at the top of `website/js/pricing-page.js`. The "Save 20%" and "20% off" labels and the yearly-plan FAQ answer in both pricing pages are plain text, so update them too if the percentage changes.
- **Currencies**: the pricing page fetches live rates from open.er-api.com and falls back to the rates bundled in `pricing-page.js` if that fails. Two rounding rules apply. **Totals** (plan prices and the calculator's lines): US dollars are shown as written; amounts converted to AED, SAR or EGP are rounded up to a whole number, with no decimals (AED 183.63 is shown as AED 184). The rounding is done on the monthly amount, and a yearly figure is 12 × that rounded amount. **The rate for one page or one transaction** is never rounded to a whole number: in every currency it is shown with two decimals, rounded up at the second one (AED 0.1836 is shown as AED 0.19). The calculator multiplies the extra pages or transactions by that two-decimal rate, so "1,500 extra pages × AED 0.19" really is the AED 285 shown beside it, and the lines add up to the total. A US dollar rate written with more than two decimals would be rounded up the same way. The rules are `localAmount` and `unitHundredths` in `website/js/pricing-page.js`.
- **The pricing page does not load `styles.css`.** It has its own light design. Its header and footer are styled by `site-chrome.css`, which repeats the header and footer rules from `styles.css`. If you restyle the header or footer, change both files.
- **Fonts**: Caros (headings and Latin text) is served from `website/fonts/`. IBM Plex Sans Arabic and JetBrains Mono come from Google Fonts, through a `<link>` at the top of every page, the pricing page included.
- **Sector tabs switch by themselves** ("Sectors we serve" on the home page): the next sector shows every 3.5 seconds while the tabs are on screen. It pauses while the pointer or keyboard focus is inside, stops for good once the visitor picks a tab, and is off for visitors who ask for reduced motion. The interval is `AUTO_MS` in `website/js/site.js`.
- **"Compare all features" links** on the home page FAQ, About, Use Cases and Our Solution open the feature table on the pricing page (`pricing.html#feature-comparison`). If that table's `id` changes, change these links too.
- **Cache tags**: CSS and JS links end in `?v=20261215a` and the like. After changing a CSS or JS file, change that tag on the pages that load it so returning visitors get the new version.
- **Section order on the home page**: hero, client logos, numbers, illustration video ("Two documents. Two languages. One verified transaction."), "How FotoVerifai works", explainer video ("See FotoVerifai in action"), "Built for Arabic and English documents", live demo ("See a transaction verified, step by step"), "Sectors we serve", "Designed for large enterprises and government", "One application. All its documents. One price.", "Frequently asked questions" (`id="faq"`, seven questions, each a `<details class="faq-item">` styled by the `.faq-…` rules in `styles.css`), closing call to action. Each is one `<section>` in `index.html`, so moving one is a cut and paste (in both languages).
