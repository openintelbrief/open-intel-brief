export type ReportTimeKind="published"|"indexed"|"reviewed"|"reported"|"issued"|"collected"|"dated"|"incident";
const labels:Record<ReportTimeKind,string>={published:"Published",indexed:"Indexed",reviewed:"Reviewed report",reported:"Reported",issued:"Issued",collected:"Collected",dated:"Dated",incident:"Incident reported"};
export function reportTime(date:string,kind:ReportTimeKind="reported",now=0){
 const stamp=Date.parse(date);
 if(!Number.isFinite(stamp))return {label:labels[kind],absolute:"Time unavailable",relative:"",dateOnly:false,valid:false};
 // Legacy dated observations use midnight placeholders; do not invent an event or publication time.
 const dateOnly=/^\d{4}-\d{2}-\d{2}$/.test(date)||((kind==="reviewed"||kind==="reported"||kind==="dated"||kind==="incident")&&/T00:00(?::00(?:\.000)?)?Z$/.test(date));
 const iso=new Date(stamp).toISOString(),absolute=dateOnly?iso.slice(0,10)+" UTC · time not supplied":iso.slice(0,16).replace("T"," ")+" UTC";
 let relative="";
 if(now>0){
  const delta=now-stamp;
  if(dateOnly){
   const today=Date.parse(new Date(now).toISOString().slice(0,10));
   const days=Math.floor((today-Date.parse(iso.slice(0,10)))/86400000);
   relative=days===0?"Today":days===1?"1 day ago":days>1?days+" days ago":"Future date";
  }else if(delta< -60_000)relative="Future timestamp";
  else{const mins=Math.max(0,Math.floor(delta/60_000)),hours=Math.floor(mins/60),days=Math.floor(hours/24);
   relative=mins<1?"Just now":mins<60?mins+(mins===1?" minute ago":" minutes ago"):hours<24?hours+(hours===1?" hour ago":" hours ago"):days+(days===1?" day ago":" days ago");
  }
 }
 return {label:labels[kind],absolute,relative,dateOnly,valid:true};
}
