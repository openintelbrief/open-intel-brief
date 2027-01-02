import type {AlertEvidence} from "./alert.ts";
// Editorial NAL assessments of the UN OCHA 23 Dec 2026 humanitarian update.
// Scope is national humanitarian consequence, not tactical conflict reporting or a government warning.
const source="UN OCHA · humanitarian update, 23 Dec 2026";
const url="https://www.unocha.org/news/todays-top-news-haiti-occupied-palestinian-territory-sudan-ukraine-afghanistan-fiji";
const date="2026-12-23T00:00:00Z";
type NationalReview={code:string;domain:AlertEvidence["domain"];title:string;reason:string;level:3|4;override?:4};
const reviews:NationalReview[]=[
 {code:"UA",domain:"geopolitics",title:"Ukraine: widespread civilian service disruption during war",reason:"OCHA reports continuing humanitarian emergency, damaged civilian services and electricity interruptions in multiple regions and the capital. This supports a severe national crisis assessment without inferring operational details.",level:4,override:4},
 {code:"SD",domain:"geopolitics",title:"Sudan: escalating humanitarian crisis across multiple regions",reason:"OCHA reports worsening displacement, strained basic services, food insecurity and major assistance gaps across multiple regions. The broad humanitarian emergency supports a severe national assessment.",level:4,override:4},
 {code:"HT",domain:"civil",title:"Haiti: severe humanitarian needs and essential-service disruption",reason:"OCHA reports a new displacement and service-access crisis on top of widespread displacement and emergency hunger nationally. The cumulative humanitarian consequences support a severe national assessment.",level:4,override:4},
 {code:"PS",domain:"geopolitics",title:"Palestinian territories: continuing humanitarian emergency",reason:"OCHA describes serious displacement and livelihood pressures in the West Bank and sustained shortages, winter-related needs and humanitarian-service risks in Gaza. The broad humanitarian emergency supports a severe national assessment.",level:4,override:4},
 {code:"AF",domain:"geopolitics",title:"Afghanistan: continuing humanitarian and conflict pressures",reason:"OCHA describes recurring hostilities, poverty, winter-related needs and constrained essential services. The update warrants an elevated assessment but does not independently establish a new nationwide systemic breakdown.",level:3},
 {code:"FJ",domain:"infrastructure",title:"Fiji: drought and essential service shortages",reason:"OCHA reports a national disaster declaration, water shortages and relief funding to support affected communities. Elevated disruption is documented; nationwide systemic service failure is not established.",level:3},
];
export const nationalCrisisEvidence:AlertEvidence[]=reviews.map(r=>({id:"ocha-national-"+r.code+"-20261223",domain:r.domain,level:r.level,countryLevel:r.level,nationalOnly:true,reason:r.reason,date,title:r.title,source,url,countries:[r.code],reviewed:true,...(r.override?{systemicApproved:true,nationalOverride:r.override}:{})}));

// Reviewed cross-border escalation, national crisis and maritime consequences; review timestamp is not an incident time.
nationalCrisisEvidence.push(...[
  {
    "date": "2027-01-02T00:03:56.704Z",
    "reviewed": true,
    "id": "iran-national-crisis-20270102",
    "domain": "geopolitics",
    "level": 4,
    "countryLevel": 4,
    "nationalOnly": true,
    "systemicApproved": true,
    "nationalOverride": 4,
    "title": "Iran: severe national security crisis",
    "reason": "Renewed US–Israeli strikes across Iran are confirmed by public statements and independently reported by AP and Reuters. The FCDO advises against all travel and has withdrawn UK staff, limiting consular assistance. OIB assesses severe national security and civilian disruption risk; the full civilian impact is not established.",
    "source": "UK FCDO · reviewed with AP and Reuters",
    "url": "https://www.gov.uk/foreign-travel-advice/iran?pg=4",
    "countries": [
      "IR"
    ],
    "sourceType": "official"
  },
  {
    "date": "2027-01-02T00:03:56.704Z",
    "reviewed": true,
    "id": "israel-national-crisis-20270102",
    "domain": "geopolitics",
    "level": 4,
    "countryLevel": 4,
    "nationalOnly": true,
    "systemicApproved": true,
    "nationalOverride": 4,
    "title": "Israel: severe national security crisis",
    "reason": "Iranian retaliation is reported by AP and confirmed by Israeli authorities; nationwide civil defence alerts and reported civilian aviation suspension accompany renewed war. FCDO warns of substantial regional escalation and tightened travel restrictions. Severe national security risk is assessed, without assuming nationwide infrastructure damage.",
    "source": "UK FCDO · reviewed with AP",
    "url": "https://www.gov.uk/foreign-travel-advice/israel/warnings-and-insurance",
    "countries": [
      "IL"
    ],
    "sourceType": "official"
  },
  {
    "date": "2027-01-02T00:03:56.704Z",
    "reviewed": true,
    "id": "iran-war-reuters-20270102",
    "domain": "geopolitics",
    "level": 3,
    "countryLevel": 3,
    "title": "Confirmed renewed US–Israeli strikes on Iran; regional escalation risk",
    "reason": "Reuters corroborates US and Israeli announcements of renewed hostilities, continuing commercial shipping disruption and ongoing attacks affecting Saudi Arabia. Regional energy and civilian security exposure rises; a globally systemic crisis or new attack in each Gulf state is not established.",
    "source": "Reuters",
    "url": "https://www.reuters.com/world/europe/iran-renews-threats-hit-global-economy-if-us-strikes-again-2027-01-01/",
    "countries": [
      "IR",
      "IL",
      "SA",
      "AE",
      "BH",
      "KW",
      "QA",
      "OM"
    ],
    "sourceType": "media",
    "strategicEscalation": {
      "eventId": "iran-renewed-war-20270102",
      "publisher": "Reuters",
      "directlyExposedCountries": [
        "IR",
        "IL",
        "SA",
        "AE",
        "BH",
        "KW",
        "QA",
        "OM"
      ]
    }
  },
  {
    "date": "2027-01-02T00:03:56.704Z",
    "reviewed": true,
    "id": "iran-war-ap-20270102",
    "domain": "geopolitics",
    "level": 3,
    "countryLevel": 3,
    "title": "Iran launches retaliation against Israel following joint strikes",
    "reason": "AP independently reports the renewed campaign and Iranian retaliation, alongside civilian emergency warnings. Direct hostilities have resumed; regional spillover is a risk rather than confirmed damage across the region.",
    "source": "Associated Press",
    "url": "https://apnews.com/article/3f0e95770678ea3bff06f2b4313c986d",
    "countries": [
      "IR",
      "IL"
    ],
    "sourceType": "media",
    "strategicEscalation": {
      "eventId": "iran-renewed-war-20270102",
      "publisher": "Associated Press",
      "directlyExposedCountries": [
        "IR",
        "IL"
      ]
    }
  },
  {
    "date": "2027-01-02T00:03:56.704Z",
    "reviewed": true,
    "id": "iran-gulf-easa-20270102",
    "domain": "geopolitics",
    "level": 3,
    "countryLevel": 3,
    "title": "Active Gulf civil aviation conflict-zone risk advisory",
    "reason": "EASA's conflict-zone bulletin, revised 16 November 2026 and valid through 31 January 2027, identifies high civil aviation risk over affected Gulf waters and direct exposure to regional escalation. Reassessed alongside the confirmed resumption of war on 2 January Sydney time. Elevated national risk is precautionary and does not indicate a new attack on these countries.",
    "source": "EASA · active advisory reviewed 2 Jan",
    "url": "https://www.easa.europa.eu/en/domains/air-operations/czibs/czib-2026-07r4",
    "countries": [
      "AE",
      "BH",
      "KW",
      "QA",
      "OM"
    ],
    "sourceType": "official",
    "strategicEscalation": {
      "eventId": "iran-renewed-war-20270102",
      "publisher": "EASA",
      "directlyExposedCountries": [
        "AE",
        "BH",
        "KW",
        "QA",
        "OM"
      ]
    }
  },
  {
    "date": "2027-01-02T00:03:56.704Z",
    "reviewed": true,
    "id": "iran-uae-fcdo-20270102",
    "domain": "civil",
    "level": 2,
    "countryLevel": 3,
    "title": "UAE travel advice tightened following renewed conflict",
    "reason": "FCDO now advises against all but essential travel to the UAE because of renewed hostilities and potential disruption. This is an elevated precautionary assessment, not confirmation of an attack on the UAE.",
    "source": "UK FCDO · 1 Jan update",
    "url": "https://www.gov.uk/foreign-travel-advice/united-arab-emirates",
    "countries": [
      "AE"
    ],
    "sourceType": "official",
    "nationalOnly": true
  },
  {
    "date": "2027-01-02T00:03:56.704Z",
    "reviewed": true,
    "id": "iran-saudi-ap-20270102",
    "domain": "geopolitics",
    "level": 3,
    "countryLevel": 3,
    "title": "Saudi Arabia and Gulf states warn of consequences of renewed conflict",
    "reason": "AP reports Saudi and Gulf concerns about retaliatory attacks affecting civilian energy and essential infrastructure. In combination with Reuters reporting of continuing attacks affecting Saudi Arabia, elevated national risk is justified; new Iranian strikes on Saudi Arabia are not verified.",
    "source": "Associated Press",
    "url": "https://apnews.com/article/3bc20ac4ffa4604c708d16c3c0dfce1a",
    "countries": [
      "IR",
      "SA"
    ],
    "sourceType": "media",
    "strategicEscalation": {
      "eventId": "iran-renewed-war-20270102",
      "publisher": "Associated Press",
      "directlyExposedCountries": [
        "SA"
      ]
    }
  },
  {
    "date": "2027-01-02T00:03:56.704Z",
    "reviewed": true,
    "id": "hormuz-imo-20270102",
    "domain": "energy",
    "level": 3,
    "title": "Confirmed ongoing disruption to Strait of Hormuz commercial shipping",
    "reason": "IMO's confirmed incident record updated 1 January documents continuing damage to commercial shipping in regional waters, supporting elevated energy and supply security monitoring. A complete closure or systemic worldwide shortage is not established.",
    "source": "International Maritime Organization · 1 Jan update",
    "url": "https://www.imo.org/en/mediacentre/hottopics/pages/middle-east-highlighted-incidents.aspx",
    "countries": [],
    "sourceType": "official"
  }
] as AlertEvidence[]);
