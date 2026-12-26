/** A sparkline uses the observed range, with modest padding. No fabricated zero observation. */
export function chartBounds(values:number[]):[number,number]{
 const good=values.filter(Number.isFinite);if(!good.length)return [0,1];
 const low=Math.min(...good),high=Math.max(...good),pad=(high-low||Math.max(Math.abs(low)*.04,1))*.08;
 return [low-pad,high+pad];
}
export function changeText(current:number,previous:number,percentMetric=false,approximate=false){
 if(!Number.isFinite(current)||!Number.isFinite(previous)||approximate)return "Comparable change unavailable";
 const delta=current-previous,fmt=new Intl.NumberFormat("en-AU",{maximumFractionDigits:2,notation:"compact"});
 if(!delta)return "Unchanged";
 return (delta>0?"↑ +":"↓ −")+fmt.format(Math.abs(delta))+(percentMetric?" pp":"")+(percentMetric||!previous?"":" ("+(delta>0?"+":"−")+new Intl.NumberFormat("en-AU",{maximumFractionDigits:1}).format(Math.abs(delta/Math.abs(previous)*100))+"%)");
}
