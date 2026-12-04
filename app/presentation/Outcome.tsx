"use client";
import {useState,type ReactNode} from "react";
import {agents,problems,problemCategories} from "../discovery/data";
import {initialState,relevantFunctions,type ProblemState} from "../discovery/model";
import {activityScopes,scopedProblem,type ActivitySelections} from "../discovery/problem-scopes";
import {solutionsForPitch} from "./product-selection";
import {branches,evidence,cases,paymentMethod} from "./method-data";
import {workflows,problemFunctions,recordedDemos,recordedDemoPitchUrl,proofs,productCases} from "./product-data";
import {known,type OutcomeSnapshot,type ProblemBank} from "./outcome-snapshot";
import {monthlyFactor} from "../quantification/investment-model";
import {historicalComparisons,projectionComparisons,compare,targetLabels,stages,discoveryScope,outcomeStatus,type OutcomeStatus,type HistoricalComparison,type ProjectionComparison} from "./outcome-data";

type Props={snapshot?:OutcomeSnapshot;problemBank:ProblemBank;confirmed:Record<string,boolean>;solutionIdsByProblem?:Record<string,string[]>;activities:ActivitySelections;employeeCauses:string[];operational:Record<string,string[]>;financial:Record<string,string[]>;businessGoal:string;seen:number[];seenCases:number[];seenDemos:number[];ownSeen:number[];toggleEvidence:(id:number)=>void;toggleCase:(id:number)=>void;toggleDemo:(id:number)=>void;toggleOwn:(id:number)=>void};
const fmt=(v:number)=>Number(v.toPrecision(8)).toLocaleString("en-US",{maximumFractionDigits:4});
const list=(items:ReactNode[])=>items.map((item,i)=><span key={i}>{i>0?(i===items.length-1?" and ":", "):""}{item}</span>);
function Mark({children,tone="pr-pastel-green"}:{children:ReactNode;tone?:string}){return <span className={tone}>{children}</span>}
function Quote({children}:{children:ReactNode}){return <div className="pr-quote"><span className="pr-green">“</span>{children}<span className="pr-green">”</span></div>}
function Section({letter,title,children,status,pending}:{letter:string;title:string;children?:ReactNode;status:OutcomeStatus;pending?:ReactNode}){return <>{letter!=="A"&&<hr/>}<h2 data-outcome-section={letter} data-outcome-status={status} className={status==="unsupported"?"pr-missing-strike":undefined}>{letter}. {title}</h2>{status==="available"?children:status==="pending"?pending:null}</>}
function EvidenceCard({title,subtitle,seen,onChange,children}:{title:string;subtitle?:string;seen:boolean;onChange:()=>void;children:ReactNode}){const [open,setOpen]=useState(false);return <div className="pr-panel"><button className="pr-toggle" aria-expanded={open} onClick={()=>setOpen(!open)}><span className={"pr-item-icon"+(seen?" pr-green":"")}>{seen?"✓":"▤"}</span><span className="pr-grow"><span className="pr-indigo pr-medium">{title}</span>{subtitle&&<small>{subtitle}</small>}{seen&&<small className="pr-green">Already presented</small>}</span><svg className="pr-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={open?"m6 15 6-6 6 6":"m6 9 6 6 6-6"}/></svg></button>{open&&<>{children}<label className="pr-check"><input type="checkbox" checked={seen} onChange={onChange}/>Already presented</label></>}</div>}
export default function Outcome(p:Props){
 const s=p.snapshot,now=s?.now??{},currency=s?.currency??"AED",fx=s?.fx??1;
 const money=(v:number)=>currency+" "+fmt(v*fx);
 const targetMoney=(v:number)=>"AED "+fmt(v);
 const amount=(v:number,unit:string)=>unit==="money"?money(v):unit==="%"?fmt(v)+"%":unit==="count"?fmt(v):unit===currency?currency+" "+fmt(v):fmt(v)+" "+unit;
 const colorAmount=(v:number,unit:string,tone:string)=><Mark tone={tone}>{amount(v,unit)}</Mark>;
 const name=(scope:string)=>p.problemBank[scope]?.name??problems.find(q=>q.id===discoveryScope(scope))?.name??"selected problem";
 const selected=problemCategories.flatMap(c=>c.problemIds).filter(id=>p.confirmed[id]);
 const solutions=solutionsForPitch(p.confirmed,p.activities,p.employeeCauses,p.solutionIdsByProblem);
 const selectedTargets=[...(s?.targets??[])].sort((a,b)=>a.name===s?.active?-1:b.name===s?.active?1:0);
 const awaitingDiscovery=selected.length===0;
 const hasApplicableSolution=Object.values(solutions).some(ids=>ids.length>0);
 const canCalculate=awaitingDiscovery||hasApplicableSolution;
 const pendingValue=(label:string,tone="pr-pink")=><Mark tone={tone}>[{label}]</Mark>;
 const relations=selected.flatMap(id=>{
  const problem=problems.find(q=>q.id===id)!;
  const scope=activityScopes[id]?p.activities[id]??[]:p.employeeCauses;
  return (solutions[id]??[]).flatMap(agentId=>{
   const agent=agents[agentId],scoped=scopedProblem(problem,scope,agentId);
   const ops=p.operational[id]??[],fin=p.financial[id]??[];
   const state:ProblemState={...initialState,confirmed:true,selected:{operational:ops.length?ops:scoped.operationalImpacts.map(x=>x.id),financial:fin.length?fin:scoped.financialImpacts.map(x=>x.id)}};
   const relevant=relevantFunctions(scoped,agent,state),keys=(problemFunctions[id]?.[agentId]??"").split(" ");
   const core=(workflows[agentId]??[]).filter(step=>keys.includes(step[0]));
   const narrow=core.filter(step=>step[1].split(" ").some(f=>relevant.has("function-"+f)));
   return [{id,agent,steps:(ops.length||fin.length)&&narrow.length?narrow:core}];
  });
 });
 const payment=relations.some(r=>r.agent.id==="payments");
 const problemFacts=Object.entries(p.problemBank).filter(([id])=>p.confirmed[discoveryScope(id)]).flatMap(([id,q])=>{
  const relevant=q.fields.filter(field=>["affected","affectedPct","averageMinutes","hours"].includes(field.key)||field.key.startsWith("op:")||field.key.startsWith("fin:")||field.key.startsWith("step2:")).filter(field=>field.value!==undefined);
  return relevant.length?[{id,fields:relevant,months:q.values.months}]:[];
 });
 const nowItems:ReactNode[]=[];
 for(const [key,label] of [["currentLeads","leads a month"],["currentQualified","qualified leads a month"],["currentBookings","bookings a month"],["currentAttendance","attended appointments a month"],["currentCloses","closes a month"]] as const)if(known(now[key]))nowItems.push(<Mark tone="pr-now">{fmt(now[key]!)} {label}</Mark>);
 for(const [key,label] of [["averageRevenue","average deal size"],["averageProfit","average profit per deal"],["revenue","monthly revenue"],["profit","monthly profit from closes"],["currentCosts","monthly operating costs"]] as const)if(known(now[key]))nowItems.push(<Mark tone="pr-now">{money(now[key]!)} in {label}</Mark>);
 if(!nowItems.length)for(const [key,label] of [["inboundCalls","monthly inbound calls"],["outboundAttempts","monthly outbound call attempts"]] as const)if(known(now[key]))nowItems.push(<Mark tone="pr-now">{fmt(now[key]!)} {label}</Mark>);
 const goals=selectedTargets.map(t=><span key={t.name}><Mark tone="pr-pink">{known(t.values.target)?t.name==="Buyers"?fmt(t.values.target!/monthlyFactor(t.period)):targetMoney(t.values.target!/monthlyFactor(t.period)):"[target "+targetLabels[t.name]+"]"} {known(t.values.target)?targetLabels[t.name]+" ":""}{({Daily:"a day",Weekly:"a week",Monthly:"a month",Yearly:"a year"})[t.period]}</Mark></span>);
 if(known(s?.investmentTargets.targetPayback))goals.push(<Mark key="payback" tone="pr-pink">a payback period of {fmt(s!.investmentTargets.targetPayback!)} months</Mark>);
 if(known(s?.investmentTargets.targetROI))goals.push(<Mark key="roi" tone="pr-pink">{fmt(s!.investmentTargets.targetROI!)}% ROI</Mark>);
 const requirements=selectedTargets.flatMap(t=>{
  const req=t.requirements,items:ReactNode[]=[];
  if(known(t.values.change))items.push(<Mark tone="pr-pink">{t.name==="Buyers"?fmt(Math.abs(t.values.change!)):targetMoney(Math.abs(t.values.change!))} {targetLabels[t.name]} {t.values.change!<0?(t.name==="Monthly costs"?"above current costs":"less than now"):t.name==="Monthly costs"?"removed per month":"additional per month"}</Mark>);
  if(t.name!=="Monthly costs")for(const [key,,,,label] of stages)if(known(req[key])&&!(key==="closes"&&t.name==="Buyers"&&known(t.values.change)))items.push(<Mark tone="pr-pink">{fmt(req[key]!)} extra {label} a month</Mark>);
  if(t.name==="Monthly costs"&&known(req.decrease))items.push(<Mark tone="pr-pink">{fmt(req.decrease!)} fewer {t.costRoute?.toLowerCase()??"cost units"} a month</Mark>);
  return items.length?[<Quote key={t.name}>To achieve your {targetLabels[t.name]} target, the numbers we've worked through indicate that you need {list(items)}. {t.name!=="Monthly costs"&&"These requirements use the conversion rates and deal economics we've established."}</Quote>]:[];
 });
 for(const [key,req] of Object.entries(s?.investmentRequirements??{})){
  const items:ReactNode[]=[];
  for(const [field,label,unit] of [["netMonthly","final extra monthly profit needed","money"],["gross","monthly profit before payments needed","money"],["costReduction","monthly operating costs removed needed","money"],["closes","extra monthly closes needed","count"],["totalProfit","final extra profit needed","money"]] as const)if(known(req[field]))items.push(<Mark tone="pr-pink">{amount(req[field]!,unit)} in {label}</Mark>);
  if(items.length)requirements.push(<Quote key={key}>For your {key==="roi"?"ROI":"payback"} target, the existing calculations require {list(items)}.</Quote>);
 }
 const histories=historicalComparisons(s,p.problemBank,solutions),projections=projectionComparisons(s,solutions);
 const histScript=(h:HistoricalComparison,i:number)=>{
  const c=compare(h.actual,h.required,h.record.direction==="lower");
  const q=h.record.qualifier,approx=q==="approx",bound=q==="atleast"||q==="under";
  const uncertain=bound&&c.status==="below";
  const delta=amount(c.difference,h.unit==="%"?"percentage points":h.unit);
  const historicalValue=(q==="approx"?"approximately ":q==="atleast"?"at least ":q==="under"?"under ":"")+amount(h.actual,h.unit);
  return <Quote key={h.record.id+":"+i}>Based on your numbers, {h.requirementContext?"for your "+h.requirementContext+" target, ":""}your {h.label} is <Mark tone="pr-pink">{amount(h.required,h.unit)}</Mark>. For <Mark tone="pr-indigo">{productCases[h.record.caseId].name}</Mark>, the reported result was <Mark>{historicalValue}</Mark>. {uncertain?"That reported bound does not establish whether your requirement was reached.":c.status==="meets"?<>That {approx?"approximately ":""}<Mark>meets your requirement</Mark>.</>:<>That's {approx?"approximately ":bound?"at least ":""}<Mark tone={c.status==="below"?"pr-red":"pr-pastel-green"}>{delta} {c.status==="above"?"better than":"short of"} your requirement</Mark>.</>} This is a historical comparison, not a forecast for your business.</Quote>;
 };
 const projScript=(c:ProjectionComparison,i:number)=>{
  const compareResult=compare(c.actual,c.required,c.lower);
  const differenceUnit=c.unit==="%"?"percentage points":c.unit==="count"?c.metric.includes("closes")?"closes":c.metric.includes("attended appointments")?"attended appointments":c.metric.includes("bookings")?"bookings":c.metric.includes("qualified leads")?"qualified leads":c.metric.includes("leads")?"leads":"count":c.unit;
  const differenceText=amount(compareResult.difference,differenceUnit);
  const v=s!.scenarios[c.scope],condition=c.key==="solutionCloses"&&known(now.attendanceClose)&&known(v.solutionAttendance)&&Math.abs(v.solutionAttendance!*now.attendanceClose!/100-c.actual)<1e-8*Math.max(1,Math.abs(c.actual));
  return <Quote key={c.scope+":"+c.key+":"+i}>For <Mark tone="pr-red">{name(c.scope)}</Mark>, {condition?<>based on your current attendance-to-close rate of <Mark tone="pr-now">{fmt(now.attendanceClose!)}%</Mark>, if we recover <Mark>{fmt(v.solutionAttendance!)} additional attended appointments a month</Mark>, those could generate <Mark>{fmt(c.actual)} additional closes</Mark>.</>:<>the scenario we've entered indicates <Mark>{amount(c.actual,c.unit)} in {c.metric}</Mark>.</>} {condition&&compareResult.status!=="meets"?<>That's <Mark tone={compareResult.status==="above"?"pr-pastel-green":"pr-red"}>{fmt(compareResult.difference)} {compareResult.status==="above"?"more":"fewer"} closes</Mark> than the <Mark tone="pr-pink">{fmt(c.required)} additional closes</Mark> your business requires.</>:<>Your requirement is <Mark tone="pr-pink">{amount(c.required,c.unit)}</Mark>. {compareResult.status==="meets"?<>That <Mark>meets the requirement</Mark></>:<>That's <Mark tone={compareResult.status==="above"?"pr-pastel-green":"pr-red"}>{differenceText} {compareResult.status==="above"?"better than":"short of"} the requirement</Mark></>}.</>} This is conditional on the scenario assumptions.</Quote>;
 };
 const caseIds=new Set<number>();
 const evidenceIds=new Set<number>();
 for(const id of selected){
  for(const n of branches[id]?.c??[])if(n>=0&&n<=4&&cases[n])caseIds.add(n);
  for(const n of branches[id]?.e??[])if(evidence[n]&&n!==4)evidenceIds.add(n);
 }
 if(relations.some(r=>["problem-5","problem-6","problem-7","problem-8"].includes(r.id)&&r.agent.id==="speed"))caseIds.add(2);
 if(relations.some(r=>["problem-1","problem-2","problem-4"].includes(r.id)&&r.agent.id==="inbound"))caseIds.add(0);
 if(relations.some(r=>r.id==="problem-28"&&["inbound","speed"].includes(r.agent.id)))caseIds.add(1);
 for(const h of histories)caseIds.add(h.record.caseId);
 // Retain actual evidence only; no SOP card or generic third-party case as our own result.
 const demoIds=recordedDemos.flatMap((demo,n)=>demo.matches.some(([pid,aid,keys])=>relations.some(r=>r.id===pid&&r.agent.id===aid&&r.steps.some(step=>keys.split(" ").includes(step[0]))))?[n]:[]);
 const showProof2=selected.some(id=>id==="problem-25"||id==="problem-4");
 const showProof4=selected.includes("problem-26");
 if(showProof2)evidenceIds.add(6);
 const scenarioList=Object.entries(s?.scenarios??{}).filter(([id])=>solutions[discoveryScope(id)]?.length);
 const financialScripts=scenarioList.flatMap(([id,v])=>{
  const values:ReactNode[]=[];
  for(const [key,label] of [["salesRevenue","extra monthly revenue from closes"],["salesCosts","extra monthly delivery costs"],["profit","extra monthly profit from closes"],["removed","monthly operating costs removed"],["invoices","recovered invoice money"],["gross","extra monthly profit before payments"],["gain","final extra monthly profit"]] as const)if(known(v[key])&&!(key==="invoices"&&(!payment||v[key]===0)))values.push(<Mark>{money(v[key]!)} in {label}</Mark>);
  return values.length?[<Quote key={id}>For the scenario addressing <Mark tone="pr-red">{name(id)}</Mark>, using the figures we've entered, the calculated amounts are {list(values)}. These are scenario results, not guaranteed returns.</Quote>]:[];
 });
 const investment=s?.investmentTargets??{};
 const costItems:ReactNode[]=[];
 for(const [key,label] of [["upfront","upfront payments"],["monthlyCost","monthly payments"],["totalPayments","total payments"]] as const)if(known(investment[key]))costItems.push(<Mark>{money(investment[key]!)} in {label}</Mark>);
 const justifications=scenarioList.flatMap(([id,v])=>{
  const facts:ReactNode[]=[];
  if(known(v.net))facts.push(<Mark tone={v.net!<0?"pr-red":"pr-pastel-green"}>{money(v.net!)} in final extra profit over the investment period</Mark>);
  if(known(v.roi))facts.push(<Mark tone={v.roi!<0?"pr-red":"pr-pastel-green"}>{fmt(v.roi!)}% ROI</Mark>);
  if(known(v.payback))facts.push(<Mark>{fmt(v.payback!)} months to payback</Mark>);
  if(known(v.shortage))facts.push(<Mark tone={v.shortage!>0?"pr-red":"pr-pastel-green"}>{money(v.shortage!)} maximum cash shortage</Mark>);
  return facts.length?[<Quote key={id}>For <Mark tone="pr-red">{name(id)}</Mark>, after accounting for the entered costs and scenario assumptions, the calculation gives {list(facts)}. {known(v.net)?v.net!>0?"On those assumptions, the projected return exceeds the investment costs.":v.net===0?"On those assumptions, the investment breaks even.":"On those assumptions, the investment does not generate a positive net return.":"We would still need enough information to establish the net return."}</Quote>]:[];
 });
 const methodScripts=selected.flatMap(id=>{
  const b=branches[id];
  if(!b||!solutions[id]?.length)return [];
  const goal=s?.active==="Buyers"?"closes":s?.active==="Revenue"?"revenue":s?.active==="Profit from sales"?"profit":s?.active==="Monthly costs"?"costs":"";
  const script=goal&&b.outcomes[goal]?b.outcomes[goal]:`By ${b.action}, AI automation can help your business ${b.benefit}.`;
  return [<Quote key={id}>{script}{id==="problem-28"&&payment&&" "+paymentMethod.outcome}</Quote>];
 });
 const agentGroups=[...new Set(relations.map(r=>r.agent.id))].map(id=>({agent:agents[id],steps:[...new Map(relations.filter(r=>r.agent.id===id).flatMap(r=>r.steps).map(step=>[step[0],step])).values()]})).filter(x=>x.steps.length);
 return <div className="pr-outcome">
  <Section letter="A" title="Identify the prospect's current situation" status={outcomeStatus(!!(nowItems.length||problemFacts.length))} pending={<Quote>From what you've told me, your current business situation is {pendingValue("current business quantities","pr-now")}.</Quote>}>
   {!!nowItems.length&&<Quote>From what you've told me, the numbers we've established for your business are {list(nowItems)}.</Quote>}
   {problemFacts.map(({id,fields,months})=><Quote key={id}>For <Mark tone="pr-red">{name(id)}</Mark>, we identified {list(fields.map(f=><Mark tone="pr-now">{f.estimated?"approximately ":""}{f.unit==="%"?fmt(f.value)+"%":(f.unit==="$"||f.unit==="AED")?"AED "+fmt(f.value):fmt(f.value)} {f.label.toLowerCase()}{["hrs","min"].includes(f.unit)?" ("+f.unit+")":""}</Mark>))}{known(months)?" over the recorded "+fmt(months)+"-month measurement period":""}.</Quote>)}
  </Section>
  <Section letter="B" title="Identify the prospect's desired outcome" status={outcomeStatus(!!(p.businessGoal.trim()||goals.length))} pending={<Quote>You mentioned that your goal is to {pendingValue("business goal","pr-burgundy")}, and that in order to do that, you need to reach {pendingValue("desired outcome")}.</Quote>}>
   <Quote>You mentioned that {p.businessGoal.trim()?<>your goal is to <Mark tone="pr-burgundy">{p.businessGoal.trim()}</Mark>{goals.length>0&&", and the targets you've identified are "}</>:"your targets are "}{list(goals)}.</Quote>
  </Section>
  <Section letter="C" title="Identify what the prospect needs to achieve that outcome" status={outcomeStatus(requirements.length>0)} pending={<Quote>To achieve your {selectedTargets.length?list(selectedTargets.map(t=><Mark tone="pr-pink">{targetLabels[t.name]}</Mark>)):pendingValue("target")} target, your business needs {pendingValue("required change and supporting quantities")}.</Quote>}>{requirements}</Section>
  <Section letter="D" title="Determine whether your product can provide what they need" status={outcomeStatus(histories.length>0||projections.length>0,canCalculate)} pending={<Quote>To establish whether we can meet your target, we need to compare {pendingValue("required result")} with a comparable historical result or {pendingValue("supported projection","pr-pastel-green")}.</Quote>}>
   {histories.map(histScript)}{histories.length>0&&projections.length>0&&<hr/>}{projections.map(projScript)}
  </Section>
  <Section letter="E" title="Explain how your method produces the desired outcome" status={outcomeStatus(methodScripts.length>0,awaitingDiscovery||hasApplicableSolution)} pending={<Quote>By addressing {pendingValue("confirmed problems","pr-red")}, AI automation can help your business work toward {pendingValue("desired outcome")}.</Quote>}>{methodScripts}</Section>
  <Section letter="F" title="Explain how your product produces the desired outcome" status={outcomeStatus(agentGroups.length>0,awaitingDiscovery||hasApplicableSolution)} pending={<Quote>With our {pendingValue("selected solutions","pr-pastel-green")}, we can help your business address {pendingValue("confirmed problems","pr-red")}.</Quote>}>
   {agentGroups.map(({agent,steps})=><Quote key={agent.id}>With our <Mark>{agent.name}</Mark>, {steps.map((step,i)=><span key={step[0]}>{i>0?" ":""}{step[4]}</span>)}{p.businessGoal.trim()&&<> That can help you work toward <Mark tone="pr-burgundy">{p.businessGoal.trim()}</Mark>.</>}</Quote>)}
  </Section>
  <Section letter="G" title="Show the results you have achieved for other clients" status={outcomeStatus(caseIds.size>0,awaitingDiscovery)}>
   {[...caseIds].sort((a,b)=>a-b).map(id=>{const c=cases[id];return <EvidenceCard key={id} title={c.name} subtitle={c.industry} seen={p.seenCases.includes(id)} onChange={()=>p.toggleCase(id)}><Quote>{c.results}</Quote><small>{c.source}</small>{c.url&&<a className="pr-source-link" href={c.url} target="_blank" rel="noopener noreferrer">↗ Read original case study</a>}</EvidenceCard>})}
  </Section>
  <Section letter="H" title="Support your claims with factual evidence" status={outcomeStatus(!!(demoIds.length||evidenceIds.size||showProof4),awaitingDiscovery)}>
   {demoIds.map(n=>{const d=recordedDemos[n],seen=n===4?p.seen.includes(4)||p.seenCases.includes(6):p.seenDemos.includes(n);return <EvidenceCard key={"demo"+n} title={d.title} subtitle={"Recorded demo · "+d.duration} seen={seen} onChange={()=>{if(n!==4)p.toggleDemo(n);else{if(p.seenCases.includes(6))p.toggleCase(6);if(p.seen.includes(4)||!p.seenCases.includes(6))p.toggleEvidence(4);}}}><Quote>{d.script??proofs[0][1]}</Quote>{n===2&&selected.includes("problem-11")&&!selected.includes("problem-9")&&<small>This recording demonstrates reactivation and booking, not a subsequent follow-up call.</small>}<a className="pr-source-link" href={recordedDemoPitchUrl} target="_blank" rel="noopener noreferrer">↗ Open original pitch — slide {d.slide}</a></EvidenceCard>})}
   {[...evidenceIds].sort((a,b)=>a-b).map(id=>{const e=evidence[id];return <EvidenceCard key={id} title={e.name} seen={p.seen.includes(id)} onChange={()=>p.toggleEvidence(id)}><Quote>{e.script}</Quote><small>{e.source}</small>{e.url&&<a className="pr-source-link" href={e.url} target="_blank" rel="noopener noreferrer">↗ Read original evidence</a>}</EvidenceCard>})}
   {showProof4&&<EvidenceCard title={proofs[4][0]} seen={p.ownSeen.includes(4)} onChange={()=>p.toggleOwn(4)}><Quote>{proofs[4][1]}</Quote></EvidenceCard>}
  </Section>
  <Section letter="I" title="Use formulas and calculators to show the potential financial returns" status={outcomeStatus(financialScripts.length>0,canCalculate)} pending={<Quote>Based on the figures we enter, we can calculate {pendingValue("potential financial returns","pr-pastel-green")}.</Quote>}>{financialScripts}</Section>
  <Section letter="J" title="Use those numbers to justify the investment" status={outcomeStatus(!!(costItems.length||justifications.length),canCalculate)} pending={<Quote>We can compare {pendingValue("investment costs","pr-pastel-green")} with {pendingValue("projected net gains","pr-pastel-green")} to determine whether the investment makes financial sense.</Quote>}>
   {costItems.length>0&&<Quote>The investment we've calculated consists of {list(costItems)}. {justifications.length===0&&"We still need sufficient scenario results to determine whether those costs are justified."}</Quote>}
   {justifications}
  </Section>
 </div>;
}
