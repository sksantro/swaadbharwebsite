# Swaadbhar Kitchen — website

Phase 1: the landing page (hero slider, Odisha food map, Visit Us). Plain HTML, CSS and JavaScript modules: no build step, no dependencies.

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
| `assets/config.js` | **Edit this one.** Phone, WhatsApp, address, opening hours, Instagram, navigation, WhatsApp messages, hero slides, food categories, Odisha food stories |
| `assets/hero.js` | Hero slider and the "Our Food" category preview |
| `assets/map.js` | Interactive Odisha district map and story cards |
| `assets/app.js` | Header, Visit Us section, footer credits, page start-up |
| `assets/app.css` | All styles |
| `assets/odisha-districts.json` | District shapes and pin points for all 30 districts |
| `assets/logo.webp` | The original Swaadbhar logo, resized only |

### Common edits (all in `assets/config.js`)

- **Opening hours**: set `openingHours: [{ days: 'Mon – Sun', time: '7:00 am – 11:00 pm' }]`. Until then the page says "Call or WhatsApp us for today's timings".
- **Instagram**: set `instagramUrl` and the footer link appears.
- **A dish is on the menu**: set `availableAtRestaurant: true` in its story; the button changes to "Order on WhatsApp".
- **Add a district story**: add an entry under `FOOD_STORIES` using the district id from `odisha-districts.json` (e.g. `ganjam`). Its pin appears automatically. Only add dishes backed by reliable sources, and list them in `sources`.
- **Replace stock photos**: images marked `placeholder: true` are stand-ins; swap the URL for Swaadbhar's own photos.

## Data and photo credits

- District boundaries: geoBoundaries gbOpen IND ADM2 (2021), from Pathways Data Pvt. Ltd. / lgdirectory.gov.in, under ODbL 1.0. The simplified `odisha-districts.json` is a derived database, also under ODbL 1.0.
- Dish photos: Wikimedia Commons, CC BY-SA 4.0 (authors credited on the page).
- Other photos: Unsplash (representative only).

## Not built yet (by design)

Menu page, ordering/cart, party-enquiry form, other pages. Add them as new pages and add their links to `NAV` in `config.js` when they're live.
