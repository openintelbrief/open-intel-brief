import {indicators,type EconomicResponse} from "./indicators";
import {fallbackWdi,wdiSnapshotDate} from "./wdi-fallback";
export function economicSnapshot(code:string):EconomicResponse{
 return {country:code,retrievedAt:wdiSnapshotDate,series:indicators.map(({id})=>code==="VA"&&id==="SP.POP.TOTL"?{id,state:"available",snapshot:wdiSnapshotDate,source:"Vatican City State Governorate",href:"https://www.vaticanstate.va/en/state-and-government/general-informations/population.html",points:[{year:2024,value:882,status:""}]}:fallbackWdi(id,code)??{id,points:[],state:"no-data"})};
}
