import type { Impact, Problem } from "./data";

// Keep the original impact IDs as internal relationship/solver references.
// The Discovery interface presents two cost families instead of separate cost rows.
export const operatingCostImpactId="negative-financial-higher-operating-costs";
export const deliveryCostImpactId="negative-financial-higher-delivery-costs-per-close";
const legacyCostIds=new Set([
 "negative-financial-wasted-marketing-spend",
 "negative-financial-higher-cost-per-customer",
 "negative-financial-higher-marketing-costs",
 "negative-financial-higher-staffing-costs",
 "negative-financial-wasted-staffing-costs",
 "negative-financial-higher-collection-costs"
]);
export const operatingCostTypes=["Lead acquisition costs","Employee costs","Collection costs","Software costs","Outsourcing costs","Other operating costs"] as const;
export const deliveryCostTypes=["Employee delivery costs","Material costs","Outsourced delivery costs","Other direct delivery costs"] as const;
// Direct delivery-cost effects require a delivery activity; start with the
// employee-workload problems, not lead loss or conversion-rate changes alone.
const deliveryProblems=new Set(["problem-17","problem-19","problem-20","problem-28"]);
export function supportsDeliveryCost(problemId:string){return deliveryProblems.has(problemId);}
export type DisplayFinancialImpact=Impact&{costTypes?:readonly string[]};
export function displayFinancialImpacts(problem:Problem):DisplayFinancialImpact[]{
 const result:DisplayFinancialImpact[]=[];
 let inserted=false;
 for(const impact of problem.financialImpacts){
  if(!legacyCostIds.has(impact.id)){result.push(impact);continue;}
  if(inserted)continue;
  inserted=true;
  result.push({id:operatingCostImpactId,label:"Higher operating costs",costTypes:operatingCostTypes});
  if(supportsDeliveryCost(problem.id))result.push({id:deliveryCostImpactId,label:"Higher delivery costs per close",costTypes:deliveryCostTypes});
 }
 if(!inserted&&supportsDeliveryCost(problem.id))result.push({id:deliveryCostImpactId,label:"Higher delivery costs per close",costTypes:deliveryCostTypes});
 return result;
}
// One UI confirmation keeps every existing applicable relationship and
// legacy financial calculation reachable. Classifications do not add costs.
export function financialImpactSelectionIds(problem:Problem,impactId:string):string[]{
 return impactId===operatingCostImpactId?[impactId,...problem.financialImpacts.filter(i=>legacyCostIds.has(i.id)).map(i=>i.id)]:[impactId];
}
export function displayedFinancialSelectionIds(problem:Problem):string[]{
 return [...new Set(displayFinancialImpacts(problem).flatMap(i=>financialImpactSelectionIds(problem,i.id)))];
}
