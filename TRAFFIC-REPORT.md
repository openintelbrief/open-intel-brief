# OIB aggregate traffic report

The first-party server-side counter starts with deployment and has no historical backfill. It does not read cookies, local storage, device identifiers, or individual click IDs. Middleware only categorises qualifying public HTML document requests on the canonical production host. Counts are by Sydney date, source, medium, allowlisted campaign and broad section. Internal full-document navigation is separated from approximate arrivals; SPA navigation, cached browser returns, and completion of rendering are not counted. Known prefetchers and automated agents are filtered on a best-effort basis. Counts are not unique visitors. The existing optional Vercel Analytics and advertising controls are unchanged.

## Viewing the private report

The private report is at `https://www.openintelbrief.com/api/traffic`. To use the browser-friendly report, set a **dedicated** long random production environment variable `OIB_TRAFFIC_ADMIN_TOKEN` in the existing Vercel project and redeploy. Open the report, username `oib`, password the dedicated token. Do not place any secret in a URL, source code or chat. An existing server-side authorised job may also use `Authorization: Bearer <CRON_SECRET>` for the report API, e.g. GET `/api/traffic?days=30&format=json`. The write endpoint only accepts the existing server-side cron secret. No traffic metrics are publicly readable.

The existing Neon connection and CRON_SECRET enable collection; if the database is unavailable, the counter fails independently and does not block page delivery. In Vercel, check runtime warnings "OIB aggregate traffic write unavailable" / "OIB aggregate traffic storage unavailable" if counters do not appear. The table contains only finite categorical daily counters, with a rolling 90-day retention on writes. No new database or analytics subscription is required, but additional Vercel invocations and database queries can add metered usage.

## Link attribution

Use explicit, non-personal UTM tags on URLs, for example:

- Meta paid Facebook: `https://www.openintelbrief.com/?utm_source=facebook&utm_medium=paid_social&utm_campaign=oib_website`
- Meta paid Instagram: `https://www.openintelbrief.com/?utm_source=instagram&utm_medium=paid_social&utm_campaign=oib_website`
- Meta Ads Manager URL parameters: `utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign=oib_website`
- Instagram bio: `https://www.openintelbrief.com/?utm_source=instagram&utm_medium=organic_social&utm_campaign=oib_reels`
- X organic: `https://www.openintelbrief.com/?utm_source=x&utm_medium=organic_social&utm_campaign=oib_reels`
- YouTube organic: `https://www.openintelbrief.com/?utm_source=youtube&utm_medium=organic_social&utm_campaign=oib_reels`

Allowlisted campaigns (with optional `oib_` prefix): website, reels, global-risk, taiwan, cuba, iran, cyber, hormuz. Other campaign strings are grouped as "other"; a missing tag is "none". A Meta click identifier alone does not establish a paid ad, and the actual identifier is never saved. Some in-app browsers omit referrers, producing unknown/direct counts. Compare paid arrivals with Meta landing page views using matching periods and note that Sydney dates differ from Meta's ad-account reporting time zone.

Optional Vercel Analytics is still consent-gated; its traffic should not be added to these totals. The separate report is a cross-check, not a replacement for Vercel unique visitors.
