import type {FeedSource} from "./feed-parsers.ts";
// Public, source-owned RSS feeds used by the rolling Live Wire only.
// Official announcements and state-funded reporting remain source-attributed, pending review.
export const additionalWireSources:FeedSource[]=[
 {"id":"scmp","name":"South China Morning Post","url":"https://www.scmp.com/rss/91/feed/","region":"Asia-Pacific","kind":"World","hosts":["www.scmp.com","scmp.com"],"sourceType":"media"},
 {"id":"yonhap","name":"Yonhap News Agency","url":"https://en.yna.co.kr/RSS/news.xml","region":"Asia-Pacific","kind":"World","hosts":["en.yna.co.kr"],"sourceType":"media"},
 {"id":"taipei-times","name":"Taipei Times","url":"https://www.taipeitimes.com/xml/index.rss","region":"Asia-Pacific","kind":"World","hosts":["www.taipeitimes.com"],"sourceType":"media","rss1PublicationDate":true},
 {"id":"japan-times","name":"The Japan Times","url":"https://www.japantimes.co.jp/feed/","region":"Asia-Pacific","kind":"World","hosts":["www.japantimes.co.jp"],"sourceType":"media"},
 {"id":"indian-express","name":"The Indian Express","url":"https://indianexpress.com/section/world/feed/","region":"Asia-Pacific","kind":"World","hosts":["indianexpress.com"],"sourceType":"media"},
 {"id":"euronews","name":"Euronews","url":"https://www.euronews.com/rss?level=theme&name=news","region":"Europe","kind":"World","hosts":["www.euronews.com"],"sourceType":"media"},
 {"id":"anadolu","name":"Anadolu Agency","url":"https://www.aa.com.tr/en/rss/default?cat=world","region":"Middle East","kind":"World","hosts":["www.aa.com.tr"],"sourceType":"media"},
 {"id":"allafrica","name":"AllAfrica","url":"https://allafrica.com/tools/headlines/rdf/latest/headlines.rdf","region":"Africa","kind":"World","hosts":["allafrica.com"],"sourceType":"media"},
 {"id":"abc-us","name":"ABC News (US)","url":"https://abcnews.go.com/abcnews/internationalheadlines","region":"Global","kind":"World","hosts":["abcnews.com","abcnews.go.com"],"sourceType":"media"},
 {"id":"eu-commission","name":"European Commission","url":"https://ec.europa.eu/commission/presscorner/api/rss?language=en","region":"Europe","kind":"World","hosts":["ec.europa.eu"],"sourceType":"official"},
 {"id":"nz-government","name":"New Zealand Government","url":"https://www.beehive.govt.nz/rss.xml","region":"Asia-Pacific","kind":"World","hosts":["www.beehive.govt.nz"],"sourceType":"official"},
 {"id":"hk-government","name":"Hong Kong Government","url":"https://www.info.gov.hk/gia/rss/general_en.xml","region":"Asia-Pacific","kind":"World","hosts":["www.info.gov.hk"],"sourceType":"official"},
 {"id":"bank-england","name":"Bank of England","url":"https://www.bankofengland.co.uk/rss/news","region":"Europe","kind":"Economy","hosts":["www.bankofengland.co.uk"],"sourceType":"official"},
 {"id":"uk-ncsc","name":"UK National Cyber Security Centre","url":"https://www.ncsc.gov.uk/api/1/services/v1/all-rss-feed.xml","region":"Europe","kind":"Cyber","hosts":["www.ncsc.gov.uk"],"sourceType":"official"},
 {"id":"un-ocha","name":"UN Office for the Coordination of Humanitarian Affairs","url":"https://www.unocha.org/rss.xml","region":"Global","kind":"World","hosts":["www.unocha.org"],"sourceType":"official"},
 {"id":"rba","name":"Reserve Bank of Australia","url":"https://www.rba.gov.au/rss/rss-cb-media-releases.xml","region":"Asia-Pacific","kind":"Economy","hosts":["www.rba.gov.au"],"sourceType":"official","rss1PublicationDate":true}
];
