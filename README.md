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

