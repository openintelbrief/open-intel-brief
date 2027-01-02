// Reviewed recent public civil-protection notices from named authorities, independent of CAP feeds.
// A reported warning is not evidence of an impact, and absent an official expiry or cancellation feed
// it is never asserted to remain active. Keep original reporting timestamps; review time is separate.
export type CivilWarningNotice={id:string;country:string;event:string;authority:string;source:string;url:string;reportedAt:string;reviewedAt:string;status:"confirmed-issuance"|"source-reported"|"cancelled"};
export const CIVIL_NOTICE_WINDOW_MS=6*60*60*1000;
export const reviewedCivilWarningNotices:CivilWarningNotice[]=[
 {id:"ae-ncema-warning-20270102",country:"AE",event:"Missile-threat public safety warning",authority:"UAE National Emergency Crisis and Disaster Management Authority",source:"Al Jazeera quoting NCEMA; Wall Street Journal",url:"https://www.wsj.com/livecoverage/us-iran-war-latest-news/card/u-a-e-warns-of-missile-threats-as-explosions-heard-fGchv6udNbBIBK7YHovt",reportedAt:"2027-01-02T00:37:00Z",reviewedAt:"2027-01-02T00:55:02.780Z",status:"confirmed-issuance"},
 {id:"sa-civil-defence-warning-20270102",country:"SA",event:"Civil-defence public safety warning",authority:"Saudi Civil Defence",source:"Al Jazeera live coverage",url:"https://www.aljazeera.com/amp/news/liveblog/2027/1/2/iran-war-live-us-israel-launch-fresh-air-strikes-as-blasts-rock-iran",reportedAt:"2027-01-02T00:15:00Z",reviewedAt:"2027-01-02T00:55:02.780Z",status:"source-reported"},
 {id:"il-public-shelter-warning-20270102",country:"IL",event:"Air-raid public safety warning",authority:"Israeli military / civil-defence authorities",source:"Associated Press; Reuters",url:"https://apnews.com/article/3f0e95770678ea3bff06f2b4313c986d",reportedAt:"2027-01-02T00:03:00Z",reviewedAt:"2027-01-02T00:55:02.780Z",status:"confirmed-issuance"}
];
export function recentCivilWarnings(items:CivilWarningNotice[],now=Date.now(),country?:string){
 const seen=new Set<string>();
 return items.filter(i=>(!country||i.country===country)&&/^https:\/\//i.test(i.url)&&Number.isFinite(Date.parse(i.reportedAt))&&Number.isFinite(Date.parse(i.reviewedAt))&&Date.parse(i.reportedAt)<=now&&Date.parse(i.reviewedAt)<=now+60_000&&now-Date.parse(i.reportedAt)<CIVIL_NOTICE_WINDOW_MS).sort((a,b)=>b.reportedAt.localeCompare(a.reportedAt)||Number(b.status==="cancelled")-Number(a.status==="cancelled")||Number(b.status==="confirmed-issuance")-Number(a.status==="confirmed-issuance")).filter(i=>{const key=i.country+"|"+i.event;if(seen.has(key))return false;seen.add(key);return i.status!=="cancelled";});
}
