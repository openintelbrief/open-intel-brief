// Idempotent database schema. No publisher article bodies, raw feed XML, or tracking data.
export const archiveSchema=[
 "CREATE TABLE IF NOT EXISTS oib_archive_reports (url text PRIMARY KEY, title text NOT NULL, source text NOT NULL, source_type text NOT NULL, date_type text NOT NULL, published timestamptz NOT NULL, region text NOT NULL, category text NOT NULL, countries text[] NOT NULL DEFAULT '{}', scope_tags text[] NOT NULL DEFAULT '{}', strategic boolean NOT NULL DEFAULT false, first_seen timestamptz NOT NULL, last_seen timestamptz NOT NULL)",
 "CREATE INDEX IF NOT EXISTS oib_archive_date_idx ON oib_archive_reports (published DESC, url)",
 "CREATE INDEX IF NOT EXISTS oib_archive_country_idx ON oib_archive_reports USING gin (countries)",
 "CREATE INDEX IF NOT EXISTS oib_archive_category_idx ON oib_archive_reports (category, published DESC)",
 "CREATE TABLE IF NOT EXISTS oib_archive_state (id integer PRIMARY KEY CHECK (id=1), collected_at timestamptz NOT NULL, responding integer NOT NULL, total integer NOT NULL)"
];
// One parameterised batch transaction; preserve reviewed titles and better publication dates.
// Throttle unchanged last_seen writes to reduce storage/compute costs.
export const archiveUpsert=`
 INSERT INTO oib_archive_reports (url,title,source,source_type,date_type,published,region,category,countries,scope_tags,strategic,first_seen,last_seen)
 SELECT url,title,source,source_type,date_type,published,region,category,countries,scope_tags,strategic,first_seen,last_seen
 FROM jsonb_to_recordset($1::jsonb) AS r(url text,title text,source text,source_type text,date_type text,published timestamptz,region text,category text,countries text[],scope_tags text[],strategic boolean,first_seen timestamptz,last_seen timestamptz)
 ON CONFLICT (url) DO UPDATE SET
 title=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' THEN oib_archive_reports.title ELSE EXCLUDED.title END,
 source=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' THEN oib_archive_reports.source ELSE EXCLUDED.source END,
 source_type=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' THEN oib_archive_reports.source_type ELSE EXCLUDED.source_type END,
 date_type=CASE WHEN oib_archive_reports.date_type='reviewed' OR (oib_archive_reports.date_type='published' AND EXCLUDED.date_type='indexed') THEN oib_archive_reports.date_type ELSE EXCLUDED.date_type END,
 published=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' OR (oib_archive_reports.date_type='published' AND EXCLUDED.date_type='indexed') THEN oib_archive_reports.published ELSE EXCLUDED.published END,
 region=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' THEN oib_archive_reports.region ELSE EXCLUDED.region END,
 category=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' THEN oib_archive_reports.category ELSE EXCLUDED.category END,
 countries=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' THEN oib_archive_reports.countries ELSE EXCLUDED.countries END,
 scope_tags=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' THEN oib_archive_reports.scope_tags ELSE EXCLUDED.scope_tags END,
 strategic=CASE WHEN oib_archive_reports.date_type='reviewed' AND EXCLUDED.date_type<>'reviewed' THEN oib_archive_reports.strategic ELSE EXCLUDED.strategic END,
 first_seen=LEAST(oib_archive_reports.first_seen,EXCLUDED.first_seen),
 last_seen=GREATEST(oib_archive_reports.last_seen,EXCLUDED.last_seen)
 WHERE (EXCLUDED.date_type='reviewed' AND oib_archive_reports.date_type<>'reviewed')
 OR (oib_archive_reports.date_type<>'reviewed' AND (EXCLUDED.title<>oib_archive_reports.title OR EXCLUDED.date_type<>oib_archive_reports.date_type OR EXCLUDED.countries<>oib_archive_reports.countries))
 OR (EXCLUDED.date_type='reviewed' AND EXCLUDED.title<>oib_archive_reports.title)
 OR EXCLUDED.last_seen>=oib_archive_reports.last_seen+interval '6 hours'`;
export const archiveStateUpsert="INSERT INTO oib_archive_state(id,collected_at,responding,total) VALUES (1,$1,$2,$3) ON CONFLICT(id) DO UPDATE SET collected_at=EXCLUDED.collected_at,responding=EXCLUDED.responding,total=EXCLUDED.total WHERE EXCLUDED.collected_at>=oib_archive_state.collected_at";
