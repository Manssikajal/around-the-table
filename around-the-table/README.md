# Around the Table

**Tagline:** *Good food brings the world together.*

Around the Table is a production-ready international recipe magazine built with React, TypeScript, Vite, Tailwind CSS, and React Router. It is designed for static deployment on **GitHub + Cloudflare Pages**, includes full Schema.org JSON-LD structured data, ingredient-specific unit conversions, interactive serving scaling, future Google AdSense slot reservations, and a separated Cloudflare Workers + D1 + Cron Triggers automation blueprint.

---

## Features

- **Editorial Food Magazine UI**: Warm ivory (`#F8F5EE`), deep olive green (`#45583F`), terracotta (`#B66F50`), charcoal (`#292923`), and soft cream (`#FFFDF8`) cards with serif display typography (`Playfair Display`) and readable sans-serif prose (`Plus Jakarta Sans`).
- **12 Starter International Recipes**:
  - Indian Butter Chicken (Murgh Makhani)
  - Aromatic Vegetable Biryani
  - Italian Creamy Mushroom Tagliatelle
  - Neapolitan-Style Margherita Pizza
  - Sapporo-Style Miso Ramen
  - Japanese Vegetable Futomaki Sushi Rolls
  - Korean Vegetable & Egg Bibimbap
  - Crispy Korean Vegetable Pancakes (Yachaejeon)
  - Mexican Roasted Cauliflower & Black Bean Tacos
  - Thai Green Curry with Crisp Vegetables
  - Classic French Provençal Ratatouille
  - Fluffy American Buttermilk Pancakes
- **Smart Kitchen Tools on Every Recipe Page**:
  - Live serving multiplier (`-`, `+`, `0.5×`, `1×`, `2×`, `3×`).
  - Ingredient-specific measurement conversions across **Original**, **Metric (`g`, `kg`, `ml`, `L`)**, **Cups & Tbsp**, and **Ounces (`oz` / `fl oz`)** using per-ingredient densities rather than generic volume multipliers.
  - Print-friendly stylesheet, Save Favourite (`localStorage`), Share, Cooking Tips, Substitutions, and USDA-based nutrition estimates.
- **Working Search & Multi-Facet Filters**: Search by title, ingredient, country, cuisine, or dietary tag; filter by Vegetarian, Vegan, Gluten-Free, Dairy-Free, Quick Meals (≤ 35 min), meal category, difficulty, and cooking time.
- **18 Expandable Cuisine Categories & Country Directory**.
- **SEO & Policies**: Dynamic `<title>`, meta descriptions, canonical URLs, OpenGraph, Twitter cards, Schema.org `WebSite`, `Organization`, `BreadcrumbList`, and `Recipe` JSON-LD, `public/sitemap.xml`, `public/robots.txt`, and 8 complete publication pages (About, Contact, Privacy Policy, Terms, Disclaimer, Cookie Policy, Editorial Policy, Recipe Submission Policy).
- **Editorial Admin Dashboard (`/admin`)**: Overview, Recipe Management (`draft`, `pending_review`, `scheduled`, `published`, `rejected`), Create/Edit Recipe & SEO form, Publication Calendar, and honest backend connection status (never fakes remote automation).

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run lint
npm run build
```

---

## Deploying to Cloudflare Pages (via GitHub)

1. Push this repository to GitHub.
2. In the Cloudflare Dashboard, go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Select your repository and configure the build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. `public/_redirects` (`/* /index.html 200`) is automatically copied into `dist/` so clean URLs such as `/recipes/italian-creamy-mushroom-pasta` resolve directly.
5. No paid database or API keys are required to run the public site.

---

## Optional: Setting Up the Automated Publishing Backend (`/worker`)

The `/worker` directory contains a separated **Cloudflare Worker + Cloudflare D1 + Cron Triggers** architecture for generating drafts via Gemini API and publishing approved scheduled recipes:

1. Create a D1 database and apply the schema:
   ```bash
   cd worker
   npx wrangler d1 create around-the-table-db
   npx wrangler d1 execute around-the-table-db --file=./schema.sql
   ```
2. Update `database_id` in `worker/wrangler.toml`.
3. Configure server-side secrets (never put these in frontend `VITE_*` variables):
   ```bash
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler secret put ADMIN_API_TOKEN
   ```
4. Deploy the Worker:
   ```bash
   npx wrangler deploy
   ```
5. `REQUIRE_HUMAN_APPROVAL = "true"` in `worker/wrangler.toml` ensures unapproved drafts are never published automatically by the hourly Cron Trigger.

---

## Future Google AdSense Readiness

Reserved `<AdSlot />` containers are placed cleanly outside navigation, recipe instructions, and interactive tools. By default they stay hidden until `VITE_ADSENSE_CLIENT_ID` is configured after Google AdSense approval (or toggled in `/admin` for layout preview).
