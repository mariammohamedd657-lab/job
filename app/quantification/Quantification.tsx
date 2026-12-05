"use client";
import {pitchVoiceAgentCount} from "../presentation/product-selection";
import {safeValues,known,type OutcomeSnapshot,type ProblemBank} from "../presentation/outcome-snapshot";
import type {ActivitySelections} from "../discovery/problem-scopes";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {QuantityRegistryProvider} from "./RegistryContext";
import { configs, calculationConfigs, sectionOrder, type Section, type Field } from "./config";
import { solve, format, type Figures } from "./solver";
import { quantificationStatus } from "./status";
import InvestmentPanels from "./InvestmentPanels";
import {problems,problemCategories} from "../discovery/data";
import ProblemSelector from "./ProblemSelector";
import OperationalImpacts from "./OperationalImpacts";
import FinancialImpacts,{ContentRoutes} from "./FinancialImpacts";
import {financialContent,baseSupplementalRoutes,baseScopeNotes,routeFields} from "./step2-content";
import NumericalInput, { resolveQuantity } from "./NumericalInput";
import { QuantityLimits } from "./QuantityLimits";
import {logicalRestrictions} from "./logical-restrictions";
import {financialEquations} from "./financial-equations";
import { operationalPanels, operationalEquations } from "./operational-data";
import type { Config } from "./config";
import type { Result } from "./solver";
import {calculationGraph} from "./calculation-graph";
import ScenarioDropdown from "./ScenarioDropdown";
import "./quantification.css";
const frequencyPeriods=["Per day","Per week","Per month","Per year"] as const;
type FrequencyPeriod=typeof frequencyPeriods[number];
const frequencyDays:Record<FrequencyPeriod,number>={"Per day":1,"Per week":7,"Per month":365/12,"Per year":365};
const durationUnits=["Days","Weeks","Months","Years"] as const;
type DurationUnit=typeof durationUnits[number];
const durationScale:Record<DurationUnit,number>={Days:365/12,Weeks:365/12/7,Months:1,Years:1/12};
// Approved presentation wording only; canonical quantities and scope are unchanged.
const problemFieldLabels:Record<string,Record<string,string>>={
 "problem-30":{total:"Total calls",affected:"Calls with language barriers",unaffected:"Calls without language barriers",affectedPct:"% of calls with language barriers",unaffectedPct:"% of calls without language barriers"},
 "problem-2":{total:"Total calls outside working hours",affected:"Missed calls outside working hours",unaffected:"Answered calls outside working hours",affectedPct:"Missed call rate",unaffectedPct:"Answered call rate"},
 "problem-5":{total:"New leads needing a response",affected:"Late responses",unaffected:"Quick responses",affectedPct:"Late response rate",unaffectedPct:"Quick response rate",recordedUnits:"Leads you measured their response times",hours:"Total response time",averageMinutes:"Average response time"},
 "problem-6":{total:"Total new leads",affected:"New leads abandoned",unaffected:"New leads called",affectedPct:"Abandoned lead rate",unaffectedPct:"Called lead rate"},
 "problem-9":{total:"Total old leads",affected:"Old leads abandoned",unaffected:"Old leads called",affectedPct:"Abandoned old lead rate",unaffectedPct:"Called old lead rate"},
 "problem-8":{total:"Total new leads",affected:"New leads not followed up with",unaffected:"New leads followed up with",affectedPct:"No follow-up rate",unaffectedPct:"Follow-up rate",daily:"Average new leads not followed up with"},
 "problem-28":{daily:"Average occurrences of wasted employee time"},
 "problem-11":{total:"Reactivated leads needing a second follow-up",affected:"Reactivated leads not followed up with",unaffected:"Reactivated leads followed up with",affectedPct:"No follow-up rate",unaffectedPct:"Follow-up rate",daily:"Average leads not followed up with"},
 "problem-7":{total:"Total new leads",affected:"Late qualifications",unaffected:"Quick qualifications",affectedPct:"Late qualification rate",unaffectedPct:"Quick qualification rate",recordedUnits:"Leads you measured their qualification times",hours:"Total qualification time",averageMinutes:"Average qualification time",daily:"Average late qualifications"},
 "problem-4":{affected:"Failed transfers",unaffected:"Successful transfers",affectedPct:"Failed transfer rate",unaffectedPct:"Successful transfer rate",daily:"Average failed transfers"},
 "problem-3":{affected:"Missed bookings",unaffected:"Successful bookings",unaffectedPct:"Booking rate",daily:"Average missed bookings"},
 "problem-12":{affected:"Missed reminders",unaffected:"Reminders sent",daily:"Average missed reminders"},
 "problem-15":{total:"Appointments needing rescheduling",affected:"Missed / late rescheduling",unaffected:"Quick rescheduling",affectedPct:"Missed / late rescheduling rate",unaffectedPct:"Quick rescheduling rate",hours:"Total rescheduling time",averageMinutes:"Average rescheduling time",target:"Target rescheduling time",daily:"Average missed / late rescheduling"},
 "problem-18":{affected:"Questions abandoned / answered slowly",unaffected:"Questions answered quickly",affectedPct:"Abandoned / slow answer rate",unaffectedPct:"Quick answer rate",recordedUnits:"Questions you measured their response times",hours:"Total response time",averageMinutes:"Average response time",daily:"Average questions abandoned / answered slowly"},
 "problem-21":{affected:"Requests abandoned / handled slowly",unaffected:"Requests handled quickly",affectedPct:"Abandoned / slow handling rate",unaffectedPct:"Quick handling rate",daily:"Average requests abandoned / handled slowly"},
 "problem-24":{affectedPct:"Missed request rate",unaffectedPct:"Request rate"},
 "problem-25":{total:"Calls requiring recordings / transcripts / quality scores",affected:"Missing recordings / transcripts / quality scores",unaffected:"Present recordings / transcripts / quality scores",affectedPct:"Missing recordings / transcripts / quality scores rate",unaffectedPct:"Complete recordings / transcripts / quality scores rate",daily:"Average calls with missing recordings / transcripts / quality scores"}
};
function displayProblemField(problemId:string,f:Field):Field{
 return {...f,label:problemFieldLabels[problemId]?.[f.key]??f.label,unit:problemId==="problem-30"&&["total","affected","unaffected","target","difference"].includes(f.key)?"Calls":f.unit};
}
export function QuantIcon({name}:{name:string}){
 const paths:Record<string,ReactNode>={calculator:<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1m6 0h1M8 15h1m6 0h1M8 18h1m6 0h1"/></>,down:<path d="m3 6 6 6 4-4 8 8m-5 0h5v-5"/>,up:<path d="m3 18 6-6 4 4 8-8m-5 0h5v5"/>,wallet:<><path d="M20 8V5H5a2 2 0 0 0-2 2v12h17v-4M3 8h17"/><rect x="14" y="10" width="8" height="6" rx="2"/><path d="M17 13h.1"/></>,lock:<><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></>,unlock:<><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7-2"/></>,chevron:<path d="m6 9 6 6 6-6"/>,check:<><circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="m8 12 3 3 5-6" stroke="#181818"/></>};
 return <svg className="q-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
const panels=[["Problem quantification","calculator","purple"],["Negative operational impacts","down","yellow"],["Negative financial impacts","down","blue"]];
type CalculatorProps={selected:string;setSelected:(id:string)=>void;c:Config;raw:Figures;result:Result;statuses:Record<string,ReturnType<typeof quantificationStatus>>;setRaw:(next:Figures)=>void;update:(key:string,value:string)=>void;show:boolean;setShow:(value:boolean)=>void;hideSelector?:boolean};
function Calculator({selected,setSelected,c,raw,result,statuses,setRaw,update,show,setShow,hideSelector=false}:CalculatorProps){
 const [sectionStates,setSectionStates]=useState<Record<string,Partial<Record<Section,boolean>>>>({});
 const [frequencySelections,setFrequencySelections]=useState<Record<string,FrequencyPeriod>>({});
 const [durationSelections,setDurationSelections]=useState<Record<string,DurationUnit>>({});
 // Resolve each quantity once per problem. Every occurrence uses the same actual
 // input value, whether entered directly or calculated in another section.
 const displayedValues=Object.fromEntries([...new Set(Object.values(c.fields).flat().map(f=>f.key))].map(key=>[key,resolveQuantity(key,raw,result)]));
 const row=(f:Field)=>{const {value,computed}=displayedValues[f.key];return <div className="q-field" key={f.key}><label className={f.general?"q-general":""}><span>{f.label}</span><NumericalInput key={selected+":"+f.key} step="any" min={f.key==="difference"?undefined:0} max={["affectedPct","unaffectedPct","wastePct","nonWastePct"].includes(f.key)?100:undefined} aria-label={f.label} data-quantity={f.key} className={computed?"q-calculated":result.blocked.has(f.key)?"q-invalid":""} value={value} placeholder="—" onValueChange={value=>update(f.key,value)}/><span className="q-unit">{f.unit}</span></label><QuantityLimits quantity={f.key} unit={f.unit} result={result} value={value} show={show}/>{show&&computed&&<div className="q-formula">{result.calculated[f.key]}</div>}</div>};
 const frequencyPeriod=frequencySelections[selected]??"Per day";
 const scale=frequencyDays[frequencyPeriod];
 const frequencyKey=selected==="problem-28"?"wasteDaily":"daily";
 const frequencyField=c.fields.Frequency.find(f=>f.key===frequencyKey);
 const durationUnit=durationSelections[selected]??"Days";
 const durationFactor=durationScale[durationUnit];
 const durationRow=(f:Field)=>{
  const {value,computed}=displayedValues[f.key];
  const bounds=result.bounds?.[f.key];
  const scaledResult:Result=bounds?{...result,bounds:{...result.bounds,[f.key]:{...bounds,min:bounds.min===undefined?undefined:bounds.min*durationFactor,max:bounds.max===undefined?undefined:bounds.max*durationFactor}}}:result;
  return <div className="q-field" key={f.key}><label className={f.general?"q-general":""} style={{gridTemplateColumns:"minmax(0,1fr) minmax(65px,94px) minmax(102px,132px)"}}><span>{f.label}</span><NumericalInput key={selected+":"+f.key+":"+durationUnit} step="any" min={0} aria-label={f.label} data-quantity={f.key} displayScale={durationFactor} className={computed?"q-calculated":result.blocked.has(f.key)?"q-invalid":""} value={value} placeholder="—" onValueChange={v=>update(f.key,v)}/><ScenarioDropdown label="Duration unit" options={durationUnits} value={durationUnit} onChange={v=>setDurationSelections(old=>({...old,[selected]:v as DurationUnit}))}/></label><QuantityLimits quantity={f.key} unit={durationUnit} result={scaledResult} value={value} show={show}/>{show&&computed&&<div className="q-formula">{result.calculated[f.key]}{durationFactor!==1?" · Displayed duration = months × "+format(durationFactor):""}</div>}</div>;
 };
 const affectedField=c.fields.Quantity.find(f=>f.key==="affected");
 const affectedLabel=affectedField?displayProblemField(selected,affectedField).label:"affected quantity";
 const averageLabel=problemFieldLabels[selected]?.daily??("Average "+affectedLabel.charAt(0).toLowerCase()+affectedLabel.slice(1));
 const frequencyRow=()=>{
  const {value,computed}=displayedValues[frequencyKey];
  const bounds=result.bounds?.[frequencyKey];
  const scaledResult:Result=bounds?{...result,bounds:{...result.bounds,[frequencyKey]:{...bounds,min:bounds.min===undefined?undefined:bounds.min*scale,max:bounds.max===undefined?undefined:bounds.max*scale}}}:result;
  return <div className="q-field" key={frequencyKey}><label style={{gridTemplateColumns:"minmax(0,1fr) minmax(65px,94px) minmax(102px,132px)"}}><span>{averageLabel}</span><NumericalInput key={selected+":"+frequencyKey+":"+frequencyPeriod} step="any" min={0} aria-label={averageLabel} data-quantity={frequencyKey} displayScale={scale} className={computed?"q-calculated":result.blocked.has(frequencyKey)?"q-invalid":""} value={value} placeholder="—" onValueChange={v=>update(frequencyKey,v)}/><ScenarioDropdown label="Frequency period" options={frequencyPeriods} value={frequencyPeriod} onChange={v=>setFrequencySelections(old=>({...old,[selected]:v as FrequencyPeriod}))}/></label><QuantityLimits quantity={frequencyKey} unit={frequencyPeriod} result={scaledResult} value={value} show={show}/>{show&&computed&&<div className="q-formula">{result.calculated[frequencyKey]}{scale!==1?" · Displayed average = daily average × "+format(scale):""}</div>}</div>;
 };
 const p=result.values.affectedPct,u=result.values.unaffectedPct;
 const bar=p!==undefined&&u!==undefined&&!result.blocked.has("affectedPct")&&!result.blocked.has("unaffectedPct")&&Math.abs(p+u-100)<.001;
 return <div className="q-calculator">{!hideSelector&&<ProblemSelector selected={selected} statuses={statuses} onChange={setSelected}/>}
 <div className="q-indicators">{sectionOrder.map(s=><span key={s} className={c.fields[s].length?"q-available":"q-locked"}><QuantIcon name={c.fields[s].length?"unlock":"lock"}/>{s}</span>)}</div>
 <div className="q-sections">{sectionOrder.map(s=>{const fields=c.fields[s];const open=sectionStates[selected]?.[s]??true;return <section key={s} className={"q-section "+(!fields.length?"q-disabled":"")} data-section={s}><button type="button" className="q-section-header" disabled={!fields.length} aria-expanded={!!fields.length&&open} onClick={()=>setSectionStates(old=>({...old,[selected]:{...old[selected],[s]:!open}}))}><QuantIcon name={fields.length?"unlock":"lock"}/><span>{s}</span>{fields.length?<span className={"q-arrow "+(open?"q-open":"")}><QuantIcon name="chevron"/></span>:<span className="q-na">Not applicable</span>}</button>{fields.length>0&&<div className="q-fields" hidden={!open}>{s==="Frequency"&&frequencyField?frequencyRow():fields.filter(f=>!(s==="Comparison"&&(f.key==="difference"||[...c.fields.Quantity,...c.fields.Time,...c.fields.Frequency.filter(field=>field.key==="daily")].some(previous=>previous.key===f.key)))).map(f=>{const displayed=displayProblemField(selected,f);return s==="Time"&&f.key==="months"?durationRow(displayed):row(displayed);})}<ContentRoutes key={selected+":"+s} routes={baseSupplementalRoutes(c,s)} {...{raw,result,show,update}}/>{s==="Quantity"&&show&&baseScopeNotes[c.id]&&<div className="q-formula">{baseScopeNotes[c.id]}</div>}{s==="Quantity"&&bar&&<div className="q-percentage" aria-label="Affected and unaffected percentages"><div className="q-percentage-bar"><span style={{width:p+"%"}}/><span style={{width:u+"%"}}/></div><div className="q-meta"><span>{format(p)}% affected</span><span>{format(u)}% unaffected</span></div></div>}</div>}</section>})}</div>
 {result.errors.length>0&&<div className="q-errors" role="alert">{result.errors.map(e=><div key={e}>{e}</div>)}</div>}
 <div className="q-controls"><label><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/>Show calculations</label><div><button type="button" onClick={()=>{const next={...raw};for(const field of Object.values(c.fields).flat())delete next[field.key];for(const field of sectionOrder.flatMap(s=>routeFields(baseSupplementalRoutes(c,s))))delete next[field.key];setRaw(next);}}>Reset</button><button type="button" onClick={()=>{const next={...raw};for(const field of Object.values(c.fields).flat())delete next[field.key];setRaw({...next,...c.example});}}>Load example</button></div></div>
 </div>;
}
function MergedSubpanel({children,label}:{children:ReactNode;label:string}){
 const [expanded,setExpanded]=useState(false);
 return <section className="q-merged-subpanel"><button type="button" className="q-section-header" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><span>{label}</span><span className={"q-arrow "+(expanded?"q-open":"")}><QuantIcon name="chevron"/></span></button>{expanded&&children}</section>;
}
export default function Quantification({onOutcomeSnapshot,onOutcomeProblems,businessGoal="",onBusinessGoalChange,onPitchTargetChange,activitySelections={},employeeCauses=[],active=true,confirmedProblems = {},operationalSelections = {},financialSelections = {}}:{onOutcomeSnapshot?:(value:OutcomeSnapshot)=>void;onOutcomeProblems?:(value:ProblemBank)=>void;businessGoal?:string;onBusinessGoalChange?:(value:string)=>void;onPitchTargetChange?:(value:string)=>void;activitySelections?:ActivitySelections;employeeCauses?:readonly string[];active?:boolean;confirmedProblems?:Record<string,boolean>;operationalSelections?:Record<string,string[]>;financialSelections?:Record<string,string[]>} = {}){
 const [open,setOpen]=useState<boolean[]>([true,false,false]);
 const firstConfirmed=problemCategories.flatMap(category=>category.problemIds).find(id=>confirmedProblems[id]&&configs.some(config=>config.id===id));
 const [selected,setSelected]=useState(firstConfirmed??"problem-1");
 const wasActive=useRef(false);
 useEffect(()=>{
  // The persistent workspace remains mounted on Discovery. Only select the
  // topmost confirmed problem when entering Quantification, not on each render.
  if(active&&!wasActive.current&&firstConfirmed)setSelected(firstConfirmed);
  wasActive.current=active;
 },[active,firstConfirmed]);
 const [figures,setFigures]=useState<Record<string,Figures>>({});
 const [show,setShow]=useState(false);
 const [shortfall,setShortfall]=useState(false);
 const [appointmentHistory,setAppointmentHistory]=useState<"problem-12"|"problem-13">("problem-12");
 const [lastEdited,setLastEdited]=useState<Record<string,string>>({});
 const c=configs.find(x=>x.id===selected)!;
 const storageKey=selected;
 const raw=figures[storageKey]??{};
 const impacts=operationalPanels(c,operationalSelections[selected]??[]);
 const includeShortfall=selected==="problem-28"&&!!c.actualKey&&shortfall;
 const result=solve(c,raw,calculationGraph(c,operationalSelections[selected]??[],financialSelections[selected]??[]),{includeBounds:Object.values(raw).some(value=>value.trim()!==""),correctionKey:lastEdited[storageKey]});
 const merged=selected==="problem-12";
 const confirmationConfig=calculationConfigs.find(x=>x.id==="problem-13")!;
 const confirmationRaw=figures["problem-13"]??{};
 const confirmationOps=operationalSelections["problem-12"]??[];
 const confirmationFin=financialSelections["problem-12"]??[];
 const confirmationImpacts=merged?operationalPanels(confirmationConfig,confirmationOps):[];
 const confirmationGraph=()=>calculationGraph(confirmationConfig,confirmationOps,confirmationFin);
 const confirmationResult=merged?solve(confirmationConfig,confirmationRaw,confirmationGraph(),{includeBounds:Object.values(confirmationRaw).some(value=>value.trim()!==""),correctionKey:lastEdited["problem-13"]}):undefined;
 const statuses=Object.fromEntries(configs.map(config=>{
  const inputs=figures[config.id]??{};
  if(!confirmedProblems[config.id])return [config.id,"default" as const];
  const status=quantificationStatus(config,inputs,true,config.id===selected?result:solve(config,inputs,calculationGraph(config,operationalSelections[config.id]??[],financialSelections[config.id]??[])));
  if(config.id!=="problem-12"||!Object.values(confirmationRaw).some(value=>value.trim()!==""))return [config.id,status];
  const other=quantificationStatus(confirmationConfig,confirmationRaw,true,confirmationResult??solve(confirmationConfig,confirmationRaw,confirmationGraph()));
  return [config.id,Object.values(inputs).some(value=>value.trim()!=="")?(status==="complete"&&other==="complete"?"complete":"incomplete"):other];
 }));
 // Read the same graphs for confirmed problems, including the separate confirmation scope.
 const outcomeBank:ProblemBank={};
 if(onOutcomeProblems)for(const config of calculationConfigs){
  const discoveryId=config.id==="problem-13"?"problem-12":config.id;
  if(!confirmedProblems[discoveryId])continue;
  const input=figures[config.id]??{};
  const solved=config.id===selected?result:config.id==="problem-13"&&confirmationResult?confirmationResult:solve(config,input,calculationGraph(config,operationalSelections[discoveryId]??[],financialSelections[discoveryId]??[]),{includeBounds:false,correctionKey:lastEdited[config.id]});
  const values=safeValues(solved);
  const fields=[...Object.values(config.fields).flat(),...operationalPanels(config,operationalSelections[discoveryId]??[]).flatMap(panel=>panel.fields.filter(field=>field.key===panel.primaryKey)),...financialContent(config).filter(outcome=>(financialSelections[discoveryId]??[]).includes(outcome.id)).flatMap(outcome=>[outcome.primary,...outcome.additionalResults??[]])];
  const distinct=[...new Map(fields.map(field=>[field.key,field])).values()];
  outcomeBank[config.id]={name:config.name,values,fields:distinct.flatMap(field=>known(values[field.key])?[{key:field.key,label:field.label,unit:field.unit,value:values[field.key]!,estimated:solved.estimated.has(field.key)}]:[])};
 }
 const outcomeBankJson=JSON.stringify(outcomeBank);
 useEffect(()=>{onOutcomeProblems?.(JSON.parse(outcomeBankJson) as ProblemBank);},[onOutcomeProblems,outcomeBankJson]);
 const setScopeRaw=(id:string,next:Figures)=>{setLastEdited(old=>{const next={...old};delete next[id];return next;});setFigures(old=>({...old,[id]:next}));};
 const updateScope=(id:string,key:string,value:string)=>{setLastEdited(old=>({...old,[id]:key}));setFigures(old=>{const next={...old[id]};if(value==="")delete next[key];else next[key]=value;return {...old,[id]:next};});};
 const setRaw=(next:Figures)=>setScopeRaw(storageKey,next);
 const update=(key:string,value:string)=>updateScope(storageKey,key,value);
 const setConfirmationRaw=(next:Figures)=>setScopeRaw("problem-13",next);
 const updateConfirmation=(key:string,value:string)=>updateScope("problem-13",key,value);
 const secondary=(i:number)=>confirmationResult&&<MergedSubpanel label="Unconfirmed appointments"><QuantityRegistryProvider problemId="problem-13" raw={confirmationRaw} result={confirmationResult}>{i===0?<Calculator selected="problem-13" setSelected={setSelected} c={confirmationConfig} raw={confirmationRaw} result={confirmationResult} statuses={statuses} setRaw={setConfirmationRaw} update={updateConfirmation} show={show} setShow={setShow} hideSelector/>:i===1?<OperationalImpacts problemId="problem-13" panels={confirmationImpacts} raw={confirmationRaw} result={confirmationResult} show={show} setShow={setShow} update={updateConfirmation} setRaw={setConfirmationRaw} shortfall={false} setShortfall={setShortfall}/>:<FinancialImpacts problemId="problem-13" outcomes={financialContent(confirmationConfig)} discoverySelections={{"problem-13":confirmationFin}} raw={confirmationRaw} result={confirmationResult} show={show} update={updateConfirmation}/>}</QuantityRegistryProvider></MergedSubpanel>;
 const useConfirmationHistory=merged&&appointmentHistory==="problem-13";
 return <QuantityRegistryProvider problemId={selected} raw={raw} result={result}><main className="q-page"><h1>Quantification</h1><div className="q-panels"><label className="q-business-goal"><span>Business goal</span><input type="text" value={businessGoal} onChange={e=>onBusinessGoalChange?.(e.target.value)} placeholder="Enter business goal"/></label>{panels.map(([title,icon,tone],i)=><section className={"q-panel q-"+tone+(i===1?" op-panel":"")} key={title}><button className="q-panel-header" aria-expanded={open[i]} onClick={()=>setOpen(old=>old.map((v,j)=>j===i?!v:v))}><QuantIcon name={icon}/><span>{title}</span>{i===0&&<span className="q-complete"><QuantIcon name="check"/></span>}{i===1&&(impacts.length>0||includeShortfall)&&<span className="op-panel-count">{impacts.filter(p=>Number.isFinite(result.values[p.primaryKey])&&!result.blocked.has(p.primaryKey)).length+(includeShortfall&&Number.isFinite(result.values["step2:staff-shortfall"])&&!result.blocked.has("step2:staff-shortfall")?1:0)}/{impacts.length+(includeShortfall?1:0)}</span>}<span className={"q-arrow "+(open[i]?"q-open":"")}><QuantIcon name="chevron"/></span></button><div className="q-panel-content" hidden={!open[i]}>{merged&&i!==0&&<h3 className="q-merged-title">Missed appointment reminders</h3>}{i===0?<Calculator {...{selected,setSelected,c,raw,result,statuses,setRaw,update,show,setShow}}/>:i===1?<OperationalImpacts {...{problemId:selected,panels:impacts,raw,result,show,setShow,update,setRaw,shortfall,setShortfall}}/>:i===2?<FinancialImpacts {...{problemId:selected,outcomes:financialContent(c),discoverySelections:financialSelections,raw,result,show,update}}/>:<div className="q-placeholder"><div>To be developed</div><p>The quantities and calculations for this section have not been approved yet.</p></div>}{merged&&secondary(i)}{merged&&i===0&&<p className="q-note">These are separate measurements. The same appointment may be included in both; their counts and losses are not added automatically.</p>}</div></section>)}{merged&&<div className="q-calculator"><label htmlFor="appointment-history-scope">Appointment figures used for Numbers Now and investment</label><select id="appointment-history-scope" className="q-problem-trigger" value={appointmentHistory} onChange={e=>setAppointmentHistory(e.target.value as "problem-12"|"problem-13")}><option value="problem-12">Missed appointment reminders</option><option value="problem-13">Unconfirmed appointments</option></select><p className="q-note">Select the historical measurement to use. Overlapping figures are never summed.</p></div>}<QuantityRegistryProvider problemId={useConfirmationHistory?"problem-13":selected} raw={useConfirmationHistory?confirmationRaw:raw} result={useConfirmationHistory?confirmationResult!:result}><InvestmentPanels onOutcomeSnapshot={onOutcomeSnapshot} onPitchTargetChange={onPitchTargetChange} result={useConfirmationHistory?confirmationResult!:result} problemId={useConfirmationHistory?"problem-13":selected} onHistoricalValueChange={useConfirmationHistory?updateConfirmation:update} agentCount={pitchVoiceAgentCount(confirmedProblems,activitySelections,employeeCauses)}/></QuantityRegistryProvider></div></main></QuantityRegistryProvider>;
}
