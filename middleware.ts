import {NextResponse,type NextFetchEvent,type NextRequest} from "next/server";
import {classifyTraffic,eligibleDocument} from "./lib/traffic-model";

// Count only canonical production document requests; never hold up page delivery.
// The internal write receives four finite categories, never a URL, cookie, referrer or IP.
export function middleware(request:NextRequest,event:NextFetchEvent){
 const response=NextResponse.next();
 if(process.env.VERCEL_ENV!=="production"||!process.env.CRON_SECRET||request.nextUrl.hostname!=="www.openintelbrief.com")return response;
 if(!eligibleDocument(request.method,request.headers))return response;
 const bucket=classifyTraffic(request.nextUrl,request.headers.get("referer"));
 if(!bucket)return response;
 event.waitUntil(fetch("https://www.openintelbrief.com/api/traffic",{
  method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+process.env.CRON_SECRET},
  body:JSON.stringify(bucket),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000),
 }).then(r=>{if(!r.ok)console.warn("OIB aggregate traffic write unavailable",r.status);}).catch(()=>console.warn("OIB aggregate traffic write unavailable")));
 return response;
}
export const config={matcher:["/","/countries/:path*","/topics/:path*","/conflicts/:path*","/naval","/advisories","/archive","/alerts","/signals","/incidents","/compare","/about","/contact","/privacy","/methodology"]};
