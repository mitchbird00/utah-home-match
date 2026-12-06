# Utah Home Match

A mobile-first Next.js 15 app for realtors to understand a buyer's budget, home requirements, commute, and lifestyle priorities before the property search. Realtors invite clients, review completed profiles, and download a branded PDF summary. Clients receive area recommendations, an affordability snapshot, a commute cost comparison, and links to current inventory.

## Stack

- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, and reusable shadcn/ui-style primitives
- PostgreSQL with Prisma schema and an initial SQL migration
- Clerk realtor authentication; clients use random, private invitation links
- OpenAI-generated recommendation narrative with a deterministic fallback
- Mapbox map for matched areas (optional token; accessible setup message without one)
- PDFKit reports and optional Resend invitation email
- Vercel deployment configuration

## Local setup

1. Install Node.js 20 or newer and PostgreSQL 15 or newer.
2. Copy `.env.example` to `.env.local`; set `DATABASE_URL`, Clerk keys, and `NEXT_PUBLIC_APP_URL`.
3. Install packages with `npm install`.
4. Apply the initial database migration with `npm run db:migrate`.
5. Load the Utah area catalog with `npm run db:seed`.
6. Start the app with `npm run dev` and open `http://localhost:3000`.

`OPENAI_API_KEY`, `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`, `RESEND_API_KEY`, and `EMAIL_FROM` are optional. The core questionnaire, matching, comparison, and PDF download work without them. Add the public Mapbox token to enable the results map. Add Resend credentials to email invitations automatically; the app always shows the invitation link for manual sharing.

## Deploy to Vercel

Import this folder as a Next.js project and configure a managed PostgreSQL database. Set the production values from `.env.example` in Vercel project settings. Apply migrations with `npm run db:migrate` as a deployment step, then run `npm run db:seed` once. The build script runs `prisma generate` before `next build`.

Use a Clerk production instance and set the production callback URLs. Keep database, Clerk secret, OpenAI, Resend, and listing credentials in server-only environment variables. `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` is intentionally public and should be restricted to the deployed domains in Mapbox.

## Listing data

The app does not scrape Realtor.com, Zillow, or Redfin. When no authorized listing feed is configured, area cards link to each service's public search pages. To show listing cards in-app, set `LISTING_PROVIDER` to `mls`, `reso`, `realtor`, or `bridge` and provide that provider's authorized endpoint and key. The current REST boundary expects `POST {BASE_URL}/listings/search` with `{ cities, zips, minPrice, maxPrice, beds, propertyTypes }`, returning a JSON array with `id`, `address`, `city`, `price`, `bedrooms`, `bathrooms`, `squareFeet`, `propertyType`, `source`, and an HTTPS `url`. Provider-specific authentication, licensing, field mapping, and API terms should be handled in the provider adapter or a contracted normalized gateway. `ListingProvider` is the extension point for official MLS, RESO, Realtor API, or Bridge Interactive implementations.

## Utah data and matching

City populations and map coordinates use the 2020 Census incorporated-place dataset. The Census value year is stored separately in `UtahArea.populationYear`; update the catalog when newer official municipal counts are adopted. The lifestyle and commute scores are directional editorial heuristics, not government, school, crime, or transit ratings. The price fields are broad initial matching thresholds, not live market data. They are used only as a rough ranking signal and must be replaced with current licensed market data before making market claims. Matching always explains its leading fit signals.

Source: [U.S. Census Bureau, Utah incorporated places, 2020 Census](https://tigerweb.geo.census.gov/tigerwebmain/Files/bas26/tigerweb_bas26_incplace_2020_tab20_ut.html).

## Security and privacy notes

- Clerk gates realtor routes; every database read for a client is scoped to the signed-in realtor.
- Public invitation URLs use 256-bit random tokens, expire after 30 days, and only SHA-256 token hashes are stored.
- Zod validates all form input; email templates escape user-provided names; the listing adapter validates external HTTPS URLs.
- PostgreSQL-backed atomic rate limits protect invitation creation and questionnaire submission across app instances. Expired buckets are periodically pruned.
- Security response headers are configured in Next.js. Use HTTPS in production.
- Client answers and exports contain personal/financial information. Restrict database access, configure backups and retention, and provide deletion workflows before broad production rollout.

## Available commands

- `npm run dev` — local development server
- `npm run build` — Prisma generation and optimized Next.js build
- `npm run start` — production server
- `npm run typecheck` — strict TypeScript check
- `npm run db:migrate` — apply committed Prisma migrations
- `npm run db:seed` — upsert the supported Utah cities and area scores

## Try the interactive demo

Open `public/demo.html` directly in a browser to try the client questionnaire and neighborhood matches without setting up authentication or a database. The demo uses sample values, stays in the browser, and does not save or send answers. It is a UX preview; the realtor dashboard and persistent client workflows require the configured app services described above.

## Neighborhood suggestions

The match results rank named neighborhoods in Salt Lake City, Sandy, Provo, and Ogden, with city-wide results for other supported areas. Neighborhood names follow municipal maps and planning resources: [Salt Lake City community boundaries](https://www.slc.gov/mayor/home/community-outreach/community-council-boundaries/), [Provo Neighborhood District Program](https://www.provo.gov/282/Neighborhood-District-Program), [Sandy City area plans](https://sandy.utah.gov/area-master-plans), and [Ogden City Neighborhood Guide](https://bids.ogdencity.com/DocumentCenter/View/8257/Neighborhood-Guide-PDF).

Neighborhood lifestyle ratings and map points are directional editorial estimates. Map points are approximate reference locations, not neighborhood boundaries. Budget ranking uses the parent city's broad price signal, not a current neighborhood-level market estimate. Confirm local details with current sources and your realtor.

## Host the interactive demo without Vercel

The GitHub Actions workflow at `.github/workflows/publish-demo.yml` publishes only `public/demo.html` as a static GitHub Pages site. In repository Settings → Pages, set Source to GitHub Actions once. After the workflow succeeds, share `https://mitchbird00.github.io/utah-home-match/`. This static demo needs no database or sign-in. It does not host the full realtor dashboard or persistent workflows.
