export const axes=[
 {id:"IT.NET.USER.ZS",label:"Internet use",unit:"% population"},
 {id:"EG.ELC.ACCS.ZS",label:"Electricity access",unit:"% population"},
 {id:"SL.UEM.TOTL.ZS",label:"Unemployment",unit:"% labour force"},
 {id:"SN.ITK.MSFI.ZS",label:"Food insecurity",unit:"% population"},
 {id:"MS.MIL.XPND.GD.ZS",label:"Defence spending",unit:"% GDP"}
] as const;
export type ComparisonData=Record<string,({year:number;value:number}|null)[]>;
