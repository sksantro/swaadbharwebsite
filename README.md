# Swaadbhar Kitchen — website

Two places: **Home** (moving banner, categories, signature dishes, Odisha atlas, Visit Us) and the **Marketplace** (`/marketplace/`, the whole menu in chapters, with one-tap Add and a single WhatsApp order). The party planner lives at `/celebrate/`; the old `/eat/` address forwards to the Marketplace. Plain HTML, CSS and JavaScript modules: no build step, no dependencies.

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
| `assets/config.js` | **Edit this one.** Phone, WhatsApp, address, opening hours, Instagram, navigation, WhatsApp messages, moving banner scenes (`SCENES`), meal plans |
| `assets/odisha-food.js` | Food record for each of the 30 districts: dish, story, photo, sources, verification status, availability |
| `assets/catalog.js` | **The menu.** Dishes, marketplace categories (`AISLES`), each category's colour (`tone`), dish pictures (`CUTS`), home page categories (`HOME_CHAPTERS`) and the moving signature dishes (`SIGNATURE`) |
| `assets/market.js`, `assets/market.css` | Marketplace page: chapters that recolour the page, the bar that follows the scroll, search, veg filter; styles for dish cards, the thali and the order panel |
| `assets/dish-card.js`, `assets/basket.js`, `assets/basket-panel.js` | Dish card, the order itself, and the thali bar with the order panel (shared by Home and Marketplace) |
| `assets/stage.js`, `assets/steam.js`, `assets/garnish.js` | Moving banner: dishes on the Konark wheel, steam, falling leaves and garnish |
| `assets/signature.js` | The row of signature dishes that moves by itself |
| `assets/stage.css` | Styles and motion for the banner and the home page |
| `assets/cut/` | Dishes cut out of the kitchen's own banners, on a transparent background (WebP) |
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
- **Add a dish picture** (`assets/catalog.js`): save the dish on a transparent background as `assets/cut/file.webp` and add `'dish-id': 'file'` to `CUTS`. Every dish waits in a closed pot that opens on hover (on phones, as it reaches the middle of the screen); a dish without a picture opens to steam.

Everything that moves stops for visitors who ask their device for reduced motion, and the banner and signature row have a pause button.

## Data and photo credits

- District boundaries: geoBoundaries gbOpen IND ADM2 (2021), from Pathways Data Pvt. Ltd. / lgdirectory.gov.in, under ODbL 1.0. The simplified `odisha-districts.json` is a derived database, also under ODbL 1.0.
- Dish photos: Wikimedia Commons, CC BY-SA 3.0/4.0 (authors credited on the page). Districts without an openly licensed photo show the district outline instead.
