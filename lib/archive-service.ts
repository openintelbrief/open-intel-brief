import {collectNews} from "./news-service";
import {editorialBriefs,fromReports} from "./brief";
import {reviewedIncidents} from "./incident-snapshots";
import {sourceTypeForUrl} from "./source-types";
import {relevanceTags} from "./news-relevance";
import {byCode} from "./countries";
import {archiveCandidates,filterArchive,archivePageSize,type ArchiveFilters} from "./archive-model";
import {readArchive,persistArchive} from "./archive-store";
import type {NewsItem} from "./feed-parsers";
function seedReviewed():NewsItem[]{
 return [...editorialBriefs,...fromReports(reviewedIncidents)].filter(i=>i.reviewed).map(i=>({id:i.id,title:i.title,url:i.url,published:i.date,dateType:"reviewed",source:i.source,sourceType:sourceTypeForUrl(i.url),region:i.countries.length===1?(byCode(i.countries[0])?.region??"Global"):"Global",category:i.topic,countries:i.countries,scopeTags:relevanceTags({title:i.title,topic:i.topic,summary:i.summary,countries:i.countries})}));
}
export async function refreshArchive(){
 const data=await collectNews();const responding=data.sources.filter(s=>s.ok).length;
 const result=await persistArchive([...data.archiveCandidates,...seedReviewed()],data.checkedAt,responding,data.sources.length);
 return {checkedAt:data.checkedAt,items:data.items.length,responding,total:data.sources.length,archive:result};
}
export async function archivePageData(filters:ArchiveFilters){
 const saved=await readArchive(filters);
 if(saved.status==="connected")return {...saved,temporary:false,checkedAt:saved.lastCollection};
 // A transparent read-only preview, not represented as stored or retained.
 const data=await collectNews().catch(()=>null),checkedAt=data?.checkedAt??new Date().toISOString();
 const all=filterArchive(archiveCandidates([...(data?.archiveCandidates??[]),...seedReviewed()],checkedAt),filters);
 return {...saved,rows:all.slice((filters.page-1)*archivePageSize,filters.page*archivePageSize),total:all.length,temporary:true,checkedAt};
}
