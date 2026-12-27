// Keep established public URLs, but expose a smaller set of main sections.
export const navigation = [
 {id:"home",label:"Global overview",href:"/",tabs:[]},
 {id:"countries",label:"Countries",href:"/countries",tabs:[{label:"Country directory",href:"/countries"},{label:"Country comparison",href:"/compare"}]},
 {id:"security",label:"Geopolitics & security",href:"/topics/geopolitical",tabs:[{label:"Overview",href:"/topics/geopolitical"},{label:"Conflict watches",href:"/topics/geopolitical#conflict-watches"},{label:"Military & defence",href:"/topics/military"},{label:"Air & maritime advisories",href:"/advisories"},{label:"Surface combatants",href:"/naval"}]},
 {id:"economy",label:"Economy & infrastructure",href:"/topics/economy",tabs:[{label:"Economic indicators",href:"/topics/economy"},{label:"Energy & infrastructure",href:"/topics/energy"}]},
 {id:"civil",label:"Cyber & civil stability",href:"/incidents",tabs:[{label:"Incident reports",href:"/incidents"},{label:"Cyber monitor",href:"/topics/cyber"},{label:"Civil stability",href:"/topics/stability"}]},
 {id:"archive",label:"Intelligence archive",href:"/archive",tabs:[]}
] as const;
export type NavigationGroup=typeof navigation[number];
export function navigationFor(path:string):NavigationGroup|undefined{
 const p=path.replace(/\/$/,"")||"/";
 if(p.startsWith("/countries/"))return navigation.find(g=>g.id==="countries");
 if(p.startsWith("/conflicts/")||p==="/topics/iran-hormuz"||p==="/topics/russia-ukraine")return navigation.find(g=>g.id==="security");
 return navigation.find(g=>g.href===p||g.tabs.some(t=>t.href===p));
}
export function sectionTabs(path:string){
 const group=navigationFor(path);
 if(!group||path.startsWith("/countries/"))return [];
 return [...group.tabs];
}
