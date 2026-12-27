import {regionalMaritimeFeed} from "@/lib/maritime-region-service";
import {NextResponse} from "next/server";
import {revalidateTag} from "next/cache";
import {navalPolicyFeed,recentNavalPolicy} from "@/lib/naval-policy";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorized"},{status:401});
 revalidateTag("oib-nav-policy-v1");
 const [data,regional]=await Promise.all([navalPolicyFeed(),regionalMaritimeFeed()]);
 return NextResponse.json({checkedAt:data.checkedAt,items:recentNavalPolicy(data.items).length,responding:data.sourceCoverage,regionalReports:regional.items.length,advisoriesResponding:regional.advisoryResponded,regionalIndexResponding:regional.indexResponding},{headers:{"Cache-Control":"no-store"}});
}
