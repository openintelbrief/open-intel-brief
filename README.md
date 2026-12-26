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
