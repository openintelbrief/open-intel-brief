// Roster identities and non-positional lifecycle observations selected from the
// contributor's 27 Dec 2026 file. The raw disposition dataset is not published.
export const contributorDate="2026-12-27";
export const contributorRows=34;
export const contributorPublisher="https://news.usni.org/";
type IdentityGroup={country:string;className:string;kind:"Aviation / amphibious ship"|"Destroyer / surface combatant";names:string[]};
export const contributedIdentityGroups:IdentityGroup[]=[
 {country:"US",className:"Amphibious vessel",kind:"Aviation / amphibious ship",names:["USS Tripoli (LHA-7)","USS Makin Island (LHD-8)","USS John P. Murtha (LPD-26)","USS Anchorage (LPD-23)","USS Boxer (LHD-4)","USS Portland (LPD-27)","USS Comstock (LSD-45)"]},
 {country:"US",className:"Arleigh Burke",kind:"Destroyer / surface combatant",names:["USS Bulkeley (DDG-84)","USS Oscar Austin (DDG-79)","USS Paul Ignatius (DDG-117)","USS Jason Dunham (DDG-109)","USS Gonzalez (DDG-66)","USS John Paul Jones (DDG-53)","USS Rafael Peralta (DDG-115)","USS Carl M. Levin (DDG-120)","USS Mason (DDG-87)","USS Donald Cook (DDG-75)","USS Shoup (DDG-86)","USS Ross (DDG-71)","USS Wayne E. Meyer (DDG-108)","USS Mustin (DDG-89)","USS Howard (DDG-83)"]},
 {country:"US",className:"Cruiser",kind:"Destroyer / surface combatant",names:["USS Princeton (CG-59)"]},
 {country:"US",className:"Littoral combat ship",kind:"Destroyer / surface combatant",names:["USS Charleston (LCS-18)","USS Santa Barbara (LCS-32)"]},
 {country:"CN",className:"Destroyer",kind:"Destroyer / surface combatant",names:["CNS Qiqihar (121)"]},
 {country:"RU",className:"Surface combatant",kind:"Destroyer / surface combatant",names:["RFS Marshal Shaposhnikov","RFS Admiral Tributs"]}
];
export type FleetObservation={hull:string;date:string;status:"Maintenance reported"|"Homeport reassignment reported";source:string;url:string};
const twz="https://twz.com/";
export const contributedFleetObservations:FleetObservation[]=[
 {hull:"CVN-72",date:"2026-12-12",status:"Homeport reassignment reported",source:"The War Zone · contributor citation (publisher)",url:twz},
 {hull:"CVN-78",date:"2026-12-21",status:"Maintenance reported",source:"The War Zone · contributor citation (publisher)",url:twz},
 {hull:"CVN-75",date:"2026-12-21",status:"Maintenance reported",source:"The War Zone · contributor citation (publisher)",url:twz},
 {hull:"CVN-74",date:"2026-12-21",status:"Maintenance reported",source:"The War Zone · contributor citation (publisher)",url:twz}
];
export function recentFleetObservations(now:number,rows=contributedFleetObservations){
 return rows.filter(r=>/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(Date.parse(r.date))&&Date.parse(r.date)<=now&&Date.parse(r.date)>=now-28*86400000);
}
export function observationFor(name:string,observations:FleetObservation[]){
 const hull=name.match(/\((CVN-\d+)\)/)?.[1];
 return hull?observations.filter(r=>r.hull===hull).sort((a,b)=>b.date.localeCompare(a.date))[0]:undefined;
}
