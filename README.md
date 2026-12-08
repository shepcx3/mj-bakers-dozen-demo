# MJ Baker's Dozen: website refresh concept

A one-page demo showing how a refreshed site could work for **MJ Baker's Dozen**, a bakery and café at 167 King St E, Gananoque, Ontario (inside the Gan Arts Network building).

> **This is not the official MJ Baker's Dozen website.** The real site is <https://www.mjbakersdozen.com/>.
> The demo is set to `noindex, nofollow` so it never competes with the real site in search.

**Live demo:** https://shepcx3.github.io/mj-bakers-dozen-demo/

## What the refresh fixes

| # | Fix | Where in the demo |
|---|-----|-------------------|
| 1 | Click-to-call phone number | Header, Visit section, footer and the mobile sticky bar (placeholder number) |
| 2 | Clear hours table that highlights today, plus a live "Open now / Closed" line | Visit section, hero |
| 3 | A real, text-based menu (Bakery · Food · Drinks) | Menu |
| 4 | Owner story | Meet the bakers |
| 5 | Six-step custom cake order form with a review screen | Custom cakes |
| 6 | Portfolio gallery with Weddings / Birthdays / Cupcakes filters | Portfolio |
| 7 | Catering trays with an enquiry button | Catering |
| 8 | Descriptive alt text on every image | Throughout |

Also included: a peanut-free note, community highlights (WinterFEAST 2026, Chocolate Crawl, the caregiver coffee meetup), Google rating badge, map embed, `Bakery` JSON-LD, Open Graph tags, an SVG favicon and a mobile sticky bar (Call · Order a Cake · Directions).

## The custom cake form

Occasion and date → size and layers → flavour, filling and frosting colour (colour picker plus quick swatches) → decoration notes, inspiration photo and budget → pickup or delivery and contact details → review screen.

It's **demo only**: it validates each step, shows a summary and a thank-you message, and **sends no data**. The uploaded photo stays in the browser. To make it live, point the form at a service such as Formspree, Netlify Forms or a Wix/Square form, or at a small serverless function that emails the owners.

## Files

```
index.html    page markup, JSON-LD, Open Graph
styles.css    all styles (mobile first)
script.js     nav, hours/open status, portfolio filter, cake form
images/       photos (WebP) and favicon.svg
robots.txt    disallows all crawling
```

No build step. Open `index.html` directly or serve the folder:

```bash
python3 -m http.server 8000
```

## Photos

Sample photos are from [Unsplash](https://unsplash.com) (free under the Unsplash License) and are stored locally in `/images`. Each one has a `<!-- Replace with MJ's own photo -->` comment next to it. None of MJ Baker's Dozen's own photos are used.

## TODOs for the owners to confirm

Search the code for `TODO` to find each one.

- [ ] Public phone number (header, sticky bar, Visit, footer, JSON-LD `telephone`)
- [ ] Owner names and a photo for "Meet the bakers", plus a line or two in their own words
- [ ] Logo file to replace the typographic wordmark
- [ ] **Peanut-free wording.** Allergy claims need the owners' sign-off
- [ ] Menu prices (none are published today)
- [ ] Custom cake sizes and servings, flavours, fillings and budget brackets
- [ ] Minimum lead time for custom cakes (demo uses 7 days) and deposit policy
- [ ] Whether delivery is offered, the area and any fee
- [ ] Reply time promised on the thank-you screen (demo says two business days)
- [ ] Catering tray names, contents and sizes
- [ ] Caregiver coffee meetup day and time
- [ ] Entrance and parking directions within the Gan Arts Network building
- [ ] Holiday hours
- [ ] Replace sample photos with MJ's own (hero, favourites, portfolio, catering)
- [ ] Exact Google review wording for the two paraphrased review cards

## Designer TODO

- [ ] Replace `[YOUR NAME / BUSINESS NAME]` and `[YOUR EMAIL]` in the footer credit

## Notes

- `robots.txt` only takes effect at a domain root. On a GitHub project page, the `noindex, nofollow` meta tag is what keeps the demo out of search results.
- Fonts: Playfair Display and Inter from Google Fonts.
