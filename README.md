# Open Intel Brief

Monitor. Understand. Anticipate.

## Phase 2

- Responsive global dashboard with selectable Natural Earth country geometry, region filter, zoom, small-state markers and profile navigation.
- Searchable directory and 195 individually addressable country pages (193 UN members and two observer states).
- Five World Bank World Development Indicators for each country, retrieved through a same-origin API route, with annual historical charts, exact values, years, source links, loading states and explicit missing/unavailable-data states.
- Other topic pages identify their planned monitoring scope without fabricated events, risk scores or availability metrics.

Map data: Natural Earth via world-atlas (ISC distribution; Natural Earth public-domain source). The map's boundaries are simplified and do not express a sovereignty position. Tuvalu uses a reference marker because the 1:50m geometry omits it.

The World Bank data is publisher-reported annual data, not live monitoring. Some countries and years will be unavailable. No API key is required, but the production server needs outbound access to api.worldbank.org. Source responses are cached for one hour; failed responses are not cached by the route. Country/region assignment is a directory convention, not a political designation. Central bank policy, fuel availability, cyber incidents, civil unrest and defence feeds are not connected.

## Development

Node.js 22 or 24 recommended.

```bash
npm ci
npm test
npm run typecheck
npm run build
npm run dev
```

Deploy on the existing Vercel project with the Next.js framework preset. No new environment variables are required. Do not expose secrets or enter them in the repository. Commercial deployment requires appropriate hosting and data-use terms.


## Phase 3 — Signals desk and retro intelligence identity

An original OIB globe insignia, favicon and late-Cold-War-inspired command-terminal theme. The social signals desk provides direct links to current public X searches and an optional X API connector. Social posts are explicitly unverified and are not promoted to event counts or assessments. Official X embeds load only when requested by a visitor. No post text or media is stored by OIB.

### Enable X API (optional, billable)

1. Create an approved developer app in the X Developer Console (https://console.x.com/).
2. Review X API pricing and developer/display terms; set spending controls in your X account.
3. In Vercel project settings add these **server-side** environment variables (never prefix with NEXT_PUBLIC or commit actual credentials):
   - `X_BEARER_TOKEN`: app-only API bearer token.
   - `X_FEED_ACCOUNTS`: comma-separated approved public X handles (up to 15).
   - `X_FEED_ENABLED`: `true` only after you approve billing and the source list.
4. Redeploy. The connector requests a maximum of ten recent posts, on a fixed allowlist, via the official recent-search endpoint. Responses are cached at the upstream fetch and shared HTTP layer for approximately five minutes; this is a polling feed, not guaranteed real-time streaming or a hard spending limit. The API is only checked when a user visits the feed or refreshes it while visible.

No API access or paid subscription is needed for the external X search links. API errors or missing credentials are explicitly displayed, not replaced with placeholder reports. Use only public, appropriately licensed material and observe privacy and retention requirements.

### Country intelligence (build 0.4)
- The X signals desk is hidden in site navigation and the home page, and its direct route is gated. The existing API connector remains intact; enabling it later requires explicit configuration and navigation changes.
- Four additional annual World Bank series are requested on demand for every country, with a one-hour cache: net energy imports, intentional homicide rate, undernourishment, and military expenditure as a share of GDP. Publisher coverage varies. Historical contextual indicators are **not** direct measures of shortages, current crimes or combat activity.
- Dated manually transcribed official releases provide supplementary Australian cyber reports/response and breach notifications, disputes, petrol prices and cash-rate decisions; US SPR and regular fuel prices, US policy target range, UK Bank Rate, euro-area deposit rate, and historical EIA Hormuz oil transit. These are not auto-updating and must be refreshed manually or replaced by licensed/public API connectors. Source links and periods are visible. No current company names, outage counts or military positions are fabricated. Missing, upstream error and zero are distinct.
- Public source links are provided for remaining coverage gaps, including shortages, conflict and affected companies. Full automatic event coverage and real-time retailer inventory would require suitable provider licensing, credentials and/or national feeds. Review provider-specific reuse terms prior to monetising.

### Build 0.5 — automatic news and national data
- Homepage newswire pulls fixed, allowlisted public RSS/Atom streams: UN News (world and five regional streams), EIA, Federal Reserve, ECB and UK government. It displays attributed headline links and publication dates only, with a 5-minute upstream/shared cache and browser refresh (while open), manual refresh, pause, deduplication and region/category filter. No article bodies copied, no claims of independent verification, no unverified X input. Some feeds may omit stories or be unavailable; civil-stability news is headline-based reporting, not total protest counts. Review source-specific syndication/reuse terms before commercialising.
- Automatically extracts published national aggregate Australian Fuel Plan MSO reserves, fuel stockouts and five-city fuel prices, plus US EIA weekly SPR and retail gasoline. A one-hour upstream cache bounds requests; strict parsers fall back to labelled dated snapshots when unavailable or when the table format changes. Retained selected historical observations do not imply full continuous historical coverage.
- CISA KEV official public catalogue (hour cache) supplies aggregate known-exploited vulnerability totals and recent catalogue additions, **not** incident/company counts. 
- Russia–Ukraine monitor includes a filtered regional newswire, Ukraine and Russia country profiles, UNHCR's automatically retrieved historical refugee-origin series, national economic and annual military-spending indicators, and primary-source links. No real-time asset tracks, battlefield positions or casualty estimates.
- Full protest event count and cyber incident/company feeds remain unconnected; ILOSTAT access was unavailable in testing and comprehensive event-based coverage requires suitable data access/licensing. The site keeps source gaps explicit.
- X account publishing is independent of the website's disabled X-reading API. No accounts are connected or secrets stored by this update.
- Compact country widgets keep two columns on common mobile screen sizes, with smaller sparklines and expandable annual tables; desktop layout adapts to available width.
- GDP display currency supports USD, AUD, EUR, GBP, CAD, NZD, JPY, CHF, CNY, INR, KRW and SGD, using World Bank / IMF period-average official exchange rate series for each observation year (Germany represents EUR). These are calculated conversions, not independently published nominal GDP in the selected currency. Missing annual rates remain missing. Percentage and count indicators and original-unit fuel prices are unchanged.

### Build 0.5.1 — geographic link globe
- OIB wire-globe insignia replaces external-link arrow icons and geographic forward-link arrows. Markers are approximate country reference points from the existing Natural Earth/World Atlas geographic dataset (largest polygon centroid; Tuvalu uses an approximate island reference), regional references, or the broad Strait of Hormuz reference. They are visual references, not precise event/asset coordinates.
- News markers derive from country names, selected demonyms and geographic names in publisher headlines. Regional UN headlines use the publisher's region only where no country is recognized. Multiple named countries receive multiple markers. Ambiguous or global links remain unpinned; no locations guessed from source headquarters. Globe tooltips identify the location references.

### Build 0.6.0 — expanded coverage and global home insignia
- The original full OIB insignia is visible in the shared header on mobile and desktop, linking home, independently of the menu.
- BIS central bank policy-rate bulk CSV (daily observations, latest available per month) is refreshed server-side; euro-area countries use the common euro-area series. BIS rates are distinguished from separately dated national rate decisions, including different instruments and target-band conventions. Source: https://data.bis.org/topics/CBPOL ; permitted reuse: https://data.bis.org/help/legal (attribution and no additional charge for the statistics). No affiliation is implied.
- Eurostat `nrg_stk_oem` emergency oil stocks, monthly days equivalent, are obtained through the public JSON-stat API; the parser explicitly selects the EU directive stock category and number-of-days unit, never tonnes. Source: https://ec.europa.eu/eurostat/databrowser/view/nrg_stk_oem/default/table?lang=en . Values remain unavailable when no observations are published. Both sources have a dated 26 December 2026 fallback, extracted from the official source files, not synthetic. The BIS bulk archive is bounded and only its expected single CSV member is decompressed; upstream cache prevents per-visitor repeated downloads.
- UK DESNZ national weekly petrol and diesel retail prices from the published CSV attachment, plus explicit dated US IC3 complaint and UK DSIT business survey observations. Neither complaints nor survey prevalence equals a worldwide attack count or a live company list.
- Five additional annual World Bank series (electricity access, secure server density, internet usage, food insecurity, armed forces personnel); all are contextual historical indicators, not substitutes for live operational counts. Source coverage varies by country and year.
- Each country has a country-name-filtered publisher newswire; it is not exhaustive, and matching headlines do not establish that an event occurred inside a country. Missing metrics retain individual source links and reasons under expandable sections rather than consuming full mobile screens. The X integration stays disabled. No fabricated outage, protest, affected-company or retailer totals; additional licensed or national feeds are needed for those gaps.

- Added dated World Bank fallback data (26 December 2026): 25,935 published annual observations across 194 country profiles, 14 indicator series and official currency rates, from the WDI bulk API. Latest ten available observations within the 2010–2026 query are retained per country/series; forecast flags and nulls were excluded. The Vatican's separately attributed 2024 official resident population (882) completes at least one sourced observation for all 195 profiles. Cached data is clearly labelled when used; it is not current or guaranteed complete.

### Build 0.7.0 — public incident reporting and country-aware insignia
- The full OIB header/sidebar logo retains the home link and shows a gold location dot using the same approximate country reference/projection as the link globes. Non-country routes remain unpinned.
- The global `/incidents` desk and country intelligence sections show dated, attributed reports of affected organisations, grocery stock gaps, fuel shortages and protests. They do not estimate national totals or treat a headline as verified company involvement. Country association for automatic headlines requires an explicit country or recognised place name; global view retains untargeted headlines. No source article bodies, private data, or technical exploit details are stored or rendered.
- Reviewed 26 December 2026 entries are independently dated source summaries (Supré, Woolworths, Navient under investigation, RCS England, French supermarkets and Suntory). They are not guaranteed ongoing incidents. Multiple links can document one reviewed event. Their review date is always visible.
- Automatic metadata uses GDELT DOC search (last 7 days where available), two latest completed 15-minute GDELT GKG archives and public UN News feeds. GKG fetches a fixed provider manifest and bounded ZIP files; title, source URL and publication/indexing date only are extracted. The shared cached result is refreshed at most every 15 minutes by normal visitors and the open page polls every 15 minutes; no per-country query fanout. The DOC API can be unavailable: GKG and UN feeds are separate fallbacks and source availability is visible. It is not a comprehensive rolling archive; long-term durable storage would need a database. GDELT attribution/terms: https://www.gdeltproject.org/about.html . Publisher article rights remain with publishers; do not copy article bodies or commercialise licensed news feeds without appropriate rights.
- Cyber consequences have explicit low/moderate/high/critical/unrated definitions. Automated headlines may receive provisional moderate/high only when the wording explicitly identifies consequences; uncertain claims remain unrated. No rating is a prediction or independently verified event assessment. Critical and low require reviewed evidence. Numeric national metrics remain independently sourced, with absence distinct from zero.
- Automatic update operation depends on the hosting service, access to source APIs and publisher data. The website can refresh while visitors use it without ChatGPT being present. Static snapshots must be reviewed separately. No guarantee of indefinite availability or background polling without active requests/hosting configuration.

## Build 0.8.0 — editorial intelligence and monetisation

- Shared server-side public news/incident fetches populate briefings, report-density heatmap and newswire on the initial request. Clients refresh while open; this is not a full event archive and report counts are not risk scores.
- World Bank snapshots supply crawlable economic observations before automatic refresh. No fabricated zero baseline; changes compare actual observation periods. Radar uses raw percentages, not a national score.
- Worldwide reviewed incident reports, country attribution, conflict pages with regional watch markers, and methodology/about/contact/privacy pages.
- AdSense ownership remains verifiable through the head meta tag and /ads.txt (publisher ca-pub-6228824112663664). **Manual, opt-in ad slots are disabled by default**, and the raw global auto-ad script has been removed. Verify with the AdSense meta tag or ads.txt option if the existing review expects a script.
- Before monetising: obtain AdSense approval, configure Google's certified CMP in AdSense Privacy & messaging where applicable, disable Auto ads, create manual display ad units, then set Vercel environment variables NEXT_PUBLIC_ADS_ENABLED=true, NEXT_PUBLIC_AD_SLOT_DIRECTORY, NEXT_PUBLIC_AD_SLOT_COMPARE to actual numeric unit IDs and redeploy. Local opt-in is not the certified CMP. Avoid placing ads on sensitive conflict and incident content.
- Vercel Analytics is opt-in; enable the project's Analytics feature in Vercel dashboard. Browser preferences are stored locally. A private contact mailbox should be provisioned before accepting sensitive correspondence.
- Search Console: add the domain property, verify DNS at the registrar (or set GOOGLE_SITE_VERIFICATION for URL-prefix verification and redeploy); submit https://openintelbrief.com/sitemap.xml. Account-level verification requires the owner.

If the public newswire returns no headlines, it displays an explicitly dated, reviewed fallback for up to 30 days. Source availability remains separately labelled.

### Persistent intelligence archive

The `/archive` page filters source reports by country/topic/date/keyword and groups conservatively similar reports on the current result page. It has an explicitly labelled current-feed preview when permanent storage is unavailable. The archive uses PostgreSQL via the Neon HTTP driver.

**Activate storage (one-time):**

1. In Vercel Storage, connect the Neon resource to the OIB project in Production using custom prefix `OIB` (or the default unprefixed Neon DATABASE_URL). The app supports Vercel Marketplace OIDC passwordless connections as well as a privately configured password-bearing OIB_DATABASE_URL. Do not reveal credentials.
2. In Settings → Environment Variables, add `CRON_SECRET` with a securely generated random secret if absent, scoped to Production. Vercel Cron sends it as a bearer token. Do not commit these variables or expose them via a NEXT_PUBLIC_ prefix.
3. Redeploy the latest main commit. The 15-minute `/api/archive-refresh` cron automatically initialises tables and ingests data; the public newswire retains its five-minute refresh. Check `/archive` for Connected and last recorded collection. Future automatic report collection is separate from editorial review and does not alter GAL/NAL.

The first collection backfills currently available feed metadata and checked-in reviewed reports only. It cannot recreate missing historical data. Each canonical article URL is stored once, with first-collected and periodic last-seen timestamps. Source titles/strategic labels and metadata only; no article text or raw XML. Storage remains subject to provider quotas, availability and publisher policies. Review database usage after activation; continuous database polling and visitor reads may exceed a free tier and is not a promise of unlimited free storage.

Local testing: `npm test` includes an embedded PostgreSQL engine (PGlite) exercising schema and upsert without production credentials.

Country comparison uses GAL/NAL domain evidence by default; WGI 2026 update Political Stability score (2023–25 median, GOV_WGI_PV.SC) and ITU GCI 2024 tiers are historical structural proxies, not current unrest or cyber incidents.
