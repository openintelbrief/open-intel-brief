# Open Intel Brief

**Monitor. Understand. Anticipate.**

Open Intel Brief (OIB) is a planned open-source intelligence briefing platform covering geopolitical developments, military affairs, economic conditions, cyber activity and critical infrastructure.

## Current build

The first application scaffold is a responsive Next.js dashboard. It includes navigation and the initial visual structure for global and regional monitoring, geopolitical developments, military and maritime monitoring, energy and critical infrastructure, cyber activity, economic indicators, and future country profiles.

**Important:** The dashboard currently contains illustrative interface placeholders only. It does not yet ingest live data, publish verified assessments, or provide operational tracking.

## Run locally

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Roadmap

1. Establish the dashboard and responsive design system.
2. Build country profiles and a searchable country directory.
3. Integrate reputable public datasets with source attribution, timestamps and update cadence.
4. Add historical charts and event classification.
5. Build the strategic energy and maritime chokepoint monitor.
6. Add cyber, economic and infrastructure indicators.
7. Add AI-assisted summaries with source links and confidence/uncertainty labels.
8. Add user accounts, watchlists and alert preferences.

## Data standards

Every published indicator should identify its source, geographic scope, observation period, last-updated time and methodology. Clearly distinguish measured data, estimates, reported claims and analytical assessments. Respect source licensing and avoid presenting incomplete public tracking as a complete operational picture.

## Technology

- Next.js / React / TypeScript
- Responsive CSS interface
- Planned: PostgreSQL, scheduled ingestion jobs, charting and geospatial layers

## Brand

Open Intel Brief · OIB  
Monitor. Understand. Anticipate.
