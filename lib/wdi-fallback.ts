import type {Series} from "./indicators";
import d0 from "./wdi-cache/EG.ELC.ACCS.ZS.json";
import d1 from "./wdi-cache/EG.IMP.CONS.ZS.json";
import d2 from "./wdi-cache/FP.CPI.TOTL.ZG.json";
import d3 from "./wdi-cache/IT.NET.SECR.P6.json";
import d4 from "./wdi-cache/IT.NET.USER.ZS.json";
import d5 from "./wdi-cache/MS.MIL.TOTL.P1.json";
import d6 from "./wdi-cache/MS.MIL.XPND.GD.ZS.json";
import d7 from "./wdi-cache/NY.GDP.MKTP.CD.json";
import d8 from "./wdi-cache/NY.GDP.MKTP.KD.ZG.json";
import d9 from "./wdi-cache/PA.NUS.FCRF.json";
import d10 from "./wdi-cache/SL.UEM.TOTL.ZS.json";
import d11 from "./wdi-cache/SN.ITK.DEFC.ZS.json";
import d12 from "./wdi-cache/SN.ITK.MSFI.ZS.json";
import d13 from "./wdi-cache/SP.POP.TOTL.json";
import d14 from "./wdi-cache/VC.IHR.PSRC.P5.json";

export const wdiSnapshotDate="2026-12-26";
const tables:Record<string,Record<string,number[][]>>={"EG.ELC.ACCS.ZS":d0,"EG.IMP.CONS.ZS":d1,"FP.CPI.TOTL.ZG":d2,"IT.NET.SECR.P6":d3,"IT.NET.USER.ZS":d4,"MS.MIL.TOTL.P1":d5,"MS.MIL.XPND.GD.ZS":d6,"NY.GDP.MKTP.CD":d7,"NY.GDP.MKTP.KD.ZG":d8,"PA.NUS.FCRF":d9,"SL.UEM.TOTL.ZS":d10,"SN.ITK.DEFC.ZS":d11,"SN.ITK.MSFI.ZS":d12,"SP.POP.TOTL":d13,"VC.IHR.PSRC.P5":d14};
export function fallbackWdi(id:string,code:string):Series|undefined{const rows=tables[id]?.[code];if(!rows?.length)return;return {id,state:"available",snapshot:wdiSnapshotDate,points:rows.map(([year,value])=>({year,value,status:""}))};}
