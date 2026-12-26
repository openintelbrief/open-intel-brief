import {NextResponse} from 'next/server';
import {incidentFeed} from '@/lib/incident-service';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function GET(){const result=await incidentFeed();return NextResponse.json(result,{headers:{'Cache-Control':'public, s-maxage=900, stale-while-revalidate=900'}});}
