import {newsFeed} from "./news-service";
import {incidentFeed} from "./incident-service";
import {combineBriefs} from "./brief";
export async function briefingData(){
 const [n,r]=await Promise.allSettled([newsFeed(),incidentFeed()]);
 const news=n.status==="fulfilled"?n.value:undefined,incidents=r.status==="fulfilled"?r.value:undefined;
 const asOf=new Date().toISOString();
 const {reviewedIncidents}=await import("./incident-snapshots");
 return {asOf,news,incidents,available:!!(news?.sources.some(s=>s.ok)||incidents?.sources.some(s=>s.ok)),items:combineBriefs(news?.items.filter(i=>i.dateType!=="reviewed")??[],incidents?.items??reviewedIncidents,Date.parse(asOf))};
}
