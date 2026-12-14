# Swaadbhar Kitchen — website

Phase 1: the landing page (hero slider, Odisha culinary atlas, Visit Us). Plain HTML, CSS and JavaScript modules: no build step, no dependencies.

## Run locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works (for example `npx serve`). Opening `index.html` directly from disk won't work, because the browser blocks JavaScript modules and the map data on `file://`.

## Deploy

Every push to `main` deploys to Vercel through `.github/workflows/deploy.yml`.

## Where things live

| File | What it holds |
|---|---|
| `assets/config.js` | **Edit this one.** Phone, WhatsApp, address, opening hours, Instagram, navigation, WhatsApp messages, hero slides, food categories |
| `assets/odisha-food.js` | Food record for each of the 30 districts: dish, story, photo, sources, verification status, availability |
| `assets/home.js` | Landing page: brass-thali hero with quick links, dish marquee, "a day at Swaadbhar" time-of-day panel, food wheel, celebrate row. Dishes come from `catalog.js` |
| `assets/home.css` | Landing page styles (motion is switched off for visitors who prefer reduced motion) |
| `assets/hero.js` | The earlier banner slider (no longer on the home page; banners kept in `assets/`) |
| `assets/map.js` | Odisha atlas: map drawing, hover intent, click/tap lock, keyboard navigation |
| `assets/story-panel.js` | The food-story panel beside (desktop) or below (mobile) the map |
| `assets/app.js` | Header, Visit Us section, footer credits, page start-up |
| `assets/app.css` | Site styles |
| `assets/atlas.css` | Odisha atlas styles |
| `assets/odisha-districts.json` | District shapes and pin points for all 30 districts |
| `assets/logo.webp` | The original Swaadbhar logo, resized only |

### Common edits (all in `assets/config.js`)

- **Opening hours**: set `openingHours: [{ days: 'Mon – Sun', time: '7:00 am – 11:00 pm' }]`. Until then the page says "Call or WhatsApp us for today's timings".
- **Instagram**: set `instagramUrl` and the footer link appears.
- **A dish is on the menu** (`assets/odisha-food.js`): set `availableAtRestaurant: true`; the button changes to "Ask About This Dish".
- **A district in review** (`status: 'review'`: Boudh, Jagatsinghpur, Jajpur, Jharsuguda, Malkangiri, Nuapada, Subarnapur): once a dish is confirmed by a reliable source, fill in the record like the others and set `status: 'verified'` (or `'regional'` for a tradition shared across a region). Until then the map shows "story in review" and publishes nothing.
- **Replace stock photos**: images marked `placeholder: true` are stand-ins; swap the URL for Swaadbhar's own photos.

## Data and photo credits

- District boundaries: geoBoundaries gbOpen IND ADM2 (2021), from Pathways Data Pvt. Ltd. / lgdirectory.gov.in, under ODbL 1.0. The simplified `odisha-districts.json` is a derived database, also under ODbL 1.0.
- Dish photos: Wikimedia Commons, CC BY-SA 3.0/4.0 (authors credited on the page). Districts without an openly licensed photo show the district outline instead.
- Other photos: Unsplash (representative only).

## Not built yet (by design)

Menu page, ordering/cart, party-enquiry form, other pages. Add them as new pages and add their links to `NAV` in `config.js` when they're live.
