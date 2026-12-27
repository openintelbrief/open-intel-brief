import type {RiskPoint} from "./comparison-axes.ts";
export const radarCenter={x:95,y:79};
export function radarXY(i:number,level:number){
 const angle=-Math.PI/2+2*Math.PI*i/6;
 return {x:radarCenter.x+Math.cos(angle)*49*level/5,y:radarCenter.y+Math.sin(angle)*49*level/5};
}
export function nationalRadarGeometry(values:readonly (RiskPoint|null)[]){
 const points=Array.from({length:6},(_,i)=>{
  const p=values[i];
  return p&&Number.isFinite(p.value)&&p.value>=1&&p.value<=5?{...radarXY(i,p.value),index:i,baseline:p.baseline}:null;
 });
 const segments=points.flatMap((a,i)=>{const b=points[(i+1)%6];return a&&b?[{a,b,baseline:a.baseline||b.baseline}]:[];});
 const polygon=points.every(p=>p!==null)?points.map(p=>p!.x+","+p!.y).join(" "):null;
 return {points,segments,polygon};
}
