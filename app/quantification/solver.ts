import type { Config } from "./config";
import {activePopulationFields,populationClassification,eventPopulation,eventKeys,type PopulationClassification} from "./population-classification";
import { algebraicConsequences, type Term } from "./algebra";
import { rangeConsequences, type QuantityBounds, type ComplementRate } from "./ranges";
import { basePopulationLinks, type PopulationLink } from "./information-links";
export type Figures=Record<string,string>;
export type Result={values:Record<string,number>; calculated:Record<string,string>; errors:string[]; blocked:Set<string>; estimated:Set<string>; bounds?:Record<string,QuantityBounds>};
export type Relation={keys:string[]; label:string; terms?:Term[]; complement?:ComplementRate; operation?:(v:Record<string,number>,key:string)=>string; impossible?:(v:Record<string,number>,key:string)=>boolean; derive:(v:Record<string,number>, key:string)=>number|undefined; valid:(v:Record<string,number>)=>boolean};
const close=(a:number,b:number)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
const div=(a:number,b:number)=>b===0?undefined:a/b;
function sum(a:string,b:string,c:string,label:string):Relation{return {keys:[a,b,c],label,terms:[{coefficient:1,keys:[a]},{coefficient:-1,keys:[b]},{coefficient:-1,keys:[c]}],operation:(v,k)=>k===a?format(v[b])+" + "+format(v[c]):k===b?format(v[a])+" − "+format(v[c]):format(v[a])+" − "+format(v[b]),derive:(v,k)=>k===a?v[b]+v[c]:k===b?v[a]-v[c]:v[a]-v[b],valid:v=>close(v[a],v[b]+v[c])};}
// a = b*c*factor. A zero divisor is indeterminate, never infinity.
export function product(a:string,b:string,c:string,factor:number,label:string):Relation{return {keys:[a,b,c],label,terms:[{coefficient:1,keys:[a]},{coefficient:-factor,keys:[b,c]}],operation:(v,k)=>{const f=factor===1?"":factor===.01?" ÷ 100":factor===1/60?" ÷ 60":" × "+format(factor);const inv=factor===1?"":factor===.01?" × 100":factor===1/60?" × 60":" ÷ "+format(factor);return k===a?format(v[b])+" × "+format(v[c])+f:format(v[a])+" ÷ "+format(v[k===b?c:b])+inv;},impossible:(v,k)=>k!==a&&v[k===b?c:b]===0&&v[a]!==0,derive:(v,k)=>k===a?v[b]*v[c]*factor:k===b?div(v[a],v[c]*factor):div(v[a],v[b]*factor),valid:v=>close(v[a],v[b]*v[c]*factor)};}
function ratio(a:string,b:string,c:string,factor:number,label:string):Relation{return product(a,b,c,factor,label);}
const validValue=(key:string,n:number)=>Number.isFinite(n)&&(key==="difference"||n>=0)&&(!["affectedPct","unaffectedPct","remainingPct"].includes(key)||n<=100);
export type AdditionalConstraint={keys:string[];message:string;violated:(values:Record<string,number>)=>boolean};
export type ZeroInference={target:string;dependencies:string[];label:string};
export type AdditionalEquations={sumLimits?:{population:string;members:string[];label:string}[];signedKeys?:string[];actualIntegerKeys?:string[];unboundedRateKeys?:string[];positiveParts?:{result:string;difference:string}[];fields:{key:string;label:string;unit:string}[];relations:Relation[];constraints?:AdditionalConstraint[];undefinedRates?:{denominator:string;rate:string}[];integerKeys?:string[];estimatedKeys?:string[];populationLinks?:PopulationLink[];inferZeros?:(values:Record<string,number>)=>ZeroInference[]};
// Entered rates and averages are nominal estimates unless explicitly declared exact.
// Actual count fields remain integer-valued when directly entered.
export type PrecisionOptions={populationClassification?:PopulationClassification;exactInputs?:ReadonlySet<string>;estimatedInputs?:ReadonlySet<string>; includeBounds?:boolean;correctionKey?:string};
export function solve(config:Config,raw:Figures,additional?:AdditionalEquations,precision:PrecisionOptions={}):Result{
 const classification=precision.populationClassification??populationClassification(config,raw);
 const complete=classification==="complete",disjoint=classification==="disjoint",overlapping=classification==="overlapping",compatible=classification!=="unverified";
 const populationExtras=activePopulationFields(config,classification);
 const labels=Object.fromEntries([...Object.values(config.fields).flat(),...populationExtras,...(additional?.fields??[])].map(f=>[f.key,f.label]));
 const integerKeys=new Set(["total","affected","unaffected","remaining","overlap","combined","recordedUnits",...populationExtras.filter(f=>f.unit!=="%").map(f=>f.key),...(additional?.integerKeys??[])]);
 const populationRateKeys=new Set(populationExtras.filter(f=>f.unit==="%").map(f=>f.key));
 const actualIntegerKeys=new Set(additional?.actualIntegerKeys??[]);
 const inherentEstimates=new Set(additional?.estimatedKeys??[]);
 const estimateInputs=new Set([...Object.values(config.fields).flat(),...populationExtras,...(additional?.fields??[])].filter(f=>f.unit==="%"||f.key==="averageMinutes"||f.key==="daily"||f.key==="moneyAverage").map(f=>f.key));
 const inputEstimated=(key:string)=>!actualIntegerKeys.has(key)&&!precision.exactInputs?.has(key)&&(precision.estimatedInputs?.has(key)||estimateInputs.has(key)||inherentEstimates.has(key));
 // Only correct machine-precision residue of an exact integral calculation.
 // Never round an estimated count to an integer.
 const nearInteger=(n:number)=>Number.isSafeInteger(Math.round(n))&&Math.abs(n-Math.round(n))<=Math.min(1e-8,8*Number.EPSILON*Math.max(1,Math.abs(n)));
 const isValid=(key:string,n:number,computed=false,estimate=false)=>(additional?.signedKeys?.includes(key)?Number.isFinite(n):validValue(key,n))&&(!additional?.fields.some(f=>f.key===key&&f.unit==="%")||additional?.unboundedRateKeys?.includes(key)||n<=100)&&(!populationRateKeys.has(key)||n<=100)&&(!integerKeys.has(key)||(estimate?Math.abs(n)<=Number.MAX_SAFE_INTEGER:computed?nearInteger(n):Number.isSafeInteger(n)));
 const numericValue=(key:string,n:number,estimate:boolean)=>n===0?0:integerKeys.has(key)&&!estimate?Math.round(n)||0:n;

 const relations:Relation[]=[];
 // All modes retain independently defined rates over the same containing
 // population. Additive identities activate only for the selected classification.
 const linearPopulation=(label:string,terms:Term[]):Relation=>{
  const keys=terms.flatMap(t=>t.keys);
  return {keys,label,terms,derive:(v,k)=>{const parts=terms.filter(t=>t.keys[0]!==k).map(t=>t.coefficient*(t.keys.length?v[t.keys[0]]:1));const n=-parts.reduce((a,b)=>a+b,0)/terms.find(t=>t.keys[0]===k)!.coefficient;const slack=16*Number.EPSILON*Math.max(1,...parts.map(Math.abs));if(n<0&&n>=-slack)return 0;if((populationRateKeys.has(k)||k==="affectedPct"||k==="unaffectedPct")&&n>100&&n<=100+slack)return 100;return n;},valid:v=>{const parts=terms.map(t=>t.coefficient*(t.keys.length?v[t.keys[0]]:1));return Math.abs(parts.reduce((a,t)=>a+t,0))<=1e-8*Math.max(1,...parts.map(Math.abs));}};
 };
 const breakdown=(total:string,components:string[],label:string)=>linearPopulation(label,[{coefficient:1,keys:[total]},...components.map(k=>({coefficient:-1,keys:[k]}))]);
 const rateSum=(keys:string[],label:string)=>linearPopulation(label,[...keys.map(k=>({coefficient:1,keys:[k]})),{coefficient:-100,keys:[]}]);
 if(config.fields.Quantity.length&&compatible){
  relations.push(ratio("affected","total","affectedPct",.01,"Affected = total × affected % ÷ 100"),ratio("unaffected","total","unaffectedPct",.01,"Unaffected = total × unaffected % ÷ 100"));
  if(complete)relations.push(sum("total","affected","unaffected","Total = affected + unaffected"),rateSum(["affectedPct","unaffectedPct"],"Affected % + unaffected % = 100"));
  if(disjoint)relations.push(breakdown("total",["affected","unaffected","remaining"],"Total = affected + unaffected + remaining"),ratio("remaining","total","remainingPct",.01,"Remaining = total × remaining % ÷ 100"),rateSum(["affectedPct","unaffectedPct","remainingPct"],"Affected % + unaffected % + remaining % = 100"));
  if(overlapping)relations.push(linearPopulation("Combined unique quantity = affected + unaffected − overlap",[{coefficient:1,keys:["combined"]},{coefficient:-1,keys:["affected"]},{coefficient:-1,keys:["unaffected"]},{coefficient:1,keys:["overlap"]}]),sum("total","combined","remaining","Total = combined unique quantity + remaining"),ratio("remaining","total","remainingPct",.01,"Remaining = total × remaining % ÷ 100"),ratio("overlap","total","overlapPct",.01,"Overlap = total × overlap % ÷ 100"),ratio("combined","total","combinedPct",.01,"Combined = total × combined % ÷ 100"),rateSum(["combinedPct","remainingPct"],"Combined unique % + remaining % = 100"),linearPopulation("Combined unique % = affected % + unaffected % − overlap %",[{coefficient:1,keys:["combinedPct"]},{coefficient:-1,keys:["affectedPct"]},{coefficient:-1,keys:["unaffectedPct"]},{coefficient:1,keys:["overlapPct"]}]));
 }
 const event=eventPopulation(config),ek=event?eventKeys(event):undefined;
 if(ek){
  relations.push(breakdown(ek.total,[ek.affected,ek.unaffected,ek.remaining],"Event population = affected + unaffected + remaining"),
   ratio(ek.affected,ek.total,ek.affectedPct,.01,"Affected events = event population × affected event % ÷ 100"),
   ratio(ek.unaffected,ek.total,ek.unaffectedPct,.01,"Unaffected events = event population × unaffected event % ÷ 100"),
   ratio(ek.remaining,ek.total,ek.remainingPct,.01,"Remaining events = event population × remaining event % ÷ 100"),
   rateSum([ek.affectedPct,ek.unaffectedPct,ek.remainingPct],"Event percentages add to 100"));
 }
 if(config.id==="problem-25")relations.push(linearPopulation("Calls with missing records = missing recordings + missing outcomes − missing both",[{coefficient:1,keys:["affected"]},{coefficient:-1,keys:["missingRecordings"]},{coefficient:-1,keys:["missingOutcomes"]},{coefficient:1,keys:["missingBoth"]}]));
 if(config.timePopulation)relations.push(product("hours",config.timePopulation,"averageMinutes",1/60,"Hours = quantity × average minutes ÷ 60"));
 if(config.fields.Frequency.length)relations.push(product("affected","days","daily",1,"Affected quantity = days × quantity per day"));
 if(config.actualKey)relations.push(sum(config.actualKey,"target","difference","Actual = target + difference"),ratio(config.actualKey,"target","targetPct",.01,"Actual = target × percentage of target ÷ 100"),{
  keys:["difference","target","targetPct"],label:"Difference = target × (percentage of target ÷ 100 − 1)",
  derive:(v,k)=>k==="difference"?v.target*(v.targetPct/100-1):k==="target"?div(v.difference,v.targetPct/100-1):v.target===0?undefined:(1+v.difference/v.target)*100,
  operation:(v,k)=>k==="difference"?format(v.target)+" × ("+format(v.targetPct)+" ÷ 100 − 1)":k==="target"?format(v.difference)+" ÷ ("+format(v.targetPct)+" ÷ 100 − 1)":"(1 + "+format(v.difference)+" ÷ "+format(v.target)+") × 100",
  impossible:(v,k)=>k==="target"&&v.targetPct===100&&v.difference!==0||k==="targetPct"&&v.target===0&&v.difference!==0,
  valid:v=>close(v.difference,v.target*(v.targetPct/100-1))
 });
 if(config.moneyPopulation)relations.push(product("moneyTotal",config.moneyPopulation,"moneyAverage",1,"Total amount = quantity × average amount"));
 if(additional)relations.push(...additional.relations);
 const complements:ComplementRate[]=relations.flatMap(rel=>rel.complement?[rel.complement]:[]);
 if(config.fields.Quantity.length&&complete)complements.push(
  {population:"total",components:["unaffected"],rate:"affectedPct",label:"Affected rate is the complement of unaffected quantity ÷ total"},
  {population:"total",components:["affected"],rate:"unaffectedPct",label:"Unaffected rate is the complement of affected quantity ÷ total"});
 if(config.fields.Quantity.length&&disjoint)for(const [rate,components] of [["affectedPct",["unaffected","remaining"]],["unaffectedPct",["affected","remaining"]],["remainingPct",["affected","unaffected"]]] as const)complements.push({population:"total",components:[...components],rate,label:"Complement of other disjoint populations"});
 const populationLinks:PopulationLink[]=config.fields.Quantity.length&&compatible?[
  {population:"total",member:"affected",kind:"subset",label:"Affected quantity cannot exceed total"},
  {population:"total",member:"unaffected",kind:"subset",label:"Unaffected quantity cannot exceed total"}
 ]:[];
 if(overlapping&&config.fields.Quantity.length)for(const [population,member] of [["total","combined"],["total","remaining"],["combined","affected"],["combined","unaffected"],["affected","overlap"],["unaffected","overlap"]])populationLinks.push({population,member,kind:"subset",label:member+" cannot exceed "+population});
 const populationGroups=config.fields.Quantity.length&&disjoint?[{population:"total",members:["affected","unaffected","remaining"],label:"Disjoint quantities cannot exceed total"}]:[];
 if(overlapping&&config.fields.Quantity.length)for(const [population,member] of [["combinedPct","affectedPct"],["combinedPct","unaffectedPct"],["affectedPct","overlapPct"],["unaffectedPct","overlapPct"]])populationLinks.push({population,member,kind:"subset",label:member+" cannot exceed "+population});
 if(ek){
  const members=[ek.affected,ek.unaffected,ek.remaining];
  populationGroups.push({population:ek.total,members,label:"Disjoint events cannot exceed required events"});
  for(const [rate,components] of [[ek.affectedPct,[ek.unaffected,ek.remaining]],[ek.unaffectedPct,[ek.affected,ek.remaining]],[ek.remainingPct,[ek.affected,ek.unaffected]]] as const)complements.push({population:ek.total,components:[...components],rate,label:"Complement of the other event classifications"});
 }
 if(config.id==="problem-25")for(const [population,member] of [["affected","missingRecordings"],["affected","missingOutcomes"],["missingRecordings","missingBoth"],["missingOutcomes","missingBoth"]])populationLinks.push({population,member,kind:"subset",label:member+" cannot exceed "+population});
 const algebra=relations.flatMap(rel=>rel.terms?[{keys:rel.keys,label:rel.label,terms:rel.terms}]:[]);
 const rateDenominators:Record<string,string>={...(compatible?{affectedPct:"total",unaffectedPct:"total",remainingPct:"total",overlapPct:"total",combinedPct:"total"}:{}),...(ek?{[ek.affectedPct]:ek.total,[ek.unaffectedPct]:ek.total,[ek.remainingPct]:ek.total}:{}),targetPct:"target",daily:"days",...Object.fromEntries((additional?.undefinedRates??[]).map(x=>[x.rate,x.denominator]))};
 const domain=(key:string):[number,number]=>[key==="difference"||additional?.signedKeys?.includes(key)?-Infinity:0,["affectedPct","unaffectedPct","remainingPct"].includes(key)||populationRateKeys.has(key)||additional?.fields.some(f=>f.key===key&&f.unit==="%")&&!additional?.unboundedRateKeys?.includes(key)?100:Infinity];
 const manual:Record<string,number>={},blocked=new Set<string>(),errors=new Set<string>();
 for(const [k,s] of Object.entries(raw)){if(!labels[k]||s.trim()==="")continue;const n=Number(s);if(!isValid(k,n,false,inputEstimated(k))){blocked.add(k);errors.add((labels[k]??k)+": invalid value.");}else manual[k]=n;}
 let values:Record<string,number>={},calculated:Record<string,string>={},estimated=new Set<string>();
 const intervals=(known:Record<string,number>)=>{
    const links=[...basePopulationLinks(config),...populationLinks,...(additional?.populationLinks??[])];
    const groups=[...populationGroups,...(additional?.sumLimits??[])];
    // Relax the integer domain only for unknown counts in components with an
    // active estimate. A manual actual count is still an exact fixed value.
    // In an exact-only component retain the existing discrete bound inference.
    const estimateReach=new Set(Object.keys(known).filter(k=>estimated.has(k)));
    const connected=[...relations.filter(rel=>!rel.keys.some(k=>blocked.has(k))).map(rel=>rel.keys),...links.filter(link=>!blocked.has(link.population)&&!blocked.has(link.member)).map(link=>[link.population,link.member]),...groups.map(x=>[x.population,...x.members])];
    let expanded=true;while(expanded){expanded=false;for(const keys of connected)if(keys.some(k=>estimateReach.has(k)))for(const k of keys)if(!estimateReach.has(k)){estimateReach.add(k);expanded=true;}}
    const exactIntegerKeys=new Set([...integerKeys].filter(k=>actualIntegerKeys.has(k)||precision.exactInputs?.has(k)||!estimateReach.has(k)||k in manual&&!estimated.has(k)));
    return rangeConsequences(algebra,known,blocked,domain,exactIntegerKeys,rateDenominators,links,complements,Object.keys(labels),config.actualKey?{actual:config.actualKey,target:"target",difference:"difference",rate:"targetPct"}:undefined,additional?.positiveParts??[],groups,new Set(["affectedPct","unaffectedPct",...populationRateKeys]));

 };
 // Rebuild from manual figures after blocking contradictory dependencies.
 for(let round=0;round<50;round++){
  values={...manual};calculated={};estimated=new Set(Object.keys(manual).filter(inputEstimated));
  const derivesEstimate=(key:string,dependencies:string[])=>!actualIntegerKeys.has(key)&&!precision.exactInputs?.has(key)&&(inherentEstimates.has(key)||dependencies.some(k=>estimated.has(k)));
  const markEstimate=(key:string,estimate:boolean)=>{if(estimate)estimated.add(key);else estimated.delete(key);};
  const roots:Record<string,Set<string>>=Object.fromEntries(Object.keys(manual).map(k=>[k,new Set([k])]));
  const active=(k:string)=>values[k]!==undefined&&!blocked.has(k)&&![...(roots[k]??[])].some(x=>blocked.has(x));
  let changed=false;
  const contradict=(keys:string[],message:string)=>{errors.add(message);for(const k of keys)for(const x of roots[k]??[]){if(!blocked.has(x)){blocked.add(x);changed=true;}}};
  for(let pass=0;pass<50;pass++){
   let added=false;
   for(const rel of relations){
    if(rel.keys.some(k=>blocked.has(k)))continue;
    const missing=rel.keys.filter(k=>!active(k));
    if(missing.length===0){if(!rel.valid(values))contradict(rel.keys,"Contradictory entries: "+rel.label+".");continue;}
    if(missing.length!==1)continue;
    const k=missing[0];if(k in manual||blocked.has(k))continue;
    const known=rel.keys.filter(x=>x!==k);if(!known.every(active))continue;
    if(rel.impossible?.(values,k)){contradict(known,"Contradictory entries: "+rel.label+".");continue;}
    const n=rel.derive(values,k);if(n===undefined)continue;
    const estimate=derivesEstimate(k,known);
    if(!isValid(k,n,true,estimate)){contradict(known,"Contradictory entries: "+rel.label+".");continue;}
    values[k]=numericValue(k,n,estimate);
    markEstimate(k,estimate);
    roots[k]=new Set(known.flatMap(x=>[...roots[x]]));
    calculated[k]=(labels[k]??k)+" = "+(rel.operation?.(values,k)??rel.label)+" = "+format(values[k])+(estimate?" (estimate)":"");
    added=true;
   }
   // Boundary cases of the approved operational equations: a zero population,
   // a zero/100% rate, or an exhausted nonnegative breakdown can force zero
   // even when several fields were initially unknown.
   if(additional?.inferZeros){
    const known=Object.fromEntries(Object.entries(values).filter(([k])=>active(k)));
    for(const inference of additional.inferZeros(known)){
     const k=inference.target;
     if(blocked.has(k)||!inference.dependencies.every(active))continue;
     if(active(k)){
      if(values[k]!==0)contradict([...inference.dependencies,k],"Contradictory entries: "+inference.label+".");
      continue;
     }
     if(k in manual)continue;
     values[k]=0;
     markEstimate(k,derivesEstimate(k,inference.dependencies));
     roots[k]=new Set(inference.dependencies.flatMap(x=>[...roots[x]]));
     calculated[k]=(labels[k]??k)+" = 0 ("+inference.label+")";
     added=true;
    }
   }
   // Run a simultaneous algebraic pass after the ordinary forward/reverse
   // routes have reached a fixed point. Re-enter the same loop on any new value.
   if(!changed&&!added){
    const known=Object.fromEntries(Object.entries(values).filter(([key])=>active(key)));
    const linear=algebraicConsequences(algebra,known,blocked,domain);
    const ranges=intervals(known);
    const deductions={results:[...linear.results,...ranges.results],conflicts:[...linear.conflicts,...ranges.conflicts]};
    for(const conflict of deductions.conflicts)if(conflict.dependencies.every(active))contradict(conflict.dependencies,"Contradictory entries: "+conflict.label+".");
    for(const inferred of deductions.results){
     const k=inferred.key;
     if(blocked.has(k)||!inferred.dependencies.every(active))continue;
     const denominator=rateDenominators[k];
     if(denominator&&active(denominator)&&values[denominator]===0)continue;
     const estimate=derivesEstimate(k,inferred.dependencies);
     if(!isValid(k,inferred.value,true,estimate)){contradict(inferred.dependencies,"Contradictory entries: "+inferred.label+".");continue;}
     if(active(k)){if(!close(values[k],inferred.value))contradict([...inferred.dependencies,k],"Contradictory entries: "+inferred.label+".");continue;}
     if(k in manual)continue;
     values[k]=numericValue(k,inferred.value,estimate);
     markEstimate(k,estimate);
     roots[k]=new Set(inferred.dependencies.flatMap(x=>[...roots[x]]));
     calculated[k]=(labels[k]??k)+" = "+format(values[k])+" (combined: "+inferred.label+")"+(estimate?" (estimate)":"");
     added=true;
    }
   }
   if(changed||!added)break;
  }
  if(compatible&&active("total"))for(const k of ["affected","unaffected"])if(active(k)&&values[k]>values.total&&!close(values[k],values.total))contradict(["total",k],"Contradictory entries: affected or unaffected quantity exceeds total.");
  const populationDenominators=[...(compatible?[["total",["affectedPct","unaffectedPct","remainingPct","overlapPct","combinedPct"]] as const]:[]),...(ek?[[ek.total,[ek.affectedPct,ek.unaffectedPct,ek.remainingPct]] as const]:[])];
  for(const [denominator,rates] of populationDenominators)if(active(denominator)&&values[denominator]===0)for(const k of rates)if(active(k)){if(k in manual)contradict([denominator,k],"Percentages are undefined when total quantity is zero.");else {delete values[k];delete calculated[k];}}
  if(active("target")&&values.target===0&&active("targetPct")){if("targetPct" in manual)contradict(["target","targetPct"],"Percentage of target is undefined when target is zero.");else{delete values.targetPct;delete calculated.targetPct;}}
  if(active("days")&&values.days===0&&active("daily")){if("daily" in manual)contradict(["days","daily"],"Frequency is undefined for a zero measurement period.");else{delete values.daily;delete calculated.daily;}}
  // Extra checks belong only to active impact equations; the original problem rules remain unchanged.
  const known=Object.fromEntries(Object.entries(values).filter(([key])=>active(key)));
  for(const constraint of additional?.constraints??[])if(constraint.violated(known))contradict(constraint.keys.filter(active),constraint.message);
  for(const {denominator,rate} of additional?.undefinedRates??[])if(active(denominator)&&values[denominator]===0&&active(rate)){
   if(rate in manual)contradict([denominator,rate],(labels[rate]??"Rate")+" is undefined when "+(labels[denominator]??"the population")+" is zero.");
   else {delete values[rate];delete calculated[rate];}
  }
  // Logical bounds must also be checked when every related value was entered.
  // Preserve manual assertions, but block their dependent calculations.
  if(!changed&&(populationLinks.length||populationGroups.length||additional?.populationLinks?.length||additional?.sumLimits?.length)){
   const limits=intervals(Object.fromEntries(Object.entries(values).filter(([key])=>active(key))));
   for(const conflict of limits.conflicts)if(conflict.dependencies.every(active))contradict(conflict.dependencies,"Contradictory entries: "+conflict.label+".");
  }
  if(!changed)break;
 }
 const result:Result={values,calculated,errors:[...errors],blocked,estimated:new Set([...estimated].filter(k=>Number.isFinite(values[k])&&!blocked.has(k)))};
 if(precision.includeBounds){
  // Consistent inputs give proactive limits. In a contradiction, use the
  // other constraints to find the range for each conflicting manual entry.
  const known=Object.fromEntries(Object.entries(values).filter(([k])=>!blocked.has(k)));
  const deduction=intervals(known);
  let bounds=deduction.conflicts.length?{}:deduction.bounds;
  if(errors.size&&precision.correctionKey&&blocked.has(precision.correctionKey)){
   // Preserve guidance based on the other figures while the most recently
   // edited entry is invalid. Do not turn these conditional bounds into
   // calculated values while the inconsistent constraint is still present.
   const remaining={...raw};delete remaining[precision.correctionKey];
   const trial=solve(config,remaining,additional,{...precision,includeBounds:false,correctionKey:undefined});
   if(!trial.errors.length){
    const allowed=solve(config,remaining,additional,{...precision,includeBounds:true,correctionKey:undefined});
    bounds={...bounds,...allowed.bounds};
   }
  }
  if(errors.size)for(const key of Object.keys(raw)){
   if(!labels[key]||raw[key].trim()===""||!blocked.has(key))continue;
   const remaining={...raw};delete remaining[key];
   const alternative=solve(config,remaining,additional,{...precision,includeBounds:false});
   if(alternative.errors.length)continue;
   if(Number.isFinite(alternative.values[key])&&!alternative.blocked.has(key)){
    bounds[key]={min:alternative.values[key],max:alternative.values[key],minReason:"Other entered figures determine this value",maxReason:"Other entered figures determine this value"};
    continue;
   }
   // Recompute the range from the remaining data, with that run's actual
   // estimate provenance, not the conflicting run's blocked inputs.
   const allowed=solve(config,remaining,additional,{...precision,includeBounds:true});
   if(allowed.bounds?.[key])bounds[key]=allowed.bounds[key];
  }
  result.bounds=bounds;
 }
 return result;
}
export function format(n:number){return String(Number(n.toPrecision(10)));}
