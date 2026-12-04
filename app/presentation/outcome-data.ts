import {known,type Numbers,type OutcomeTarget,type OutcomeSnapshot,type ProblemBank} from "./outcome-snapshot";
import type {TargetName} from "../quantification/investment-model";

export const historicalBank=[
 {id:"club-pickup",caseId:0,metric:"pickup",value:100,unit:"%",qualifier:"approx",population:"inbound calls",period:"spotlight observation",direction:"higher",source:"Case Studies pp. 4–9"},
 {id:"club-response",caseId:0,metric:"in-call response",value:1.4,unit:"seconds",qualifier:"approx",population:"conversational response",period:"spotlight observation",direction:"lower",source:"Case Studies p. 7"},
 {id:"club-total",caseId:0,metric:"total inbound calls",value:200000,unit:"calls",qualifier:"atleast",population:"four clubs",period:"reported observation",direction:"higher",source:"Case Studies pp. 4–9"},
 {id:"club-spotlight",caseId:0,metric:"total inbound calls",value:52884,unit:"calls",qualifier:"exact",population:"one club",period:"Mar 16–Oct 19 2026",direction:"higher",source:"Case Studies p. 7"},
 {id:"club-duration",caseId:0,metric:"average duration",value:43,unit:"seconds",qualifier:"approx",population:"inbound calls",period:"spotlight observation",direction:"lower",source:"Case Studies p. 7"},
 {id:"club-success",caseId:0,metric:"successful calls",value:85.8,unit:"%",qualifier:"approx",population:"all inbound calls",period:"spotlight observation",direction:"higher",source:"Case Studies p. 8"},
 {id:"club-transfer-count",caseId:0,metric:"warm transfers",value:41271,unit:"calls",qualifier:"exact",population:"all inbound calls",period:"spotlight observation",direction:"higher",source:"Case Studies p. 8"},
 {id:"club-transfer-share",caseId:0,metric:"warm transfer share",value:78,unit:"%",qualifier:"approx",population:"all inbound calls",period:"spotlight observation",direction:"higher",source:"Case Studies p. 8"},
 {id:"club-peak",caseId:0,metric:"peak daily inbound calls",value:2500,upper:3000,unit:"calls/day",qualifier:"range",population:"one club",period:"peak days",direction:"higher",source:"Case Studies p. 9"},
 {id:"club-concurrency",caseId:0,metric:"observed concurrent calls",value:8,unit:"calls",qualifier:"upto",population:"one club",period:"spotlight observation",direction:"higher",source:"Case Studies p. 9"},
 {id:"club-coverage",caseId:0,metric:"coverage",value:24,unit:"hours/day",qualifier:"exact",population:"inbound calls",period:"daily",direction:"higher",source:"Case Studies pp. 4–9"},
 {id:"true-inbound",caseId:1,metric:"inbound calls/day",value:15000,unit:"calls/day",qualifier:"atleast",population:"inbound calls",period:"daily",direction:"higher",source:"Case Studies pp. 10–13"},
 {id:"true-outbound",caseId:1,metric:"outbound attempts/day",value:18000,unit:"calls/day",qualifier:"atleast",population:"outbound attempts",period:"daily",direction:"higher",source:"Case Studies pp. 10–13"},
 {id:"true-total",caseId:1,metric:"call events/day",value:33000,unit:"calls/day",qualifier:"atleast",population:"inbound + outbound call events",period:"daily",direction:"higher",source:"Case Studies pp. 10–13"},
 {id:"true-revenue",caseId:1,metric:"additional monthly revenue",value:500000,unit:"USD/month",qualifier:"exact",population:"incremental reported revenue",period:"one month",direction:"higher",source:"Case Studies pp. 10–13"},
 {id:"solar-leads",caseId:2,metric:"monthly lead flow",value:472,unit:"leads/month",qualifier:"exact",population:"new leads",period:"monthly",direction:"higher",source:"Case Studies p. 14"},
 {id:"solar-called",caseId:2,metric:"lead contact attempts",value:100,unit:"%",qualifier:"exact",population:"new leads called",period:"reported observation",direction:"higher",source:"Case Studies p. 16"},
 {id:"solar-response",caseId:2,metric:"speed to lead",value:30,unit:"seconds",qualifier:"under",population:"new leads",period:"reported observation",direction:"lower",source:"Case Studies p. 14"},
 {id:"solar-book",caseId:2,metric:"lead-to-booking rate",value:40,unit:"%",qualifier:"approx",population:"all new leads",period:"monthly funnel",direction:"higher",source:"Case Studies pp. 14–15"},
 {id:"solar-close",caseId:2,metric:"booking-to-close rate",value:13,unit:"%",qualifier:"approx",population:"booked leads",period:"monthly funnel",direction:"higher",source:"Case Studies pp. 14–15"},
 {id:"solar-lead-close",caseId:2,metric:"lead-to-close rate",value:40*13/100,unit:"%",qualifier:"approx",population:"all new leads; derived",period:"monthly funnel",direction:"higher",source:"Case Studies pp. 14–15 (derived)"},
 {id:"solar-revenue",caseId:2,metric:"additional revenue",value:250000,unit:"USD",qualifier:"atleast",population:"reported additional revenue",period:"unspecified",direction:"higher",source:"Case Studies p. 14"},
 {id:"roof-leads",caseId:3,metric:"campaign leads",value:342,unit:"leads",qualifier:"exact",population:"Meta campaign",period:"first 30 days",direction:"higher",source:"Case Studies pp. 18–19"},
 {id:"roof-bookings",caseId:3,metric:"inspections booked",value:72,unit:"bookings",qualifier:"exact",population:"Meta campaign",period:"first 30 days",direction:"higher",source:"Case Studies pp. 18–19"},
 {id:"roof-closes",caseId:3,metric:"total jobs closed",value:48,unit:"closes",qualifier:"exact",population:"Meta campaign; total, not incremental",period:"first 30 days",direction:"higher",source:"Case Studies pp. 18–19"},
 {id:"roof-revenue",caseId:3,metric:"total revenue",value:372000,unit:"USD",qualifier:"atleast",population:"Meta campaign; total",period:"first 30 days",direction:"higher",source:"Case Studies pp. 18–19"},
 {id:"roof-book",caseId:3,metric:"lead-to-inspection rate",value:72/342*100,unit:"%",qualifier:"approx",population:"Meta campaign",period:"first 30 days",direction:"higher",source:"Case Studies pp. 18–19 (derived)"},
 {id:"roof-close",caseId:3,metric:"inspection-to-close rate",value:48/72*100,unit:"%",qualifier:"approx",population:"booked inspections",period:"first 30 days",direction:"higher",source:"Case Studies pp. 18–19 (derived)"},
 {id:"roof-lead-close",caseId:3,metric:"lead-to-close rate",value:48/342*100,unit:"%",qualifier:"approx",population:"Meta campaign",period:"first 30 days",direction:"higher",source:"Case Studies pp. 18–19 (derived)"}
] as const;
export type Historical=typeof historicalBank[number];
export const targetLabels:Record<TargetName,string>={"Buyers":"closes","Revenue":"revenue","Profit from sales":"profit from closes","Monthly costs":"operating costs"};
export const stages=[["leads","solutionLeads","currentLeads","afterLeads","leads"],["qualified","solutionQualified","currentQualified","afterQualified","qualified leads"],["bookings","solutionBookings","currentBookings","afterBookings","bookings"],["attendance","solutionAttendance","currentAttendance","afterAttendance","attended appointments"],["closes","solutionCloses","currentCloses","afterCloses","closes"]] as const;
export const rate=(numerator:number|undefined,denominator:number|undefined)=>known(numerator)&&known(denominator)&&denominator>0&&numerator>=0&&numerator<=denominator?100*numerator/denominator:undefined;
export function compare(actual:number,required:number,lower=false):{status:"above"|"meets"|"below";difference:number}{
 const difference=(lower?required-actual:actual-required);
 const equal=Math.abs(difference)<=1e-9*Math.max(1,Math.abs(actual),Math.abs(required));
 return {status:equal?"meets":difference>0?"above":"below",difference:equal?0:Math.abs(difference)};
}
// Missing inputs are pending, never evidence of a missing capability.
export type OutcomeStatus="available"|"pending"|"unsupported";
export function outcomeStatus(hasContent:boolean,canObtainContent=true):OutcomeStatus{
 return hasContent?"available":canObtainContent?"pending":"unsupported";
}
export type HistoricalComparison={record:Historical;required:number;label:string;actual:number;unit:string;requirementContext?:string};
export type ProjectionComparison={scope:string;metric:string;required:number;actual:number;unit:string;lower?:boolean;key:string;target:string};
export const discoveryScope=(s:string)=>s==="problem-13"?"problem-12":s;
export function historicalComparisons(snapshot:OutcomeSnapshot|undefined,bank:ProblemBank,solutions:Record<string,string[]>):HistoricalComparison[]{
 const result:HistoricalComparison[]=[];
 const agentFor=(ids:string[],agent:string)=>ids.some(id=>solutions[id]?.includes(agent));
 const add=(id:string,required:number|undefined,label:string,unit:string,actual?:number,requirementContext?:string)=>{
  const record=historicalBank.find(r=>r.id===id);
  if(!record||!known(required)||required<0||result.some(r=>r.record.id===id&&r.required===required&&r.label===label))return;
  result.push({record,required,label,unit,actual:actual??record.value,requirementContext});
 };
 const speed=agentFor(["problem-3","problem-5","problem-6","problem-7","problem-8","problem-28","problem-29","problem-30"],"speed");
 const inbound=agentFor(["problem-1","problem-2","problem-4","problem-28","problem-29","problem-30"],"inbound");
 // Compare only like measures: total calls with total call events, not unique leads;
 // current recorded work is a workload requirement, not extra sales.
 if(snapshot&&inbound&&known(snapshot.now.inboundCalls))add("true-inbound",snapshot.now.inboundCalls/(365/12),"average daily inbound call workload","calls/day");
 if(snapshot&&speed&&known(snapshot.now.outboundAttempts))add("true-outbound",snapshot.now.outboundAttempts/(365/12),"average daily outbound call-attempt workload","calls/day");
 const time=bank["problem-5"]?.values.target;
 if(solutions["problem-5"]?.includes("speed")&&known(time))add("solar-response",time*60,"target response time","seconds");
 for(const [pid,id,agent,label] of [["problem-1","club-pickup","inbound","required incoming call pickup rate"],["problem-6","solar-called","speed","required new-lead call coverage"]] as const){
  const v=bank[pid]?.values;
  if(solutions[pid]?.includes(agent)&&v&&known(v.total)&&known(v.target)&&v.total>0&&v.target>=0&&v.target<=v.total)add(id,100*(v.total-v.target)/v.total,label,"%");
 }
 if(snapshot)for(const t of snapshot.targets){
  if(speed&&t.name!=="Monthly costs"&&(!known(t.values.change)||t.values.change>0)){
   const req=t.requirements;
   const label=targetLabels[t.name];
   // The requirement graph uses the same marginal sales cohort throughout.
   add("solar-book",rate(req.bookings,req.leads),"required lead-to-booking rate","%",undefined,label);
   add("solar-close",rate(req.closes,req.bookings),"required booking-to-close rate","%",undefined,label);
   add("solar-lead-close",rate(req.closes,req.leads),"required lead-to-close rate","%",undefined,label);
   // Inspections are only equivalent to a booking where that population is known.
   // No automatic comparison of campaign totals or inspection-specific rates.
  }
  if((inbound||speed)&&t.name==="Revenue"&&known(t.values.change)&&t.values.change>0)add("true-revenue",t.values.change*snapshot.fx,"additional monthly revenue needed",snapshot.currency,500000*3.6725*snapshot.fx);
 }
 return result;
}
export function projectionComparisons(snapshot:OutcomeSnapshot|undefined,solutions:Record<string,string[]>):ProjectionComparison[]{
 if(!snapshot)return [];
 const out:ProjectionComparison[]=[];
 for(const [scope,v] of Object.entries(snapshot.scenarios)){
  if(!solutions[discoveryScope(scope)]?.length)continue;
  const add=(key:string,required:number|undefined,metric:string,unit:string,target:string,lower=false)=>{
   const actual=v[key];
   if(!known(required)||!known(actual))return;
   if(out.some(x=>x.scope===scope&&x.key===key&&x.required===required))return;
   out.push({scope,key,required,actual,metric,unit,target,lower});
  };
  for(const t of snapshot.targets){
   const label=targetLabels[t.name];
   if(t.name==="Monthly costs"){
    if(known(t.values.change))add("removed",t.values.change,"monthly operating costs removed","money",label);
    else add("businessCostsAfter",t.values.target,"monthly operating costs after the solution","money",label,true);
   }else{
    if(t.name==="Revenue")add("salesRevenue",t.values.change,"extra monthly revenue from closes","money",label);
    if(t.name==="Profit from sales")add("profit",t.values.change,"extra monthly profit from closes","money",label);
    for(const [key,extra,,after,stage] of stages){
     const requirement=key==="closes"&&t.name==="Buyers"?t.values.change??t.requirements[key]:t.requirements[key];
     add(extra,requirement,"extra monthly "+stage,"count",label);
     if(key==="closes"&&t.name==="Buyers"&&!known(requirement))add(after,t.values.target,"monthly closes after the solution","count",label);
    }
   }
  }
  for(const [key,req] of Object.entries(snapshot.investmentRequirements??{})){
   for(const [source,destination,label,unit] of [["netMonthly","gain","final extra monthly profit","money"],["gross","gross","monthly profit before payments","money"],["costReduction","removed","monthly operating costs removed","money"],["salesProfit","profit","extra monthly profit from closes","money"],["closes","solutionCloses","extra monthly closes","count"],["totalProfit","net","final extra profit","money"]] as const)add(destination,req[source],label,unit,key);
  }
  add("payback",snapshot.investmentTargets.targetPayback,"payback period","months","payback",true);
  add("roi",snapshot.investmentTargets.targetROI,"ROI","%","ROI");
 }
 return out;
}
