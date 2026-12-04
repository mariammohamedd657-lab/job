"use client";
import {useEffect,useMemo,useState,type ReactNode} from "react";
import {safeValues,type OutcomeSnapshot,type Numbers} from "../presentation/outcome-snapshot";
import {targetNames,editTarget,targetPeriods,monthlyFactor,packageRecommendation,type TargetPeriod,packages,paymentFinance,read,add,sub,mul,div,max,nonnegative,ceil,fmt,type Num,type TargetName,type Values} from "./investment-model";
import type {Result} from "./solver";
import {useQuantityRegistry} from "./RegistryContext";
import NumericalInput from "./NumericalInput";
import {solveInvestmentCore,solveInvestmentPayback,solveDealProfit,resolved,solveBusinessBaseline,solveCallVolume,solveTargetSales,solveTargetCosts,solveTargetInvestment,solveCurrentSales,solutionStages,baselineRates,baselineCostRoutes,targetSalesRoutes,targetStageKeys,solveHistoricalSalesFunnel,solveTargetGoal} from "./investment-equations";
import "./investment.css";
import ScenarioDropdown from "./ScenarioDropdown";
type Props={onOutcomeSnapshot?:(value:OutcomeSnapshot)=>void;onPitchTargetChange?:(value:string)=>void;result:Result;problemId:string;agentCount?:number;onHistoricalValueChange?:(key:string,value:string)=>void};
const dealFields=["averageProfit","averageRevenue","dealMargin","dealCost","dealTotalProfit","dealCloses","dealTotalRevenue","dealLow","dealHigh","dealTotalCost"] as const;
const dealHistory:Record<string,string>={averageProfit:"fin:average-profit-buyer",averageRevenue:"fin:average-revenue-buyer",dealMargin:"fin:potential-margin",dealCost:"fin:average-avoided-buyer",dealTotalProfit:"fin:buyer-total-profit",dealTotalRevenue:"fin:buyer-scope-revenue"};
const dealPeriodTotals=new Set(["dealTotalRevenue","dealTotalProfit","dealTotalCost"]);
const dealKey=(k:string)=>k==="deal-revenue"||k==="cost-revenue"?"averageRevenue":k==="cost-profit"?"averageProfit":k==="cost-closes"?"dealCloses":k;
const targetKey=(n:TargetName,k:string)=>"target:"+n+":"+k;
const targetDisplay=(name:string)=>name==="Buyers"?"Closes":name;
const amountUnit=(n:TargetName)=>n==="Buyers"?"Closes":"AED";
function Arrow({open}:{open:boolean}){return <span className={"q-arrow "+(open?"q-open":"")}><svg className="q-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m6 9 6 6 6-6"/></svg></span>}
// The existing result position doubles as a direct-entry field. Keep the
// original formatted presentation when it is not being edited.
function InvestmentValue({label,value,display,blocked,onChange,quantity,source,historical,readOnly=false,direct=false}:{label:string;value:Num;display?:string;blocked?:boolean;onChange:(value:string)=>void;quantity?:string;source?:string;historical?:string;readOnly?:boolean;direct?:boolean}){
 const [editing,setEditing]=useState(false),[emptyDraft,setEmptyDraft]=useState(false),[draft,setDraft]=useState("");
 // Keep the direct-entry header a stable text input: switching input type
 // during focus can discard a replacement of a formatted or invalid value.
 const shown=direct&&editing?draft:emptyDraft?"":editing?(value===undefined?"":String(value)):display??(value===undefined?"":fmt(value));
 return <input data-investment-quantity={quantity} data-quantity-source={source} data-shared-historical-quantity={historical} className="inv-result-value" aria-label={label+" value"} aria-invalid={blocked||undefined} type={direct?"text":editing?"number":"text"} inputMode={direct?"decimal":undefined} step="any" readOnly={readOnly} placeholder="—" value={shown} onFocus={()=>{if(direct)setDraft(display??(value===undefined?"":fmt(value)));setEditing(true);}} onBlur={()=>{setEditing(false);setEmptyDraft(false);}} onInput={e=>{
  const entered=e.currentTarget.value;
  if(direct){
   const next=entered.replace(/[,\s]/g,"");
   setDraft(next);
   if(next===""||/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(next)&&Number.isFinite(Number(next)))onChange(next);
  }else{setEmptyDraft(entered==="");onChange(entered);}
 }}/>;
}
export default function InvestmentPanels({onOutcomeSnapshot,onPitchTargetChange,result,problemId,agentCount=0,onHistoricalValueChange}:Props){
 const historicalRegistry=useQuantityRegistry();
 const [raw,setRaw]=useState<Values>({}),[selected,setSelected]=useState<TargetName[]>([]),[closed,setClosed]=useState<Record<string,boolean>>({}),[show,setShow]=useState(false);
 const [mode,setMode]=useState("Relevant quantities"),[payment,setPayment]=useState("Ownership"),[timeline,setTimeline]=useState("Standard roadmap"),[main,setMain]=useState<TargetName>("Revenue"),[runningMode,setRunningMode]=useState("Direct amount");
 const [optional,setOptional]=useState<Record<string,boolean>>({});
 const [comparisonView,setComparisonView]=useState("Solution results");
 const [requirementSources,setRequirementSources]=useState<Record<string,string>>({});
 const [targetPeriodsByName,setTargetPeriods]=useState<Partial<Record<TargetName,TargetPeriod>>>({});
 const [currency,setCurrency]=useState<"AED"|"USD">("AED");
 const gainPeriod:TargetPeriod="Monthly";
 const gainFactor=monthlyFactor(gainPeriod);
 const [discoveryOpen,setDiscoveryOpen]=useState(false);
 const [upfrontInfoOpen,setUpfrontInfoOpen]=useState(false);
 // Package scope is distinct from Discovery demand. Recompute defaults only
 // when the distinct Discovery count changes; unrelated edits keep overrides.
 type PackageName="Starter"|"Growth"|"Enterprise";
 type PackageSelection={discoveryCount:number;override?:PackageName;enterprise?:string};
 const [packageSelection,setPackageSelection]=useState<PackageSelection>({discoveryCount:agentCount});
 const selection:PackageSelection=packageSelection.discoveryCount===agentCount?packageSelection:{discoveryCount:agentCount};
 if(selection!==packageSelection)setPackageSelection(selection);
 const pkg:PackageName=selection.override??packageRecommendation(agentCount)??"Starter";
 const setPkg=(next:PackageName)=>setPackageSelection(old=>({...old,override:next}));
 const enterpriseCount=selection.enterprise??(agentCount>=4?String(agentCount):"");
 const [salesRoutes,setSalesRoutes]=useState<Partial<Record<TargetName,string>>>({});
 const [costRoute,setCostRoute]=useState<string>("Paid working hours");
 const [nowPeriods,setNowPeriods]=useState<Partial<Record<TargetName,TargetPeriod>>>({});
 const [costPeriod,setCostPeriod]=useState<TargetPeriod>("Monthly");
 const [sameSalesPopulation,setSameSalesPopulation]=useState(false);

 // Cache the pure numerical graphs by their actual inputs, not by visual
 // state. Opening a panel must not rerun the numerical solver.
 const numericalCache=useMemo(()=>new Map<string,unknown>(),[raw,problemId]);
 const cached=<Args extends unknown[],T,>(fn:(...args:Args)=>T,...args:Args):T=>{
  const key=fn.name+":"+JSON.stringify(args);
  if(numericalCache.has(key))return numericalCache.get(key) as T;
  const value=fn(...args);
  if(numericalCache.size>=128)numericalCache.delete(numericalCache.keys().next().value!);
  numericalCache.set(key,value);return value;
 };
 const methodRaw=(scope:string)=>Object.fromEntries(Object.entries(raw).filter(([k])=>k.startsWith(scope+":")).map(([k,val])=>[k.slice(scope.length+1),val]));
 const baselineInput={...methodRaw("now"),currentCosts:raw[targetKey("Monthly costs","current")]??""};
 let baseline=cached(solveBusinessBaseline,baselineInput);
 const callVolume=cached(solveCallVolume,methodRaw("now:call-volume"));
 const fx=currency==="USD"?1/3.6725:1;
 const packageDisplay=(v:Num):Num=>v===undefined?undefined:v*fx;
 const periodFor=(name:TargetName)=>targetPeriodsByName[name]??"Monthly";
 const solutionScope="solution:"+problemId+":";
 const coreAliases:Record<string,string>={"running-total":"running","call-cost":"callCost","after-costs":"costsAfter","gain-profit":"profit","gain-saved":"saved","net-period":"period","net-after":"after","net-gross":"accumGross","net-total":"totalPayments","roi-gain":"net","roi-investment":"totalPayments","cash-extra":"extraCash","cash-gain":"cash-gain","shortage":"shortage","upfront":"upfront","monthly":"monthlyCost","total":"totalPayments","sales":"profit","saved":"saved","gain":"gain","net":"net","roi":"roi","payback":"payback","otherUpfront":"otherUpfront","otherMonthly":"otherMonthly","running":"running","minutes":"minutes","minuteCost":"minuteCost","lines":"lines","whatsapp":"whatsapp","messageLeads":"messageLeads","whatsappPerLead":"whatsappPerLead","period":"period","launch":"launch","removed":"removed","invoices":"invoices","otherLost":"otherLost","cash":"cash","reserve":"reserve","businessCostsAfter":"businessCostsAfter","salesRevenue":"salesRevenue","salesCosts":"salesCosts","gross":"gross","profit":"profit","after":"after"};
 const solutionKeys=["profit","gain","net","roi","payback","shortage","accumGross","cash-gain","gross","removed","saved","costsAfter","businessCostsAfter","salesRevenue","salesCosts","invoices","otherLost",...solutionStages.flatMap(x=>[x.key,x.after,...("rate" in x?[x.rate]:[])])];
 const currentStageStore=(key:string)=>key==="currentCloses"?targetKey("Buyers","current"):"now:"+key;
 const keyFor=(k:string)=>{const canonical=coreAliases[k]??dealKey(k);if(canonical==="dealCloses")return currentStageStore("currentCloses");return solutionStages.some(x=>x.current===canonical)?currentStageStore(canonical):solutionKeys.includes(canonical)?solutionScope+canonical:canonical;};
 const update=(k:string,v:string)=>{
  const historical=historicalKey(k);
  if(historical&&onHistoricalValueChange){onHistoricalValueChange(historical,v===""?v:dealPeriodTotals.has(dealKey(k))?String(Number(v)*historyMonths):v);setRaw(old=>{const next={...old};delete next[keyFor(k)];return next;});return;}
  setRaw(old=>{k=keyFor(k);if(k.startsWith("target:")){const [,name,field]=k.split(":") as [string,TargetName,string];const prefix="target:"+name+":";const local=Object.fromEntries(Object.entries(old).filter(([key])=>key.startsWith(prefix)).map(([key,val])=>[key.slice(prefix.length),val]));const next=Object.fromEntries(Object.entries(old).filter(([key])=>!key.startsWith(prefix)));const edited=editTarget(name,local,field,v,linkCurrent(name));if(field!=="current"&&local.current!==undefined)edited.current=local.current;return {...next,...Object.fromEntries(Object.entries(edited).map(([key,val])=>[prefix+key,val]))};}const next={...old};if(v.trim()===""&&!["minuteCost","lines","whatsappPerLead"].includes(k))delete next[k];else next[k]=v;return next;});},n=(k:string)=>read(raw[keyFor(k)]),toggle=(k:string)=>setClosed(old=>({...old,[k]:!old[k]}));
 const known=(k:string):Num=>!result.blocked.has(k)&&Number.isFinite(result.values[k])?result.values[k]:undefined;
 // Existing problem-specific quantities are not automatically treated as business-wide
 // monthly totals. Only explicitly scoped historical buyer values and measurement periods are reused.
 const months=known("months"),monthly=(k:string)=>months!==undefined&&months>0?div(known(k),months):undefined;
 const historyMonths=months!==undefined&&months>0?months:1;
 const salesFactor=monthlyFactor(nowPeriods["Buyers"]??"Monthly");
 const historicalKey=(k:string):string|undefined=>{
  if(!onHistoricalValueChange)return undefined;
  const key=dealHistory[dealKey(k)];
  return key&&historicalRegistry.registry.instances[key]?key:undefined;
 };
 const dealInput:Values=Object.fromEntries(dealFields.map(key=>{const history=historicalKey(key);const currentTotal=key==="dealTotalRevenue"?read(raw[targetKey("Revenue","current")]):key==="dealTotalProfit"?read(raw[targetKey("Profit from sales","current")]):undefined;if(currentTotal!==undefined)return [key,String(currentTotal)];const value=history?read(historicalRegistry.raw[history])??known(history):read(raw[keyFor(key)]);return [key,value===undefined?"":String(history&&dealPeriodTotals.has(key)?value/historyMonths:value)];}));
 const dealHistoricalConflict=dealFields.some(key=>{const history=historicalKey(key);return !!history&&result.blocked.has(history);});
 let dealBase=cached(solveDealProfit,dealInput,{},salesFactor!==1);
 let baseDealProfit=dealHistoricalConflict?undefined:resolved(dealBase,"averageProfit");
 const currentSaleKeys:Record<string,string>={"Revenue":"revenue","Profit from sales":"profit","Buyers":"buyers"};
 const historicalCurrent=(name:TargetName):Num=>!sameSalesPopulation?undefined:name==="Revenue"?monthly("fin:buyer-scope-revenue"):name==="Profit from sales"?monthly("fin:buyer-total-profit"):name==="Buyers"?monthly("fin:total-buyers"):undefined;
 const currentSalesInput=Object.fromEntries(targetNames.filter(x=>x!=="Monthly costs").map(x=>[currentSaleKeys[x],raw[targetKey(x,"current")]??""]));
 const currentSalesFacts={revenue:read(currentSalesInput.revenue)===undefined?historicalCurrent("Revenue"):undefined,profit:read(currentSalesInput.profit)===undefined?historicalCurrent("Profit from sales"):undefined,buyers:read(currentSalesInput.buyers)===undefined?(resolved(dealBase,"dealCloses")??historicalCurrent("Buyers")):undefined,averageRevenue:dealHistoricalConflict?undefined:resolved(dealBase,"averageRevenue"),averageProfit:baseDealProfit,averageCost:dealHistoricalConflict?undefined:resolved(dealBase,"dealCost"),dealMargin:dealHistoricalConflict?undefined:resolved(dealBase,"dealMargin")};
 let currentSales=cached(solveCurrentSales,currentSalesInput,currentSalesFacts,true,salesFactor!==1);
 // Current closes and per-deal economics are one current sales population.
 // Only external historical buyer totals require population confirmation.
 // Feed missing current facts, never target or hypothetical solution values.
 const inferredDealFacts:Record<string,Num>={};
 const synchronizeDealFacts=()=>{
 if(!dealHistoricalConflict){
  const inferred:Record<string,Num>={};
  const links=[["dealCloses","buyers"],["averageRevenue","averageRevenue"],["averageProfit","averageProfit"],["dealCost","averageCost"],["dealMargin","dealMargin"]];
  for(const [deal,sales] of links){
   const value=resolved(currentSales,sales);
   if(resolved(dealBase,deal)===undefined&&!dealBase.blocked.has(deal)&&value!==undefined)inferred[deal]=value;
  }
  if(Object.keys(inferred).length){
   Object.assign(inferredDealFacts,inferred);
   dealBase=cached(solveDealProfit,dealInput,inferredDealFacts,salesFactor!==1);
   baseDealProfit=resolved(dealBase,"averageProfit");
   currentSalesFacts.averageRevenue=resolved(dealBase,"averageRevenue");
   currentSalesFacts.averageProfit=baseDealProfit;
   currentSalesFacts.averageCost=resolved(dealBase,"dealCost");
   currentSalesFacts.dealMargin=resolved(dealBase,"dealMargin");
   currentSalesFacts.buyers=resolved(dealBase,"dealCloses")??currentSalesFacts.buyers;
   currentSales=cached(solveCurrentSales,currentSalesInput,currentSalesFacts,true,salesFactor!==1);
   return true;
  }
 }
 return false;
 };
 synchronizeDealFacts();
 let inferredCurrentCloses:Num,inferredCurrentCosts:Num;
 const independentCurrent=(name:TargetName):Num=>name==="Monthly costs"?resolved(baseline,"currentCosts"):resolved(currentSales,currentSaleKeys[name]);
 const linkCurrent=(name:TargetName):Num=>independentCurrent(name)??(name==="Buyers"?inferredCurrentCloses:name==="Monthly costs"?inferredCurrentCosts:undefined);
 const targets=Object.fromEntries(targetNames.map(name=>[name,cached(solveTargetGoal,name,Object.fromEntries(["current","target","change","rate","deadline"].map(k=>[k,raw[targetKey(name,k)]??""])),linkCurrent(name))])) as Record<TargetName,ReturnType<typeof solveTargetGoal>>;
 const active=selected.includes(main)?main:selected[0];let target=active?targets[active]:undefined;
 const recurringKey=(k:string)=>k==="removed"||k==="after-costs"||k==="target-costs"||k==="savings"||k.startsWith("remove-")||k.startsWith("pool:")||["expectedRecovered","expectedBuyers","expectedProfit","expected-revenue","used-buyers","used-recovered","gain-profit","gain-saved","invoices","otherLost"].includes(k)||/^(tb|tr|tc|trev|tprofit|pb|pr|pg|pp|bb|br):/.test(k);
 const displayNumber=(v:Num,scale:number)=>{
  if(v===undefined)return "";
  const value=v*scale,nearest=Math.round(value);
  // Remove floating-point residue only; do not round meaningful fractions or
  // feed display normalization back into the stored figures.
  return String(Number.isSafeInteger(nearest)&&Math.abs(value-nearest)<=8*Number.EPSILON*Math.max(1,Math.abs(value))?nearest:value);
 };
 const row=(label:string,k:string,unit="AED",value:Num=n(k),locked=false,formula?:string,text?:string)=>{
  const investment=!k.startsWith("target:")||label==="Current costs";
  const periodic=label==="Current costs"||recurringKey(k);
  const monetary=unit==="AED"||unit==="AED/month";
  const periodDeal=dealKey(k)==="dealCloses"||dealPeriodTotals.has(dealKey(k));
  const scale=(investment&&monetary?fx:1)/(periodDeal?salesFactor:periodic?gainFactor:1);
  const shownUnit=investment&&monetary?currency+(unit==="AED/month"?"/month":""):unit;
  const canonical=coreAliases[k];
  const dealField=dealFields.find(key=>key===dealKey(k));
  const resultKey=dealField??(label==="Current costs"?"currentCosts":canonical);
  const calculation=core;
  const payMatch=/^(tp|ng|bg):(.+)$/.exec(k);
  const payResult=payMatch?payMethod:undefined;
  const boundKey=payMatch?({tp:"deadline",ng:"netMonthly",bg:"gross"} as Record<string,string>)[payMatch[1]]:resultKey;
  const historical=historicalKey(k);
  const source=dealField?dealResult:historical?result:payResult??calculation;
  const sharedValue=dealField?resolved(dealResult,dealField):payMatch?value:canonical?resolved(core,canonical):value;
  const lockedNow=(locked&&!canonical&&!historical)||k==="launch"&&timeline==="Standard roadmap"||text!==undefined;
  const historyManual=historical?read(historicalRegistry.raw[historical]):undefined;
  const manual=historical?(historyManual!==undefined&&dealPeriodTotals.has(dealKey(k))?historyManual/historyMonths:historyManual)??(dealField?undefined:read(raw[keyFor(k)])):read(raw[keyFor(k)]);
  const stored=k==="launch"&&timeline==="Standard roadmap"?1:lockedNow?sharedValue:manual??sharedValue;
  const limitKey=dealField??historical??boundKey;
  const range=limitKey?source.bounds?.[limitKey]:undefined,blocked=!!limitKey&&source.blocked.has(limitKey);
  let hint=range&&(stored===undefined||blocked)?[range.min!==undefined?"Min: "+(range.minExclusive?"> ":"")+fmt(range.min*scale):"",range.max!==undefined?"Max: "+(range.maxExclusive?"< ":"")+fmt(range.max*scale):""].filter(Boolean).join(" · "):"";
  if(dealField==="dealLow"||dealField==="dealHigh"){
   const candidates=(dealField==="dealLow"?["averageRevenue","dealHigh"]:["averageRevenue","dealLow"]).map(key=>read(dealInput[key])??resolved(dealResult,key)).filter((x):x is number=>x!==undefined);
   if(candidates.length)hint=(dealField==="dealLow"?"Max: "+fmt(Math.min(...candidates)*scale):"Min: "+fmt(Math.max(...candidates)*scale));
  }
  const upfrontInfo=k==="otherUpfront",FieldWrapper=upfrontInfo?"div":"label";
  return <div className="q-field inv-field" key={k+label}><FieldWrapper className={upfrontInfo?"inv-upfront-field-row":undefined}>{upfrontInfo?<span className="inv-upfront-label"><span>{label}</span><button type="button" className="inv-upfront-info-button" aria-label="Possible other upfront payments" aria-expanded={upfrontInfoOpen} aria-controls="inv-upfront-info" onClick={()=>setUpfrontInfoOpen(v=>!v)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.5" r=".7" fill="currentColor" stroke="none"/></svg></button></span>:<span>{label}</span>}{dealField?<NumericalInput aria-label={label} data-investment-quantity={k} data-quantity-source={manual!==undefined?"manual":stored!==undefined?"calculated":"unknown"} data-shared-historical-quantity={historical} aria-invalid={blocked||undefined} step="any" value={displayNumber(stored,scale)} className={manual===undefined&&stored!==undefined?"q-calculated":""} placeholder="—" onValueChange={next=>update(k,next===""?"":String(Number(next)/scale))}/>:<input aria-label={label} data-investment-quantity={k} data-quantity-source={manual!==undefined?"manual":stored!==undefined?"calculated":"unknown"} data-shared-historical-quantity={historical} aria-invalid={blocked||undefined} type={text!==undefined?"text":"number"} step="any" value={text??displayNumber(stored,scale)} readOnly={lockedNow} className={lockedNow?"inv-locked":manual===undefined&&stored!==undefined?"q-calculated":""} placeholder="—" onChange={e=>{if(!lockedNow)update(k,e.target.value===""?"":String(Number(e.target.value)/scale));}}/>}<span className="q-unit">{shownUnit}</span></FieldWrapper>{hint&&<div className={"q-limits"+(blocked?" q-limits-conflict":"")}>{hint}</div>}{show&&formula&&<div className="q-formula">{formula} = {fmt(mul(stored,scale))} {shownUnit}</div>}</div>;
 };
 const targetHint=(name:TargetName,field:string,factor:number)=>{
  const t=targets[name],saving=name==="Monthly costs",bound=field==="target"?t.current:field==="current"?t.target:undefined;
  if(bound!==undefined)return (field==="target"?!saving:saving)?"Min: > "+fmt(bound/factor):"Max: < "+fmt(bound/factor);
  if(field==="change")return "Min: > 0";
  return "";
 };
 const periodRow=(label:string,name:TargetName,field:string,value:Num,locked=false)=>{
  const key=targetKey(name,field),factor=monthlyFactor(periodFor(name)),display=value===undefined?"":String(Number((value/factor).toPrecision(12)));
  const manual=read(raw[key]),blocked=targets[name].conflict&&manual!==undefined,hint=targetHint(name,field,factor);
  return <div className="q-field inv-field" key={key}><label><span>{label}</span><input type="number" step="any" aria-label={label} data-investment-quantity={key} data-quantity-source={manual!==undefined?"manual":value!==undefined?"calculated":"unknown"} aria-invalid={blocked||undefined} value={display} readOnly={locked} className={locked?"inv-locked":manual===undefined&&value!==undefined?"q-calculated":""} placeholder="—" onChange={e=>update(key,e.target.value===""?"":String(Number(e.target.value)*factor))}/><span className="q-unit">{amountUnit(name)}</span></label>{hint&&<div className={"q-limits"+(blocked?" q-limits-conflict":"")}>{hint}</div>}</div>;
 };
 const calc=(label:string,k:string,value:Num,unit="AED",formula?:string)=>row(label,k,unit,value,true,formula);
 const choices=(options:readonly string[],value:string,onChange:(v:string)=>void,display:(v:string)=>string=v=>v)=><div className="inv-options">{options.map(x=><button key={x} type="button" aria-pressed={value===x} onClick={()=>onChange(x)}>{display(x)}</button>)}</div>;
 const dropdown=(label:string,options:readonly string[],value:string,onChange:(v:string)=>void)=><ScenarioDropdown label={label} options={options} value={value} onChange={onChange}/>;
 const check=(label:string,k:string)=><label className="inv-check"><input type="checkbox" checked={!!optional[k]} onChange={e=>setOptional(old=>({...old,[k]:e.target.checked}))}/>{label}</label>;
 const section=(id:string,title:string,body:ReactNode,defaultOpen=true)=><section className="inv-section" key={id}><button type="button" className="inv-header" aria-expanded={closed[id]===undefined?defaultOpen:!closed[id]} onClick={()=>setClosed(old=>({...old,[id]:old[id]===undefined?defaultOpen:!old[id]}))}>{title}<Arrow open={closed[id]===undefined?defaultOpen:!closed[id]}/></button><div className="inv-body" hidden={!(closed[id]===undefined?defaultOpen:!closed[id])}>{body}</div></section>;
 const packagePrice=(label:string,key:string,value:Num,locked:boolean,monthlyPrice=false)=><div className="q-field inv-field"><label><span>{label}</span><input type="number" step="any" aria-label={label} data-investment-quantity={key} value={packageDisplay(value)??""} readOnly={locked} className={locked?"inv-locked":""} placeholder="—" onChange={e=>{if(!locked)update(key,e.target.value===""?"":String(Number(e.target.value)/fx));}}/><span className="q-unit">{currency}{monthlyPrice?"/month":""}</span></label></div>;
 const fixed=pkg==="Enterprise"?undefined:packages[pkg];
 const upKey=payment==="Ownership"?"enterpriseOwnership":"enterpriseSetup",fixedFee=payment==="Ownership"?fixed?.ownership:fixed?.setup;
 // Direct historical per-buyer amounts and conversion rates use the original
 // scoped registry entry, not a second manual fact. Never write a hypothetical
 // scenario result back to historical data. Period-normalized opportunity counts
 // remain read transfers until their measurement scope is explicitly verified.
 const solutionFacts={averageRevenue:dealHistoricalConflict?undefined:resolved(dealBase,"averageRevenue"),averageCost:dealHistoricalConflict?undefined:resolved(dealBase,"dealCost"),averageProfit:baseDealProfit,currentCloses:independentCurrent("Buyers")};
 const facts={packageFee:fixedFee??n(upKey),subscription:payment==="Ownership"?0:fixed?.monthly??n("enterpriseMonthly"),launch:timeline==="Standard roadmap"?1:undefined,period:undefined,profit:undefined,currentCosts:independentCurrent("Monthly costs"),invoices:optional.invoices?undefined:0,otherLost:optional.otherLost?undefined:0};
 const coreRaw={...raw};for(const key of solutionKeys)coreRaw[key]=raw[keyFor(key)]??"";for(const stage of solutionStages)coreRaw[stage.current]=stage.current==="currentCloses"&&currentSales.blocked.has("buyers")?"":raw[currentStageStore(stage.current)]??"";for(const key of baselineRates)coreRaw[key]=raw["now:"+key]??"";for(const key of ["averageRevenue","averageCost","averageProfit"])delete coreRaw[key];
 let core=cached(solveInvestmentCore,coreRaw,facts,runningMode==="Cost breakdown",true,solutionFacts,true);
 // Re-enter the actual current sales and deal graphs when the funnel supplies
 // a missing current count. Rebuild every render from original manual facts.
 for(let pass=0;pass<5;pass++){
  let changed=false;
  inferredCurrentCloses=currentSales.blocked.has("buyers")?undefined:resolved(core,"currentCloses");
  inferredCurrentCosts=baseline.blocked.has("currentCosts")?undefined:resolved(core,"currentCosts");
  if(inferredCurrentCloses!==undefined&&resolved(currentSales,"buyers")===undefined&&!currentSales.blocked.has("buyers")){
   currentSalesFacts.buyers=inferredCurrentCloses;
   currentSales=cached(solveCurrentSales,currentSalesInput,currentSalesFacts,true,salesFactor!==1);
   changed=true;
  }
  if(synchronizeDealFacts()){
   solutionFacts.averageRevenue=dealHistoricalConflict?undefined:resolved(dealBase,"averageRevenue");
   solutionFacts.averageCost=dealHistoricalConflict?undefined:resolved(dealBase,"dealCost");
   solutionFacts.averageProfit=dealHistoricalConflict?undefined:resolved(dealBase,"averageProfit");
   changed=true;
  }
  const currentCloses=independentCurrent("Buyers");
  if(currentCloses!==undefined&&solutionFacts.currentCloses===undefined){
   solutionFacts.currentCloses=currentCloses;changed=true;
  }
  if(inferredCurrentCosts!==undefined&&resolved(baseline,"currentCosts")===undefined&&!baseline.blocked.has("currentCosts")){
   baseline=cached(solveBusinessBaseline,{...baselineInput,currentCosts:String(inferredCurrentCosts)});
   facts.currentCosts=resolved(baseline,"currentCosts");changed=true;
  }
  if(!changed)break;
  core=cached(solveInvestmentCore,coreRaw,facts,runningMode==="Cost breakdown",true,solutionFacts,true);
 }
 const v=(key:string)=>resolved(core,key);
 const historicalFunnel=cached(solveHistoricalSalesFunnel,coreRaw,independentCurrent("Buyers"));
 const baselineRateValues=Object.fromEntries(baselineRates.map(k=>[k,resolved(historicalFunnel,k)]));
 const b=v;
 inferredCurrentCloses=currentSales.blocked.has("buyers")?undefined:v("currentCloses");
 inferredCurrentCosts=baseline.blocked.has("currentCosts")?undefined:v("currentCosts");
 for(const name of targetNames){
  const actual=linkCurrent(name);
  if(actual!==undefined)targets[name]=cached(solveTargetGoal,name,Object.fromEntries(["current","target","change","rate","deadline"].map(k=>[k,raw[targetKey(name,k)]??""])),actual);
 }
 const dealResult=dealBase;
 const avgRevenue=dealHistoricalConflict?undefined:resolved(dealResult,"averageRevenue"),avgProfit=dealHistoricalConflict?undefined:resolved(dealResult,"averageProfit");
 // A feasible loss is a business warning, not an invalid numerical input.
 const limitHint=(r:Result,key:string,scale=1)=>{
  const range=r.bounds?.[key];
  return range&&(resolved(r,key)===undefined||r.blocked.has(key))?[range.min!==undefined?"Min: "+(range.minExclusive?"> ":"")+fmt(range.min*scale):"",range.max!==undefined?"Max: "+(range.maxExclusive?"< ":"")+fmt(range.max*scale):""].filter(Boolean).join(" · "):"";
 };
 const dealRevenueBlocked=["averageRevenue","dealLow","dealHigh","dealTotalRevenue"].some(k=>dealResult.blocked.has(k))||dealHistoricalConflict;
 const dealProfitBlocked=["averageProfit","dealMargin","dealTotalProfit"].some(k=>dealResult.blocked.has(k))||dealHistoricalConflict;
 const dealCostBlocked=["dealCost","dealTotalCost"].some(k=>dealResult.blocked.has(k))||dealHistoricalConflict;
 const dealGuidance=(key:string,blocked:boolean,children:readonly [string,string,number][],fallback:string)=>{
  const hint=limitHint(dealResult,key,fx);
  const childHints=blocked?children.filter(([k])=>dealResult.blocked.has(k)).map(([k,label,scale])=>{const h=limitHint(dealResult,k,scale);return h?label+": "+h:"";}).filter(Boolean):[];
  const amount=(k:string)=>read(dealInput[k])??resolved(dealResult,k);
  const low=amount("dealLow"),high=amount("dealHigh"),average=amount("averageRevenue");
  const rangeGuidance=key==="averageRevenue"?[low!==undefined?"Min: "+fmt(low*fx):"",high!==undefined?"Max: "+fmt(high*fx):"",low!==undefined&&high!==undefined&&low>high?"Lowest deal size exceeds highest deal size.":"",average!==undefined&&high!==undefined&&average>high?"Average deal size exceeds highest deal size.":"",average!==undefined&&low!==undefined&&average<low?"Average deal size is below lowest deal size.":""].filter(Boolean).join(" · "):"";
  const guidance=[blocked&&(!dealResult.blocked.has(key)||!hint)?childHints.join(" · ")||(!rangeGuidance?fallback:""):hint,rangeGuidance].filter(Boolean).join(" · ");
  return (guidance||hint)?<div className="inv-body"><div className={"q-limits"+(blocked?" q-limits-conflict":"")}>{guidance||hint}</div></div>:null;
 };
 const upfront=b("upfront"),monthlyCost=b("monthlyCost"),launch=b("launch"),period=b("period"),removed=b("removed"),saved=b("saved"),extras=b("extras");
 const methodScope=(name:TargetName)=>"method:"+name;
 const salesRoute=(name:TargetName)=>salesRoutes[name]??"Full sales process";
 const costSpec=baselineCostRoutes.find(x=>x.name===costRoute)??baselineCostRoutes[0];
 const targetMethods=new Map<TargetName,Result>();
 for(const name of targetNames){
  const t=targets[name],scope=methodScope(name)+(name==="Monthly costs"?":"+costRoute:"");
  const avg=name==="Revenue"?(dealHistoricalConflict?undefined:resolved(dealBase,"averageRevenue")):baseDealProfit;
  const currentCloses=!currentSales.blocked.has("buyers")&&!historicalFunnel.blocked.has("currentCloses")?resolved(historicalFunnel,"currentCloses")??independentCurrent("Buyers"):undefined;
  const safeEconomics=!dealHistoricalConflict&&!dealBase.blocked.has(name==="Revenue"?"averageRevenue":"averageProfit")&&!currentSales.blocked.has(currentSaleKeys[name]);
  const solveMethod=(goal:typeof t)=>name==="Monthly costs"?cached(solveTargetCosts,methodRaw(scope),goal.conflict?undefined:goal.change,resolved(baseline,costSpec.average)):cached(solveTargetSales,methodRaw(scope),{change:goal.conflict?undefined:goal.change,average:avg,rates:baselineRateValues,current:goal.conflict?undefined:goal.current,target:goal.conflict?undefined:goal.target,currentCloses:goal.conflict||!safeEconomics?undefined:currentCloses},name,salesRoute(name));
  let r=solveMethod(t);
  if(!t.conflict&&!r.errors.length){
   const inputs=Object.fromEntries(["current","target","change","rate","deadline"].map(k=>[k,raw[targetKey(name,k)]??""]));
   for(const [field,key] of [["current","baselineAmount"],["target","targetAmount"],["change","change"]] as const){
    const inferred=resolved(r,key);
    if(t[field]===undefined&&inferred!==undefined)inputs[field]=String(inferred);
   }
   targets[name]=cached(solveTargetGoal,name,inputs,linkCurrent(name));
   // Re-enter after the rate/target equations determine additional values.
   r=solveMethod(targets[name]);
  }
  targetMethods.set(name,r);
 }
 target=active?targets[active]:undefined;
 const pitchPeriod=active?periodFor(active):"Monthly";
 const interval={Daily:"a day",Weekly:"a week",Monthly:"a month",Yearly:"a year"}[pitchPeriod];
 const targetAmount=target?.target;
 let pitchTarget="";
 if(active && targetAmount!==undefined && !target?.conflict){
  const amount=fmt(targetAmount/monthlyFactor(pitchPeriod));
  const metric=active==="Monthly costs"?"operating costs":targetDisplay(active).toLowerCase();
  pitchTarget=active==="Buyers"?amount+" closes "+interval:"AED "+amount+" in "+metric+" "+interval;
 }
 useEffect(()=>{onPitchTargetChange?.(pitchTarget);},[onPitchTargetChange,pitchTarget]);

 const buyersForProfit=(amount:Num)=>amount===undefined?undefined:amount<=0?0:avgProfit!==undefined&&avgProfit>0?ceil(div(amount,avgProfit)):undefined;
 const requirementCache=new Map<TargetName,ReturnType<typeof makeRequirements>>();
 function makeRequirements(name:TargetName){
  const t=targets[name],targetPayback=optional.payback?n("targetPayback"):undefined,manualNet=n("ng:"+name),manualGross=n("bg:"+name);
  const solved=cached(solveInvestmentPayback,{deadline:targetPayback===undefined?"":String(targetPayback),requiredNet:raw["ng:"+name]??"",requiredGross:raw["bg:"+name]??""},{upfront,monthlyCost,launch,deadline:targetPayback===undefined&&manualNet===undefined&&manualGross===undefined?t.deadline:undefined});
  const {deadline,after,netNeeded,gainNeeded,conflict}=solved,total=add(upfront,mul(monthlyCost,after));
  const requiredMethod=targetMethods.get(name);
  const targetBuyers=name==="Monthly costs"?0:t.conflict||!requiredMethod?undefined:ceil(nonnegative(resolved(requiredMethod,"closes")));
  const payProfit=conflict?undefined:nonnegative(sub(sub(gainNeeded,removed),extras)),payBuyers=buyersForProfit(payProfit),both=max(targetBuyers,payBuyers);
  
  const targetRemove=name==="Monthly costs"?add(t.change,monthlyCost):undefined,payRemove=nonnegative(sub(gainNeeded,extras));
  return {t,deadline,after,total,gainNeeded,netNeeded,conflict,targetBuyers,payBuyers,both,payProfit,targetRemove,payRemove,solverResult:solved.result};
 }
 const requirements=(name:TargetName)=>{const cached=requirementCache.get(name);if(cached)return cached;const r=makeRequirements(name);requirementCache.set(name,r);return r;};
 const req=requirements(active??main),roiTarget=optional.roi?n("roiTarget"):undefined;
 const profit=v("profit");
 const upFee=fixedFee??v("packageFee"),subFee=payment==="Ownership"?0:fixed?.monthly??v("subscription"),callCost=v("callCost");
 // Retain the nonlinear cash timing calculation. Core financial quantities
 // are resolved by the same solver as the problem and impact panels.
 const timing=paymentFinance(v("upfront"),v("monthlyCost"),v("period"),v("launch"),profit,v("saved"),v("extras"),v("cash"),v("reserve"),n("cash-gain"));
 const financial={...timing,after:v("after"),total:v("totalPayments"),gain:v("gain"),gross:v("gross"),net:v("net"),roi:v("roi"),payback:v("payback"),shortage:v("shortage"),cashGain:v("cash-gain")};

 // A target's supporting method is solved once and shared by its UI and comparison.
 const payName=active??main;
 const payRaw={...methodRaw("method:payback"),netMonthly:raw["ng:"+payName]??"",gross:raw["bg:"+payName]??""};
 const payFacts={launch,upfront,monthlyCost,averageProfit:baseDealProfit,otherNetGains:extras};
 const explicitPayback=n("targetPayback");
 let payMethod=cached(solveTargetInvestment,payRaw,{...payFacts,deadline:explicitPayback},false);
 if(explicitPayback===undefined&&resolved(payMethod,"deadline")===undefined&&!payMethod.blocked.has("deadline")&&!payMethod.errors.length&&req.deadline!==undefined){
  payMethod=cached(solveTargetInvestment,payRaw,{...payFacts,deadline:req.deadline},false);
 }
 const roiMethod=cached(solveTargetInvestment,methodRaw("method:roi"),{roi:roiTarget,after:financial.after,totalPayments:financial.total,upfront,monthlyCost,averageProfit:baseDealProfit,otherNetGains:extras},true);
 const payTargetResolved=resolved(payMethod,"deadline");
 const roiTargetResolved=resolved(roiMethod,"roi");
 const money=(v:Num,recurring=false)=>fmt(mul(v,fx/(recurring?gainFactor:1)))+" "+currency,bad=(x:Num)=>x!==undefined&&x<0;

 // Outcome consumes the underlying graphs, never the values shown in Target comparison mode.
 const snapshotNow:Numbers={...safeValues(baseline),...safeValues(callVolume),...safeValues(historicalFunnel),...safeValues(currentSales),averageRevenue:avgRevenue,averageProfit:avgProfit,dealCost:dealCostBlocked?undefined:resolved(dealResult,"dealCost"),dealMargin:dealProfitBlocked?undefined:resolved(dealResult,"dealMargin"),currentCloses:historicalFunnel.blocked.has("currentCloses")||currentSales.blocked.has("buyers")?undefined:resolved(historicalFunnel,"currentCloses")??independentCurrent("Buyers")};
 const snapshotTargets=selected.map(name=>{
  const t=targets[name],method=targetMethods.get(name)!;
  const values:Numbers={};
  if(!t.conflict)for(const field of ["current","target","change","rate","deadline"] as const)if(!t.blocked.has(field))values[field]=t[field];
  return {name,period:periodFor(name),values,requirements:t.conflict?{}:safeValues(method),costRoute:name==="Monthly costs"?costRoute:undefined};
 });
 const scopes=new Set([problemId,...Object.keys(raw).flatMap(key=>{const m=/^solution:(problem-\d+):/.exec(key);return m?[m[1]]:[]})]);
 const scenarios:Record<string,Numbers>={};
 if(onOutcomeSnapshot)for(const scope of scopes){
  if(!Object.keys(raw).some(k=>k.startsWith("solution:"+scope+":")&&read(raw[k])!==undefined))continue;
  if(scope===problemId){scenarios[scope]=safeValues(core);continue;}
  // Re-solve saved scenarios with current global facts, never aggregate overlapping populations.
  // Scoped deal-history transfers cannot be reused for a different problem.
  const scopedRaw={...coreRaw};
  for(const key of solutionKeys)scopedRaw[key]=raw["solution:"+scope+":"+key]??"";
  const scopedFacts={...solutionFacts,averageRevenue:historicalKey("averageRevenue")?undefined:solutionFacts.averageRevenue,averageCost:historicalKey("dealCost")?undefined:solutionFacts.averageCost,averageProfit:dealFields.some(key=>historicalKey(key))?undefined:solutionFacts.averageProfit};
  scenarios[scope]=safeValues(cached(solveInvestmentCore,scopedRaw,facts,runningMode==="Cost breakdown",false,scopedFacts,true));
 }
 // Costs can be known before a scenario is populated. Do not turn that into projected returns.
 const investmentTargets:Numbers={targetPayback:optional.payback?payTargetResolved:undefined,targetROI:optional.roi?roiTargetResolved:undefined,upfront:v("upfront"),monthlyCost:v("monthlyCost"),period:v("period"),launch:v("launch"),after:v("after"),totalPayments:v("totalPayments"),cash:v("cash"),reserve:v("reserve"),extraCash:v("extraCash")};
 const investmentRequirements={...(optional.payback?{payback:safeValues(payMethod)}:{}),...(optional.roi?{roi:safeValues(roiMethod)}:{})};
 const snapshot:OutcomeSnapshot={scope:problemId,currency,fx,active,now:snapshotNow,targets:snapshotTargets,investmentTargets,investmentRequirements,scenarios};
 const snapshotJson=JSON.stringify(snapshot);
 useEffect(()=>{onOutcomeSnapshot?.(JSON.parse(snapshotJson) as OutcomeSnapshot);},[onOutcomeSnapshot,snapshotJson]);

 // Comparison uses existing target quantities, never solution-result storage.
 type ComparisonStatus="met"|"miss"|"unknown";
 const comparing=comparisonView==="Target comparison";
 const compareAmount=(actual:Num,required:Num,lower=false):ComparisonStatus=>{
  if(actual===undefined||required===undefined||!Number.isFinite(actual)||!Number.isFinite(required))return "unknown";
  const delta=actual-required,eq=Math.abs(delta)<=1e-9*Math.max(1,Math.abs(actual),Math.abs(required));
  return eq||(lower?delta<0:delta>0)?"met":"miss";
 };
 const primaryComparisons=new Map<string,ComparisonStatus>();
 if(comparing){
  for(const name of selected){
   const t=targets[name],isCost=name==="Monthly costs",isCloses=name==="Buyers";
   const key=isCost?"businessCostsAfter":isCloses?"solutionCloses":name==="Revenue"?"salesRevenue":"profit";
   const invalid=t.conflict;
   const current=linkCurrent(name),extra=v(key);
   const total=isCost?v(key):isCloses?v("afterCloses"):add(current,extra);
   const hasTotal=t.target!==undefined;
   const explicitlyChange=read(raw[targetKey(name,"change")])!==undefined;
   const useTotal=hasTotal&&total!==undefined;
   const useChange=!hasTotal||explicitlyChange||current!==undefined;
   const required=invalid?undefined:useTotal?t.target:useChange?t.change:undefined;
   const actual=useTotal?total:useChange?(isCost?v("removed"):extra):undefined;
   primaryComparisons.set(key,compareAmount(actual,required,isCost&&useTotal));
  }
  if(optional.payback){
   const required=payTargetResolved;
   primaryComparisons.set("payback",financial.noPayback&&required!==undefined&&!core.blocked.has("payback")?"miss":compareAmount(core.blocked.has("payback")?undefined:financial.payback,required,true));
  }
  if(optional.roi){
   primaryComparisons.set("roi",compareAmount(financial.total===undefined||financial.total<=0||financial.after===undefined?undefined:financial.roi,roiTargetResolved));
  }
 }
 const supportComparisons=new Map<string,ComparisonStatus[]>();
 if(comparing){
  for(const name of selected){
   if(name==="Monthly costs"){
    const required=targets[name].conflict?undefined:targets[name].change;
    const item=compareAmount(v("removed"),required);
    supportComparisons.set("removed",[...(supportComparisons.get("removed")??[]),item]);
    continue;
   }
   const method=targetMethods.get(name);
   solutionStages.forEach((stage,i)=>{
    if(i===4&&name==="Buyers")return; // the primary closes comparison already covers it
    const required=method&&!targets[name].conflict?resolved(method,targetStageKeys[i]):undefined;
    const comparison=compareAmount(v(stage.key),required);
    supportComparisons.set(stage.key,[...(supportComparisons.get(stage.key)??[]),comparison]);
   });
  }
  for(const [enabled,label,method] of [[optional.payback,"Payback",payMethod],[optional.roi,"ROI",roiMethod]] as const){
   if(!enabled)continue;
   const fields=[["netMonthly","gain","AED"],["gross","gross","AED"],["costReduction","removed","AED"],["salesProfit","profit","AED"],["closes","solutionCloses","Closes"]];
   if(label==="ROI")fields.push(["totalProfit","net","AED"]);
   for(const [requiredKey,actualKey] of fields){
    const required=resolved(method,requiredKey),item=compareAmount(v(actualKey),required);
    supportComparisons.set(actualKey,[...(supportComparisons.get(actualKey)??[]),item]);
   }
  }
 }
 const comparisonClass=(key:string)=>{
  const primary=primaryComparisons.get(key),support=supportComparisons.get(key)??[];
  const status=primary??(support.includes("miss")?"miss":support.includes("unknown")?"unknown":support.length?"met":undefined);
  return status?" inv-comparison-"+status:"";
 };
 const budgetWarning=(value:Num,key:string)=>value!==undefined&&n(key)!==undefined&&value>n(key)!?"The investment exceeds the entered budget by "+money(value-n(key)!)+".":"";
 const resultBox=(id:string,title:string,value:Num,unit:string,body:ReactNode,warning="",yellow=false,display?:string)=>{const requirement=comparisonRequirement(id);const resultBounds=core.bounds?.[coreAliases[id]],resultBlocked=core.blocked.has(coreAliases[id]),resultScale=unit==="AED"?fx:1;if(requirement){title=targetResultLabel(id,title);value=requirement.value;warning="";display=undefined;body=id==="payback"?investmentMethod("payback",true):body;}return <div className={"inv-result-block "+(resultBlocked&&!requirement?"inv-red":warning?(yellow?"inv-yellow":"inv-red"):"")} key={id}><section className={"inv-result"+comparisonClass(id)}><div className="inv-result-head"><button className="inv-header" type="button" aria-expanded={closed[id]===false} onClick={()=>setClosed(old=>({...old,[id]:old[id]===false}))}><span>{title}</span><Arrow open={closed[id]===false}/></button>{requirement?<InvestmentValue key={requirement.store??"target-empty"} direct readOnly={!requirement.store} label={title} quantity={id} source={requirement.value!==undefined?"transferred":"unknown"} blocked={requirement.blocked} value={requirement.value} display={requirement.value!==undefined?requirementFormat(requirement.value):undefined} onChange={x=>{if(requirement.store)update(requirement.store,x);}}/>:coreAliases[id]?<InvestmentValue direct label={title} quantity={id} source={read(raw[keyFor(id)])!==undefined?"manual":value!==undefined?"calculated":"unknown"} blocked={core.blocked.has(coreAliases[id])} display={display} value={mul(read(raw[keyFor(id)])??value,unit==="AED"?fx/(["saved","sales","gain"].includes(id)?gainFactor:1):1)} onChange={value=>update(id,value===""?"":String(Number(value)/(unit==="AED"?fx/(["saved","sales","gain"].includes(id)?gainFactor:1):1)))}/>:<strong>{display??fmt(mul(value,unit==="AED"?fx/(["saved","sales","gain"].includes(id)?gainFactor:1):1))}</strong>}<span className="inv-unit">{unit==="AED"?currency:unit}</span></div>{requirementSource(id)}{requirement?.bounds&&(requirement.value===undefined||requirement.blocked)&&<div className="inv-body"><div className={"q-limits"+(requirement.blocked?" q-limits-conflict":"")}>{[requirement.bounds.min!==undefined?"Min: "+requirementFormat(requirement.bounds.min):"",requirement.bounds.max!==undefined?"Max: "+requirementFormat(requirement.bounds.max):""].filter(Boolean).join(" · ")}</div></div>}{!requirement&&resultBounds&&(value===undefined||resultBlocked)&&<div className="inv-body"><div className={"q-limits"+(resultBlocked?" q-limits-conflict":"")}>{[resultBounds.min!==undefined?"Min: "+(resultBounds.minExclusive?"> ":"")+fmt(resultBounds.min*resultScale):"",resultBounds.max!==undefined?"Max: "+(resultBounds.maxExclusive?"< ":"")+fmt(resultBounds.max*resultScale):""].filter(Boolean).join(" · ")}</div></div>}<div className="inv-body" hidden={closed[id]!==false}>{body}</div></section>{warning&&<p className="inv-warning">ⓘ {warning}</p>}</div>;};
 const toggleTarget=(key:"payback"|"roi",checked:boolean)=>setOptional(old=>({...old,[key]:checked}));
 const rateLabels=["Lead-to-qualified-lead rate","Qualified-lead-to-booking rate","Booking-to-attendance rate","Attendance-to-close rate","Lead-to-close rate","Qualified-lead-to-close rate","Booking-to-close rate"];
 const avgCostLabels=["Average cost per paid working hour","Average cost per employee","Average cost per overtime hour","Average cost per paid lead","Average cost per subscription","Average cost per outsourced task"];
 const costUnits=["Hours","Employees","Hours","Leads","Subscriptions","Tasks"];
 const categories=[["staffing","Staffing costs"],["overtime","Overtime costs"],["marketing","Paid lead costs"],["software","Software subscription costs"],["outsourcing","Outsourcing costs"],["otherCosts","Other costs"]];
 const methodIds=["now:sales-process","now:call-volume",...targetNames.map(x=>"method:"+x),"method:payback","method:roi","now:rates","now:costs","now:breakdown",...categories.map(x=>"now:category:"+x[0]),...targetNames.filter(x=>x!=="Monthly costs").map(x=>"now:current:"+x)];
 const graphField=(label:string,scope:string,key:string,unit:string,r:Result,factor=1,alias?:string,fallback?:Num,locked=false)=>{
  const store=alias??scope+":"+key;
  const manual=read(raw[store]),value=locked?resolved(r,key)??fallback:manual??resolved(r,key)??fallback;
  const bounds=r.bounds?.[key],blocked=r.blocked.has(key);
  const format=scope.startsWith("method:")?requirementFormat:fmt;
  const hint=bounds&&!(blocked&&scope==="now"&&(key==="buyers"||key==="currentCloses"))&&(value===undefined||blocked)?[bounds.min!==undefined?"Min: "+(bounds.minExclusive?"> ":"")+format(bounds.min/factor):"",bounds.max!==undefined?"Max: "+(bounds.maxExclusive?"< ":"")+format(bounds.max/factor):""].filter(Boolean).join(" · "):"";
  return <div key={store+label} className="q-field inv-field"><label><span>{label}</span><input type="number" step="any" aria-label={scope.startsWith("method:")&&(key==="deadline"||key==="roi")?"Method: "+label:label} data-investment-quantity={store} data-quantity-source={locked?"transferred":manual!==undefined?"manual":value!==undefined?r.estimated.has(key)?"estimated":"calculated":"unknown"} aria-invalid={blocked||undefined} readOnly={locked} className={locked?"inv-locked":manual===undefined&&value!==undefined?"q-calculated":""} placeholder="—" value={displayNumber(value,1/factor)} onChange={e=>update(store,e.target.value===""?"":String(Number(e.target.value)*factor))}/><span className="q-unit">{unit}</span></label>{hint&&<div className={"q-limits"+(blocked?" q-limits-conflict":"")}>{hint}</div>}</div>;
 };
 const graphErrors=(r:Result)=>r.errors.length>0?<div className="inv-warning inv-red" role="alert">{r.errors.map(x=><p key={x}>{x}</p>)}</div>:null;
 const methodBox=(id:string,body:ReactNode,title="Method")=> <div className="inv-method">{section(id,title,body,false)}</div>;
 const salesMethod=(name:TargetName)=>{
  const r=targetMethods.get(name)!,scope=methodScope(name),factor=monthlyFactor(periodFor(name)),route=salesRoute(name);
  const fields=[["leads","Extra leads needed","Leads"],["qualified","Extra qualified leads needed","Leads"],["bookings","Extra bookings needed","Bookings"],["attendance","Extra attendance needed","Appointments"],["closes","Extra closes needed","Closes"]];
  const first=targetSalesRoutes.indexOf(route as typeof targetSalesRoutes[number])-1;
  return methodBox("method:"+name,<>{dropdown(targetDisplay(name)+" method",targetSalesRoutes,route,x=>setSalesRoutes(old=>({...old,[name]:x})))}{fields.filter((_,i)=>route==="Full sales process"||i===first||i===4).map(([k,label,unit])=>graphField(label,scope,k,unit,r,factor))}{graphErrors(r)}</>,"Method ("+targetDisplay(name)+")");
 };
 const costsMethod=()=>{
  const name="Monthly costs",r=targetMethods.get(name)!,scope=methodScope(name)+":"+costRoute,factor=monthlyFactor(periodFor(name));
  return methodBox("method:"+name,<>{dropdown("Costs method",baselineCostRoutes.map(x=>x.name),costRoute,setCostRoute)}{graphField(costRoute+" decrease needed",scope,"decrease",costUnits[baselineCostRoutes.indexOf(costSpec)],r,factor)}{graphErrors(r)}</>,"Method (Operating costs)");
 };
 const investmentMethod=(key:"payback"|"roi",inline=false)=>{
  const isROI=key==="roi",scope="method:"+key,activeName=active??main;
  const r=isROI?roiMethod:payMethod;
  const fields=[...(isROI?[["totalProfit","Final extra profit needed","AED"]]:[["after","Months after launch","Months"]]),["netMonthly","Final extra monthly profit needed","AED"],["gross","Extra monthly profit from closes and operating costs saved needed","AED"],["costReduction","Operating costs removed needed","AED"],["salesProfit","Extra monthly profit from closes only needed","AED"],["closes","Extra monthly closes needed","Closes"]];
  const contents=<>{graphField(isROI?"Target ROI":"Target payback period",scope,isROI?"roi":"deadline",isROI?"%":"Months",r,1,isROI?"roiTarget":"targetPayback")}{fields.map(([k,label,unit])=>graphField(label,scope,k,unit,r,1,!isROI&&k==="netMonthly"?"ng:"+activeName:!isROI&&k==="gross"?"bg:"+activeName:undefined))}{graphErrors(r)}</>;
  return inline?contents:methodBox(scope,contents);
 };
 const nowCurrent=(name:TargetName,label:string)=>{
  const factor=monthlyFactor(nowPeriods[name]??"Monthly"),key=targetKey(name,"current"),value=linkCurrent(name),id="now:current:"+name;
  const blocked=currentSales.blocked.has(currentSaleKeys[name]),loss=!blocked&&name==="Profit from sales"&&value!==undefined&&value<0;
  const hint=name==="Revenue"?limitHint(currentSales,currentSaleKeys[name],1/factor)||"Min: 0":[limitHint(currentSales,currentSaleKeys[name],1/factor),selected.includes(name)?targetHint(name,"current",factor):""].filter(Boolean).join(" · ");
  return <div key={id} className={"inv-result-block "+(blocked?"inv-red":loss?"inv-yellow":"")}><section className="inv-result"><div className="inv-result-head"><button className="inv-header" type="button" aria-expanded={closed[id]===false} onClick={()=>setClosed(old=>({...old,[id]:old[id]===false}))}><span>{label}</span><Arrow open={closed[id]===false}/></button><InvestmentValue direct label={label} quantity={key} value={div(read(raw[key])??value,factor)} blocked={currentSales.blocked.has(currentSaleKeys[name])} readOnly={historicalCurrent(name)!==undefined&&read(raw[key])===undefined} onChange={x=>update(key,x===""?"":String(Number(x)*factor))}/><span className="inv-unit">{name==="Buyers"?"Closes":amountUnit(name)}</span></div>{(hint||blocked)&&<div className="inv-body"><div className={"q-limits"+(blocked?" q-limits-conflict":"")}>{hint||"Check Current closes and "+(name==="Revenue"?"Average deal size.":"Average profit per deal.")}</div></div>}{loss&&<div className="inv-body"><p className="inv-warning">Sales generate a loss of {fmt(-value!/factor)} AED over this period.</p></div>}<div className="inv-body" hidden={closed[id]!==false}><div className="inv-target-period">{dropdown(label+" period",targetPeriods,nowPeriods[name]??"Monthly",x=>setNowPeriods(old=>({...old,[name]:x as TargetPeriod})))}</div>{name!=="Buyers"&&<><label className="inv-check"><input type="checkbox" checked={sameSalesPopulation} onChange={e=>setSameSalesPopulation(e.target.checked)}/>Each buyer represents one close in the same sales population</label></>}</div></section></div>;
 };
 const nowSalesProcess=()=>{
  const factor=monthlyFactor(nowPeriods["Buyers"]??"Monthly");
  return <div className="inv-now-group">{section("now:sales-process","Current sales process",<><div className="inv-target-period">{dropdown("Current sales process period",targetPeriods,nowPeriods["Buyers"]??"Monthly",x=>setNowPeriods(old=>({...old,Buyers:x as TargetPeriod})))}</div>{solutionStages.map(stage=>graphField("Current "+stage.label,"now",stage.current,stage.unit,historicalFunnel,factor,currentStageStore(stage.current),historicalFunnel.blocked.has(stage.current)?undefined:stage.current==="currentCloses"?linkCurrent("Buyers"):v(stage.current),stage.current==="currentCloses"&&historicalCurrent("Buyers")!==undefined))}</>,false)}</div>;
 };
 const nowCosts=()=>{
  const id="now:costs",factor=monthlyFactor(costPeriod),key=targetKey("Monthly costs","current"),value=linkCurrent("Monthly costs");
  const bounds=baseline.bounds?.currentCosts,blocked=baseline.blocked.has("currentCosts");
  const hint=bounds&&(value===undefined||blocked)?[bounds.min!==undefined?"Min: "+(bounds.minExclusive?"> ":"")+fmt(bounds.min/factor):"",bounds.max!==undefined?"Max: "+(bounds.maxExclusive?"< ":"")+fmt(bounds.max/factor):""].filter(Boolean).join(" · "):"";
  return <div data-now-costs-panel className={"inv-result-block "+(blocked?"inv-red":"")}><section className="inv-result"><div className="inv-result-head"><button className="inv-header" type="button" aria-expanded={closed[id]===false} onClick={()=>setClosed(old=>({...old,[id]:old[id]===false}))}><span>Total current operating costs</span><Arrow open={closed[id]===false}/></button><InvestmentValue direct label="Total current operating costs" quantity={key} value={div(read(raw[key])??value,factor)} blocked={baseline.blocked.has("currentCosts")} onChange={x=>update(key,x===""?"":String(Number(x)*factor))}/><span className="inv-unit">AED</span></div>{(hint||blocked)&&<div className="inv-body"><div data-current-costs-bounds className={"q-limits"+(blocked?" q-limits-conflict":"")}>{hint||"Check the Cost breakdown against Total current operating costs."}</div></div>}<div className="inv-body" hidden={closed[id]!==false}><div className="inv-target-period">{dropdown("Current costs period",targetPeriods,costPeriod,x=>setCostPeriod(x as TargetPeriod))}</div>{section("now:breakdown","Cost breakdown",<>{categories.map(([k,label])=><div key={k}>{graphField(label,"now",k,"AED",baseline,factor)}{k!=="otherCosts"&&section("now:category:"+k,label+" calculation",<>{baselineCostRoutes.map((x,i)=>x.category===k?<div key={x.name}>{graphField(x.name,"now",x.quantity,costUnits[i],baseline,x.name==="Employees"||x.name==="Software subscriptions"?1:factor)}{graphField(avgCostLabels[i],"now",x.average,"AED",baseline,x.name==="Employees"||x.name==="Software subscriptions"?factor:1)}</div>:null)}{k==="staffing"&&<p className="inv-note">Employee count and paid working hours are alternative routes, not separate staffing costs.</p>}</>,false)}</div>)}</>,false)}</div></section></div>;
 };
 // The comparison view is a live view of existing target quantities, not a
 // second forecast or a separate store. Multiple targets remain distinct.
 type Requirement={source:string;store?:string;value:Num;blocked:boolean;bounds?:NonNullable<Result["bounds"]>[string]};
 const requirementLists=new Map<string,Requirement[]>();
 const putRequirement=(key:string,requirement:Requirement)=>requirementLists.set(key,[...(requirementLists.get(key)??[]),requirement]);
 const goalRequirement=(key:string,name:TargetName,field:"target"|"change")=>{
  const t=targets[name],store=targetKey(name,field);
  putRequirement(key,{source:targetDisplay(name),store,value:read(raw[store])??(t.conflict?undefined:t[field]),blocked:t.blocked.has(field)||t.conflict,bounds:t.bounds?.[field]});
 };
 const graphRequirement=(key:string,source:string,store:string,r:Result,field:string,invalid=false)=>{
  const blocked=invalid||r.blocked.has(field);
  putRequirement(key,{source,store,value:read(raw[store])??(blocked?undefined:resolved(r,field)),blocked,bounds:r.bounds?.[field]});
 };
 if(comparing){
  for(const name of selected){
   if(name==="Revenue")goalRequirement("salesRevenue",name,"change");
   if(name==="Profit from sales")goalRequirement("profit",name,"change");
   if(name==="Monthly costs"){goalRequirement("businessCostsAfter",name,"target");goalRequirement("removed",name,"change");continue;}
   const r=targetMethods.get(name)!;
   solutionStages.forEach((stage,i)=>graphRequirement(stage.key,targetDisplay(name),methodScope(name)+":"+targetStageKeys[i],r,targetStageKeys[i],targets[name].conflict));
  }
  for(const [enabled,source,r] of [[optional.payback,"Payback",payMethod],[optional.roi,"ROI",roiMethod]] as const){
   if(!enabled)continue;
   const isROI=source==="ROI",scope=isROI?"method:roi":"method:payback";
   const fields=[["solutionCloses","closes"],["removed","costReduction"],["profit","salesProfit"],["gross","gross"],["gain","netMonthly"],...(isROI?[["net","totalProfit"],["roi","roi"]]:[["payback","deadline"]])];
   for(const [key,field] of fields){
    const store=isROI&&field==="roi"?"roiTarget":!isROI&&field==="deadline"?"targetPayback":!isROI&&field==="netMonthly"?"ng:"+payName:!isROI&&field==="gross"?"bg:"+payName:scope+":"+field;
    graphRequirement(key,source,store,r,field);
   }
  }
 }
 const targetDestinations=new Set([...solutionStages.map(stage=>stage.key),"salesRevenue","profit","businessCostsAfter","removed","gross","gain","net","payback","roi"]);
 // A blank comparison quantity must still have an editable backing field.
 // When no selected target supplies it, use the existing compatible target
 // method (Closes for the sales funnel), without selecting a target or writing
 // a hypothetical value into Solution results.
 const fallbackRequirement=(key:string):Requirement|undefined=>{
  const fromGraph=(source:string,store:string,r:Result,field:string,invalid=false):Requirement=>{const blocked=invalid||r.blocked.has(field);return {source,store,value:read(raw[store])??(blocked?undefined:resolved(r,field)),blocked,bounds:r.bounds?.[field]};};
  const fromGoal=(name:TargetName,field:"target"|"change"):Requirement=>{const t=targets[name],store=targetKey(name,field);return {source:targetDisplay(name),store,value:read(raw[store])??(t.conflict?undefined:t[field]),blocked:t.conflict||t.blocked.has(field),bounds:t.bounds?.[field]};};
  const stageIndex=solutionStages.findIndex(stage=>stage.key===key);
  if(stageIndex>=0){const name:TargetName="Buyers",field=targetStageKeys[stageIndex];return fromGraph(targetDisplay(name),methodScope(name)+":"+field,targetMethods.get(name)!,field,targets[name].conflict);}
  if(key==="salesRevenue")return fromGoal("Revenue","change");
  if(key==="profit")return fromGoal("Profit from sales","change");
  if(key==="businessCostsAfter")return fromGoal("Monthly costs","target");
  if(key==="removed")return fromGoal("Monthly costs","change");
  if(key==="gross")return fromGraph("Payback","bg:"+payName,payMethod,"gross");
  if(key==="gain")return fromGraph("Payback","ng:"+payName,payMethod,"netMonthly");
  if(key==="net")return fromGraph("ROI","method:roi:totalProfit",roiMethod,"totalProfit");
  if(key==="payback")return fromGraph("Payback","targetPayback",payMethod,"deadline");
  if(key==="roi")return fromGraph("ROI","roiTarget",roiMethod,"roi");
  return undefined;
 };
 const comparisonRequirement=(key:string):Requirement|undefined=>{
  if(!comparing||!targetDestinations.has(key))return undefined;
  const list=requirementLists.get(key)??[];
  return list.find(r=>r.source===requirementSources[key])??list.find(r=>active&&r.source===targetDisplay(active))??list[0]??fallbackRequirement(key);
 };
 const requirementSource=(key:string)=>{
  const list=requirementLists.get(key)??[],chosen=comparisonRequirement(key);
  return list.length>1&&chosen?<label className="inv-requirement-source"><span>Target</span><select aria-label={"Requirement source for "+key} value={chosen.source} onChange={e=>setRequirementSources(old=>({...old,[key]:e.target.value}))}>{list.map(r=><option key={r.source}>{r.source}</option>)}</select></label>:null;
 };
 const targetResultLabel=(key:string,label:string)=>{
  if(!comparisonRequirement(key))return label;
  if(key==="businessCostsAfter")return "New operating costs needed";
  if(key==="removed")return "Operating cost savings needed";
  if(key==="payback")return "Target payback period";
  if(key==="roi")return "Target ROI";
  return label+" needed";
 };
 const requirementFormat=(value:Num)=>value===undefined?"—":Number(value.toPrecision(10)).toLocaleString("en-US",{maximumSignificantDigits:10,useGrouping:true});
 const showTargetControl=(name:TargetName)=>selected.length===0||selected.includes(name);
 const movedTargetControls=(key:string)=>{
  // The green comparison quantities already expose these requirements.
  // Retain the operating-cost method, but do not repeat the pink amounts.
  if(!comparing||key!=="removed"||!showTargetControl("Monthly costs"))return null;
  return <div className="inv-moved-target">{costsMethod()}</div>;
 };
 const solutionResult=(key:string,label:string,unit:string,formula?:ReactNode,body?:ReactNode,warning="",yellow=false)=>{
  const scale=unit==="AED"?fx:1;
  const requirement=comparisonRequirement(key);
  label=targetResultLabel(key,label);
  if(requirement){warning="";yellow=false;formula=undefined;}
  const manual=n(key),value=requirement?requirement.value:v(key),blocked=requirement?requirement.blocked:core.blocked.has(key),bounds=requirement?requirement.bounds:core.bounds?.[key];
  const format=requirement?requirementFormat:fmt;
  const hint=bounds&&(value===undefined||blocked)?[bounds.min!==undefined?"Min: "+(bounds.minExclusive?"> ":"")+format(bounds.min*scale):"",bounds.max!==undefined?"Max: "+(bounds.maxExclusive?"< ":"")+format(bounds.max*scale):""].filter(Boolean).join(" · "):"";
  const open=closed[key]===false;
  return <div key={key} className={"inv-result-block "+(blocked||warning?(yellow&&!blocked?"inv-yellow":"inv-red"):"")}><section className={"inv-result"+comparisonClass(key)}><div className="inv-result-head">{body!==undefined?<button className="inv-header" type="button" aria-expanded={open} onClick={()=>setClosed(old=>({...old,[key]:old[key]===false}))}><span>{label}</span><Arrow open={open}/></button>:<span className="inv-header inv-direct-label">{label}</span>}<InvestmentValue key={requirement?.store??(requirement?"target-empty":"solution")} readOnly={!!requirement&&!requirement.store} direct label={label} quantity={key} source={requirement?value!==undefined?"transferred":"unknown":manual!==undefined?"manual":value!==undefined?"calculated":"unknown"} blocked={blocked} value={mul(requirement?value:manual??value,scale)} display={requirement&&value!==undefined?requirementFormat(value*scale):undefined} onChange={x=>{if(!requirement||requirement.store)update(requirement?.store??key,x===""?"":String(Number(x)/scale));}}/><span className="inv-unit">{unit==="AED"?currency:unit}</span></div>{requirementSource(key)}{body!==undefined&&<div className="inv-body" hidden={!open}>{requirement?<p className="inv-note">{requirement.source?requirement.source+" target requirement":"No corresponding target selected"}</p>:body}</div>}{(hint||show&&formula)&&<div className="inv-body">{hint&&<div className={"q-limits"+(blocked?" q-limits-conflict":"")}>{hint}</div>}{show&&formula&&<div className="q-formula">{formula}</div>}</div>}</section>{movedTargetControls(key)}{warning&&<p className="inv-warning">ⓘ {warning}</p>}</div>;
 };
 const solutionInput=(label:string,key:string,unit:string)=>graphField(label,"solution",key,unit,core,1, keyFor(key));
 const newRateNames=["","New lead-to-qualified-lead rate","New qualified-lead-to-booking rate","New booking-to-attendance rate","New attendance-to-close rate"];
 const operationalResult=(stage:typeof solutionStages[number],index:number)=>{
  const name="Extra "+stage.label,afterLabel=stage.label.charAt(0).toUpperCase()+stage.label.slice(1)+" after solution";
  const current=v(stage.current),after=v(stage.after),extra=v(stage.key),previous=solutionStages[index-1];
  const rate="rate" in stage?v(stage.rate):undefined,previousAfter=previous?v(previous.after):undefined;
  const calculation=<><div>{afterLabel} − Current {stage.label} = Extra {stage.label}</div><div>{fmt(after)} − {fmt(current)} = {fmt(extra)} {stage.unit}</div>{"rate" in stage&&<><hr/><div>{previous.label.charAt(0).toUpperCase()+previous.label.slice(1)} after solution × {newRateNames[index]} ÷ 100 = {afterLabel}</div><div>{fmt(previousAfter)} × {fmt(rate)} ÷ 100 = {fmt(after)} {stage.unit}</div><div>{newRateNames[index]} = {afterLabel} ÷ {previous.label} after solution × 100</div><div>{previousAfter===0?"The conversion rate is undefined when "+previous.label+" after solution is zero.":fmt(after)+" ÷ "+fmt(previousAfter)+" × 100 = "+fmt(rate)+"%"}</div></>}</>;
  return solutionResult(stage.key,name,stage.unit,calculation,<>{solutionInput(afterLabel,stage.after,stage.unit)}{"rate" in stage&&solutionInput(newRateNames[index],stage.rate,"%")}</>);
 };
 const resultIds=[...methodIds,"payback","upfront","monthly","total","averageRevenue","averageProfit","dealCost","shortage",...solutionStages.map(x=>x.key)];
 return <>
 <section className="inv-panel inv-target"><h3>Target</h3>{targetNames.map(name=>{const t=targets[name],isSelected=selected.includes(name),saving=name==="Monthly costs";return <div key={name} className="inv-target-item"><div className="inv-target-head"><label className="inv-check"><input type="checkbox" checked={isSelected} onChange={e=>{setSelected(old=>e.target.checked?[...old,name]:old.filter(x=>x!==name));if(e.target.checked)setClosed(old=>({...old,["target:"+name]:false}));}}/><span>{name==="Monthly costs"?"Operating costs":targetDisplay(name)}</span></label>{isSelected&&<button type="button" aria-label={"Expand or collapse "+targetDisplay(name)} onClick={()=>toggle("target:"+name)}><Arrow open={!closed["target:"+name]}/></button>}</div>{isSelected&&<div className="inv-target-body" hidden={!!closed["target:"+name]}><div className="inv-target-period"><ScenarioDropdown label={targetDisplay(name)+" period"} options={targetPeriods} value={periodFor(name)} onChange={v=>setTargetPeriods(old=>({...old,[name]:v as TargetPeriod}))}/></div>{periodRow("Target "+(saving?"operating costs":name==="Profit from sales"?"profit":targetDisplay(name).toLowerCase()),name,"target",t.target)}{row("Deadline to reach the target",targetKey(name,"deadline"),"Months",t.deadline)}</div>}</div>})}
 {(["payback","roi"] as const).map(key=>{const label=key==="payback"?"Target payback period":"Target ROI";return <div className="inv-target-item" key={key}><div className="inv-target-head"><label className="inv-check"><input type="checkbox" checked={!!optional[key]} onChange={e=>{toggleTarget(key,e.target.checked);if(e.target.checked)setClosed(old=>({...old,["target:"+key]:false}));}}/><span>{label}</span></label>{optional[key]&&<button type="button" aria-label={"Expand or collapse "+label} onClick={()=>toggle("target:"+key)}><Arrow open={!closed["target:"+key]}/></button>}</div>{optional[key]&&<div className="inv-target-body" hidden={!!closed["target:"+key]}>{key==="payback"?<>{graphField("Target payback period","target","deadline","Months",payMethod,1,"targetPayback")}{active&&n("targetPayback")===undefined&&target?.deadline!==undefined&&payTargetResolved===target.deadline&&<p className="inv-note">Uses the selected {targetDisplay(active).toLowerCase()} target deadline unless you enter a different period.</p>}{row("Final extra monthly profit needed","ng:"+(active??main),"AED",resolved(payMethod,"netMonthly"))}{row("Extra monthly profit from closes and operating costs saved needed","bg:"+(active??main),"AED",resolved(payMethod,"gross"))}{(req.conflict||payMethod.errors.length>0)&&<p className="inv-warning inv-red">The entered payback quantities contradict one another.</p>}{payTargetResolved!==undefined&&launch!==undefined&&payTargetResolved<=launch&&<p className="inv-warning inv-red">The payback deadline leaves no time after launch.</p>}</>:<>{row("Target return on investment","roiTarget","%",roiTargetResolved)}<p className="inv-note">Calculated over the payment period in Package.</p></>}{investmentMethod(key)}</div>}</div>})}</section>
  <section className="inv-panel inv-numbers" aria-label="Numbers now"><h3>Numbers now</h3>{nowSalesProcess()}
 {<div className="inv-now-group">{section("now:call-volume","Call volume",<>{graphField("Monthly inbound calls","now:call-volume","inboundCalls","Calls",callVolume)}{graphField("Monthly outbound call attempts","now:call-volume","outboundAttempts","Calls",callVolume)}{graphField("Answered outbound calls","now:call-volume","answeredOutbound","Calls",callVolume)}{graphField("Outbound answer rate","now:call-volume","outboundAnswerRate","%",callVolume)}{graphField("Total monthly call volume","now:call-volume","totalCallVolume","Calls",callVolume)}{graphErrors(callVolume)}{show&&<div className="q-formula">Total monthly call volume = inbound calls + outbound call attempts.<br/>Outbound answer rate = answered outbound calls ÷ outbound call attempts × 100.</div>}</>,false)}</div>}
 {<div className="inv-now-group">{section("now:rates","Current conversion rates",<>{baselineRates.map((key,i)=>graphField(rateLabels[i],"now",key,"%",historicalFunnel))}</>,false)}</div>}
 {<div className={"inv-result-block "+(dealRevenueBlocked?"inv-red":"")} data-deal-revenue-panel><section className="inv-result"><div className="inv-result-head"><button className="inv-header" type="button" aria-expanded={closed.averageRevenue===false} onClick={()=>setClosed(old=>({...old,averageRevenue:old.averageRevenue===false}))}><span>Average deal size</span><Arrow open={closed.averageRevenue===false}/></button><InvestmentValue direct label="Average deal size" quantity="averageRevenue" historical={historicalKey("averageRevenue")} source={read(historicalKey("averageRevenue")?historicalRegistry.raw[historicalKey("averageRevenue")!]:raw.averageRevenue)!==undefined?"manual":avgRevenue!==undefined?dealResult.estimated.has("averageRevenue")?"estimated":"calculated":"unknown"} blocked={dealResult.blocked.has("averageRevenue")||dealHistoricalConflict} value={mul(read(historicalKey("averageRevenue")?historicalRegistry.raw[historicalKey("averageRevenue")!]:raw.averageRevenue)??avgRevenue,fx)} onChange={value=>update("averageRevenue",value===""?"":String(Number(value)/fx))}/><span className="inv-unit">{currency}</span></div>{dealGuidance("averageRevenue",dealRevenueBlocked,[["dealLow","Lowest deal size",fx],["dealHigh","Highest deal size",fx],["dealTotalRevenue","Current revenue",1]],"Check the deal size range, Current revenue and Current closes.")}<div className="inv-body" hidden={closed.averageRevenue!==false}>{row("Lowest deal size","dealLow")}{row("Highest deal size","dealHigh")}<p className="inv-note">The midpoint estimates the average. Actual sales figures take priority. Use the same sales population for the range and average.</p>{dealResult.estimated.has("averageRevenue")&&<p className="inv-note">Estimated average deal size.</p>}{show&&<div className="q-formula">{dealResult.estimated.has("averageRevenue")?"(Lowest deal size + highest deal size) ÷ 2 (estimate)":dealResult.calculated.averageRevenue?.replaceAll("Total revenue from sales","Current revenue")??"Current revenue ÷ Current closes"}</div>}</div></section></div>}
 {<div className={"inv-result-block "+(dealProfitBlocked?"inv-red":avgProfit!==undefined&&avgProfit<0?"inv-yellow":"")} data-deal-profit-panel><section className="inv-result"><div className="inv-result-head"><button className="inv-header" type="button" aria-expanded={closed.averageProfit===false} onClick={()=>setClosed(old=>({...old,averageProfit:old.averageProfit===false}))}><span>Average profit per deal</span><Arrow open={closed.averageProfit===false}/></button><InvestmentValue direct label="Average profit per deal" quantity="averageProfit" source={read(historicalKey("averageProfit")?historicalRegistry.raw[historicalKey("averageProfit")!]:raw.averageProfit)!==undefined?"manual":avgProfit!==undefined?"calculated":"unknown"} blocked={dealResult.blocked.has("averageProfit")||dealHistoricalConflict} value={mul(read(historicalKey("averageProfit")?historicalRegistry.raw[historicalKey("averageProfit")!]:raw.averageProfit)??avgProfit,fx)} onChange={value=>update("averageProfit",value===""?"":String(Number(value)/fx))}/><span className="inv-unit">{currency}</span></div>{dealGuidance("averageProfit",dealProfitBlocked,[["dealMargin","Profit margin",1],["dealTotalProfit","Current profit from sales",1]],"Check Average deal size, Average delivery cost per deal and Profit margin.")}{!dealProfitBlocked&&avgProfit!==undefined&&avgProfit<0&&<div className="inv-body"><p className="inv-warning">The business loses {fmt(-avgProfit*fx)} {currency} per deal.</p></div>}<div className="inv-body" hidden={closed.averageProfit!==false}>{row("Profit margin","dealMargin","%")}<p className="inv-note">Use the same sales population and measurement period for Current profit from sales and Current closes. Existing buyer figures apply when each buyer represents one deal. Exclude solution payments from deal profit.</p>{show&&<div className="q-formula">{dealResult.calculated.averageProfit?.replaceAll("Total profit from sales","Current profit from sales")??"Average deal size × profit margin ÷ 100"}</div>}</div></section></div>}
 {<div className={"inv-result-block "+(dealCostBlocked?"inv-red":"")} data-deal-cost-panel><section className="inv-result"><div className="inv-result-head"><button className="inv-header" type="button" aria-expanded={closed.dealCost===false} onClick={()=>setClosed(old=>({...old,dealCost:old.dealCost===false}))}><span>Average delivery cost per deal</span><Arrow open={closed.dealCost===false}/></button><InvestmentValue direct label="Average delivery cost per deal" quantity="dealCost" historical={historicalKey("dealCost")} source={read(historicalKey("dealCost")?historicalRegistry.raw[historicalKey("dealCost")!]:raw.dealCost)!==undefined?"manual":resolved(dealResult,"dealCost")!==undefined&&!dealHistoricalConflict?dealResult.estimated.has("dealCost")?"estimated":"calculated":"unknown"} blocked={dealResult.blocked.has("dealCost")||dealHistoricalConflict} value={mul(read(historicalKey("dealCost")?historicalRegistry.raw[historicalKey("dealCost")!]:raw.dealCost)??(dealHistoricalConflict?undefined:resolved(dealResult,"dealCost")),fx)} onChange={value=>update("dealCost",value===""?"":String(Number(value)/fx))}/><span className="inv-unit">{currency}</span></div>{dealGuidance("dealCost",dealCostBlocked,[["dealTotalCost","Total direct costs of closes",fx/salesFactor]],"Check Average deal size, Average profit per deal and Total direct costs of closes.")}<div className="inv-body" hidden={closed.dealCost!==false}>{row("Total direct costs of closes","dealTotalCost")}<p className="inv-note">Use direct costs of delivering the same deals. Do not add these costs again to Total current operating costs if already included in the cost breakdown.</p>{show&&<div className="q-formula">{dealResult.calculated.dealCost??"Total direct costs of closes ÷ Current closes"}</div>}</div></section></div>}
 {nowCurrent("Revenue","Current revenue")}{nowCurrent("Profit from sales","Current profit from sales")}
 {nowCosts()}
  </section>
 <section className="inv-panel inv-investment"><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8}}><h3 style={{margin:0}}>Investment and solution</h3><div style={{width:84,flexShrink:0}}>{dropdown("Investment currency",["AED","USD"],currency,v=>setCurrency(v as "AED"|"USD"))}</div></div>{choices(["Solution results","Target comparison"],comparisonView,setComparisonView)}{choices(["Relevant quantities","All quantities"],mode,setMode)}<p className="inv-selected">↗ Selected targets: <span>{[...selected.map(targetDisplay),...(optional.payback?["Payback"]:[]),...(optional.roi?["ROI"]:[])].join(", ")||"None"}</span></p>
 {comparing&&<div className="inv-comparison-options"><div className="inv-comparison-legend"><span className="inv-comparison-text-met">● Met</span><span className="inv-comparison-text-miss">● Not met</span><span className="inv-comparison-text-unknown">● Insufficient information</span></div></div>}
 {!comparing&&section("package","Package",<>{choices(["Starter","Growth","Enterprise"],pkg,v=>setPkg(v as typeof pkg))}{choices(["Ownership","Subscription"],payment,setPayment)}<div className="inv-agent-count">{pkg==="Starter"?calc("Number of agents","agents",1,"Agents"):<div className="q-field inv-field"><label><span>Number of agents</span>{pkg==="Growth"?<input className="inv-locked" aria-label="Number of agents" data-investment-quantity="agents" type="text" readOnly value={packages.Growth.agents}/>:<input aria-label="Number of agents" data-investment-quantity="agents" type="number" min={1} step={1} placeholder="—" value={enterpriseCount} onChange={e=>{const next=e.target.value;if(next===""||Number.isSafeInteger(Number(next))&&Number(next)>0)setPackageSelection(old=>({...old,enterprise:next}));}}/>}<span className="q-unit">Agents</span></label></div>}<button type="button" className="inv-recommendation-button" aria-expanded={discoveryOpen} onClick={()=>setDiscoveryOpen(v=>!v)}>From Discovery</button></div>{discoveryOpen&&<p className="inv-note" data-discovery-agent-count>Agents recommended from Discovery: <strong>{agentCount}</strong></p>}<hr/><h5>Upfront payments</h5>{packagePrice("Package payments",payment==="Ownership"?"enterpriseOwnership":"enterpriseSetup",upFee,!!fixed)}{row("Other upfront payments","otherUpfront","AED",n("otherUpfront")??0)}<div className="inv-upfront-info" id="inv-upfront-info" hidden={!upfrontInfoOpen}><div className="inv-upfront-info-head"><span>Possible other upfront payments</span><button type="button" className="inv-upfront-info-close" aria-label="Close other upfront payments information" onClick={()=>setUpfrontInfoOpen(false)}>×</button></div><p>These payments are not guaranteed. They depend on the business's existing systems, solution requirements and billing arrangements.</p>{[["Pre-launch platform payments","Software or phone-number fees paid before launch."],["Testing costs","Calls, AI minutes and messages paid for during testing."],["Additional custom work","Features or integrations outside the agreed package."],["Account activation or verification","Separate provider fees, if applicable."],["VAT","Tax not already included in the quoted price."]].map(([title,description])=><div className="inv-upfront-info-item" key={title}><span>{title}</span><p>{description}</p></div>)}</div><hr/><h5>Ongoing payments</h5>{packagePrice("Subscription payments","enterpriseMonthly",subFee,payment==="Ownership"||!!fixed,true)}{row("Monthly running payments","running")}{choices(["Direct amount","Cost breakdown"],runningMode,setRunningMode)}{runningMode==="Cost breakdown"&&<>{row("Monthly AI call minutes","minutes","Minutes")}{row("Cost per call minute","minuteCost","AED")}{row("Lines and platform costs","lines","AED",n("lines")??0)}{row("Monthly leads requiring messaging and summaries","messageLeads","Leads")}{row("WhatsApp and summary cost per lead","whatsappPerLead","AED")}{row("WhatsApp and summary costs","whatsapp","AED")}{calc("Total call costs","call-cost",callCost,"AED",fmt(v("minutes"))+" × "+fmt(v("minuteCost")))}<p className="inv-note">Estimated rates supplied by Precision Talks. Final rates confirmed before signing.</p></>}{row("Other monthly payments","otherMonthly","AED",n("otherMonthly")??0)}<hr/>{row("Payment period","period","Months",v("period"))}{calc("Months after launch","after",financial.after,"Months","Payment period − time until launch")}{payment==="Subscription"&&period!==undefined&&period<12&&<p className="inv-note">The business still commits to the minimum 12-month subscription term.</p>}{payment==="Ownership"?calc("Tuning included through month","tuning",4,""): <>{calc("Minimum subscription term","term",12,"Months")}{calc("First-year subscription package fees","firstYear",add(upFee,mul(subFee,12)),"AED")}{section("conversion","Optional ownership conversion after month 12",<>{packagePrice("Optional ownership conversion fee after month 12","enterpriseConversion",fixed?.conversion??n("enterpriseConversion"),!!fixed)}{fixed&&<p className="inv-note">Ownership conversion price: 50% of the paid-in-full ownership price.</p>}</>,false)}</>}</>)}
 <hr/><h2>Extra operational impacts</h2><p className="inv-note">{comparing?"Monthly target requirements":"Monthly solution results"}</p>{solutionStages.map(operationalResult)}
 {comparing&&selected.filter(name=>name==="Profit from sales"||name==="Buyers").map(name=><div key={name}>{graphErrors(targetMethods.get(name)!)}</div>)}
 <hr/><h2>Money</h2>{!comparing&&<h5>Payments</h5>}
 {([{id:"upfront",label:"Total upfront payment",value:v("upfront"),budget:"upBudget",formula:"Package payments + other upfront payments"},{id:"monthly",label:"Total monthly payments",value:v("monthlyCost"),budget:"monthlyBudget",formula:"Subscription payments + monthly running payments + other monthly payments"},{id:"total",label:"Total payments",value:financial.total,budget:"totalBudget",formula:"Total upfront payment + total monthly payments × time after launch"}]).filter(()=>!comparing).map(a=><div key={a.id} className={"inv-result-block "+(budgetWarning(a.value,a.budget)?"inv-red":"")}><section className="inv-result"><div className="inv-header" style={{cursor:"default"}}><span>{a.label}</span><InvestmentValue label={a.label} blocked={core.blocked.has(coreAliases[a.id])} value={mul(read(raw[keyFor(a.id)])??a.value,fx)} onChange={value=>update(a.id,value===""?"":String(Number(value)/fx))}/><span className="inv-unit">{currency}</span></div>{show&&<div className="inv-body"><div className="q-formula">{a.formula}</div>{a.id==="total"&&selected.map(name=>calc("Payments until "+targetDisplay(name)+" target deadline","total:"+name,add(upfront,mul(monthlyCost,nonnegative(sub(targets[name].deadline,launch))))))}</div>}</section>{budgetWarning(a.value,a.budget)&&<p className="inv-warning">ⓘ {budgetWarning(a.value,a.budget)}</p>}</div>)}
 <h5>Costs</h5>
 {solutionResult("salesCosts","Extra monthly delivery costs","AED","Extra closes × Average delivery cost per deal")}
 {solutionResult("businessCostsAfter","Total new operating costs","AED","Total current operating costs − Operating costs removed. Excludes solution payments and extra monthly delivery costs.")}
 <h5>Money saved</h5>
 {solutionResult("removed","Operating costs removed","AED","Total current operating costs − Total new operating costs",undefined,bad(v("removed"))?"Operating costs increase after the solution.":"")}
 <h5>Money gained</h5>
 {solutionResult("salesRevenue","Extra monthly revenue from closes only","AED","Extra closes × average deal size")}
 {solutionResult("profit","Extra monthly profit from closes only","AED","Extra monthly revenue from closes only − Extra monthly delivery costs")}
 {(mode==="All quantities"||optional.invoices||optional.otherLost)&&section("other-gains","Optional other gains and losses",<>{check("Money saved from otherwise unpaid invoices","invoices")}{optional.invoices&&row("Money saved from otherwise unpaid invoices","invoices")}{check("Other money lost","otherLost")}{optional.otherLost&&row("Other money lost","otherLost")}</>,false)}
 <h5>Combined profit</h5>
 {solutionResult("gross","Extra monthly profit from closes and operating costs saved","AED","Extra monthly profit from closes only + Operating costs removed"+(optional.invoices||optional.otherLost?" + optional other net gains":""))}
 {solutionResult("gain","Final extra monthly profit","AED","Extra monthly profit from closes and operating costs saved − total monthly payments",undefined,bad(financial.gain)?"The solution payments exceed the money the business saves and gains by "+money(-financial.gain!)+".":financial.gain===0?"The business makes no gain after payments.":"",financial.gain===0)}
 {solutionResult("net","Final extra profit","AED","Final extra monthly profit × months after launch − total upfront payment",undefined,bad(financial.net)?"The business loses "+money(-financial.net!)+" over the investment period.":financial.net===0?"The business breaks even over the investment period.":"",financial.net===0)}
 <h5>Financial feasibility</h5>{resultBox("shortage","Maximum cash shortage",financial.shortage,"AED",<>{row("Upfront payment budget (optional)","upBudget")}{row("Monthly payment budget (optional)","monthlyBudget")}{row("Total payment budget (optional)","totalBudget")}{row("Available cash","cash")}{row("Minimum cash reserve","reserve")}{calc("Extra cash needed upfront","cash-extra",v("extraCash"))}{row("Monthly cash gained after payments","cash-gain","AED",financial.cashGain)}<p className="inv-note">Includes pre-launch payments in Other upfront payments. Assumes ongoing payments at the start and cash gains at the end of each post-launch month. Cash gain defaults to gain after payments unless entered separately. Actual payment and collection timing can change the cash requirement.</p></>,financial.shortage!==undefined&&financial.shortage>0?"The business needs another "+money(financial.shortage)+" to maintain its minimum cash reserve.":"")}
 {selected.length>1&&<div className="inv-scenario"><p className="inv-note">Business target used for the default target payback deadline</p>{choices(selected,active??"",v=>setMain(v as TargetName),targetDisplay)}</div>}
 <h2>Time</h2>{resultBox("payback","Payback period",financial.payback,"Months",<><p className="inv-note">Time until launch plus the time needed to recover upfront payments. Set the desired period in Target.</p>{show&&<div className="q-formula">Time until launch + Total upfront payment ÷ Final extra monthly profit: {fmt(v("launch"))} + {fmt(mul(v("upfront"),fx))} ÷ {fmt(mul(financial.gain,fx))} = {fmt(financial.payback)} Months</div>}</>,financial.noPayback?"The business cannot recover its investment because monthly gains do not exceed costs.":"",false,financial.noPayback?"No payback":undefined)}
 <hr/><h2>Percentage</h2>{solutionResult("roi","Return on investment (ROI)","%","Final extra profit ÷ total payments × 100: "+fmt(mul(financial.net,fx))+" ÷ "+fmt(mul(financial.total,fx))+" × 100 = "+fmt(financial.roi)+"%",undefined,bad(financial.roi)?"The investment returns "+fmt(financial.roi)+"%. The business loses money.":financial.roi===0?"The investment produces no return.":"",financial.roi===0)}
 {!comparing&&section("timeline","Implementation period",<>{choices(["Standard roadmap","Custom timeline"],timeline,setTimeline)}{timeline==="Standard roadmap"&&<><div className="inv-roadmap">{["Build","Launch","Optimise","Scale"].map((x,i)=><div key={x}>Month {i+1}<i/>{x}</div>)}</div><p className="inv-note">Launch and handover: Month 2, week 1. Ongoing support: Months 2–4.</p></>}{row("Time until launch","launch","Months",v("launch"),timeline==="Standard roadmap")}{calc("Standard roadmap duration","roadmap",4,"Months")}</>)}
 {core.errors.length>0&&<div className="q-errors" role="alert">{core.errors.map(message=><div key={message}>{message}</div>)}</div>}

 <div className="q-controls"><label><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/>Show calculations</label><div><button type="button" onClick={()=>{setRaw({})}}>Reset</button><button type="button" onClick={()=>setClosed(Object.fromEntries([...resultIds,"package","timeline","other-gains","conversion",...selected.flatMap(x=>["business:"+x,"pay:"+x,"both:"+x])].map(x=>[x,false])))}>Expand all</button><button type="button" onClick={()=>setClosed(Object.fromEntries([...resultIds,"package","timeline","other-gains","conversion",...selected.flatMap(x=>["business:"+x,"pay:"+x,"both:"+x])].map(x=>[x,true])))}>Collapse all</button></div></div>
 </section></>;
}
