"use client";
import {useState,type ReactNode} from "react";
import {agents,problems,problemCategories} from "../discovery/data";
import {matchedSolutions,initialState,relevantFunctions,type ProblemState} from "../discovery/model";
import {activityScopes,scopedProblem,type ActivitySelections} from "../discovery/problem-scopes";
import {personalizedProductSolutions} from "./product-selection";
import {workflows,actions,problemFunctions,differentiations,phases,previousSolutions,proofs,productCases,confirmations,recordedDemos,recordedDemoPitchUrl} from "./product-data";
type Goal="closes"|"revenue"|"profit"|"costs"|"workload"|"expansion"|"cash";
type Props={solutionIdsByProblem?:Record<string,string[]>;confirmed:Record<string,boolean>;employeeCauses:string[];activities:ActivitySelections;operational:Record<string,string[]>;financial:Record<string,string[]>;goal:Goal;desired:string;verb:string;businessGoal?:string;hasTarget?:boolean;seen:number[];seenCases:number[];toggleEvidence:(id:number)=>void;toggleCase:(id:number)=>void};
const toggle=(old:number[],id:number)=>old.includes(id)?old.filter(x=>x!==id):[...old,id];
function Quote({children}:{children:ReactNode}){return <div className="pr-quote"><span className="pr-green">“</span>{children}<span className="pr-green">”</span></div>}
function Chevron({open}:{open:boolean}){return <svg className="pr-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={open?"m6 15 6-6 6 6":"m6 9 6 6 6-6"}/></svg>}
function Check(){return <svg className="pr-green" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>}
function Mode({all,setAll,label}:{all:boolean;setAll:(v:boolean)=>void;label:string}){return <div className="pr-segment"><button aria-pressed={!all} onClick={()=>setAll(false)}>Personalized</button><button aria-pressed={all} onClick={()=>setAll(true)}>{label}</button></div>}
function Card({title,open,onToggle,children,seen,icon="▤",subtitle}:{title:string;open:boolean;onToggle:()=>void;children:ReactNode;seen?:boolean;icon?:string;subtitle?:string}){return <div className="pr-panel"><button className="pr-toggle" aria-expanded={open} onClick={onToggle}><span className="pr-item-icon">{seen?<Check/>:icon}</span><span className="pr-grow"><span className="pr-indigo pr-medium">{title}</span>{subtitle&&<small>{subtitle}</small>}{seen&&<small className="pr-green">Already presented</small>}</span><Chevron open={open}/></button>{open&&children}</div>}
export default function Product(p:Props){
 const [intro,setIntro]=useState(false);const [id,setId]=useState("");const [collapsedAgents,setCollapsedAgents]=useState<string[]>([]);const [all,setAll]=useState(false);const [b,setB]=useState(true);const [c,setC]=useState(true);const [allDiff,setAllDiff]=useState(false);const [expanded,setExpanded]=useState([2]);const [prevOpen,setPrevOpen]=useState(false);const [prev,setPrev]=useState(0);const [confirmedFailure,setConfirmedFailure]=useState(false);const [openProof,setOpenProof]=useState<number[]>([]);const [openCases,setOpenCases]=useState<number[]>([]);const [ownSeen,setOwnSeen]=useState<number[]>([]);const [openDemos,setOpenDemos]=useState<number[]>([]);const [seenDemos,setSeenDemos]=useState<number[]>([]);
 const selected=problemCategories.flatMap(category=>category.problemIds).map(id=>problems.find(problem=>problem.id===id)!).filter(problem=>problem&&p.confirmed[problem.id]);
 const index=Math.max(0,selected.findIndex(problem=>problem.id===id));const active=selected[index];
 // Use Discovery's exact candidates, then narrow only this Product presentation.
 const candidates=selected.map(problem=>{
  const scope=activityScopes[problem.id]?p.activities[problem.id]??[]:p.employeeCauses;
  const matching=p.solutionIdsByProblem? (p.solutionIdsByProblem[problem.id]??[]).map(id=>agents[id]).filter(Boolean) : matchedSolutions(problem,agents,scope);
  const agentIds=matching.filter(agent=>workflows[agent.id]).map(agent=>agent.id);
  const explicitlyScoped=activityScopes[problem.id]?scope.length>0:problem.id==="problem-28"&&scope.length>0&&!scope.includes("Other repetitive tasks")&&agentIds.length<problem.solutions.length;
  return {problemId:problem.id,agentIds,explicitlyScoped};
 });
 const pitchSolutions=personalizedProductSolutions(candidates);
 const relations=(active?[active]:[]).flatMap(problem=>{
  const scope=activityScopes[problem.id]?p.activities[problem.id]??[]:p.employeeCauses;
  const matching=(pitchSolutions[problem.id]??[]).map(agentId=>agents[agentId]);
  return matching.map(agent=>{
   const scoped=scopedProblem(problem,scope,agent.id);
   const checkedOps=p.operational[problem.id]??[],checkedFin=p.financial[problem.id]??[];
   const state:ProblemState={...initialState,confirmed:true,selected:{operational:checkedOps.length?checkedOps:scoped.operationalImpacts.map(i=>i.id),financial:checkedFin.length?checkedFin:scoped.financialImpacts.map(i=>i.id)}};
   const relevant=relevantFunctions(scoped,agent,state);
   const fallback=(problemFunctions[problem.id]?.[agent.id]??"").split(" ");
   // The approved problem/function bank controls the core steps; impact selections narrow where linked functions exist.
   const core=workflows[agent.id].filter(s=>fallback.includes(s[0]));
   const narrowed=core.filter(s=>s[1].split(" ").some(f=>relevant.has("function-"+f)));
   const keys=(checkedOps.length||checkedFin.length)&&narrowed.length?narrowed:core;
   return {problem,agent,steps:keys};
  });
 });
 const solutions=[...new Set(relations.map(r=>r.agent.id))].map(id=>agents[id]);
 const stepsFor=(agentId:string)=>workflows[agentId].filter(s=>all||relations.some(r=>r.agent.id===agentId&&r.steps.some(k=>k[0]===s[0])));
 const agentKey=(agentId:string)=>active?.id+":"+agentId;
 const allSteps=relations.flatMap(r=>r.steps.map(s=>s[0]));
 const has=(...ids:string[])=>ids.includes(active?.id??"");
 const hasAgent=(...ids:string[])=>ids.some(i=>solutions.some(a=>a.id===i));
 const visibleDiff=new Set<number>();
 if(solutions.length){visibleDiff.add(0);visibleDiff.add(5);}
 if(allSteps.some(s=>["questions","objections","account","plan"].includes(s)))visibleDiff.add(1);
 if(allSteps.some(s=>["answer","contact","book","remind","confirm","message","reschedule","crm","connect","fields","request","old","follow"].includes(s)))visibleDiff.add(2);
 if(has("problem-28"))visibleDiff.add(3);
 if(has("problem-29","problem-30"))visibleDiff.add(4);
 if(has("problem-1","problem-25","problem-28"))visibleDiff.add(6);
 if(has("problem-25"))visibleDiff.add(7);
 if(confirmedFailure){const previousDiff:Record<number,number[]>={1:[2],2:[1,5],3:[0,4,5,7],4:[2],5:[0,2],6:[0,1,2],7:[2],8:[2],9:[3,7,9],10:[6,7],11:[8]};for(const i of previousDiff[prev]??[])visibleDiff.add(i)}
 const caseIds=new Set<number>();if(has("problem-1","problem-2","problem-4"))caseIds.add(0);if(has("problem-5","problem-6","problem-7","problem-8")&&hasAgent("speed"))caseIds.add(2);if(has("problem-3")&&hasAgent("speed","inbound","revival"))caseIds.add(3);if(has("problem-28")&&hasAgent("speed","inbound"))caseIds.add(1);
 const proofIds=new Set<number>();
 // Match each recording to the same confirmed problem, selected solution and relevant function.
 const demoMatches=(demo:typeof recordedDemos[number],problemId?:string)=>demo.matches.some(([pid,agent,keys])=>(!problemId||pid===problemId)&&relations.some(r=>r.problem.id===pid&&r.agent.id===agent&&r.steps.some(s=>keys.split(" ").includes(s[0]))));
 const demoIds=recordedDemos.map((demo,n)=>demoMatches(demo)?n:-1).filter(n=>n>=0);
 // Brickhouse is rendered once as a recording, not duplicated as an evidence card.
 // The Build & Handoff SOP belongs to E, not the evidence cards in H.
 if(has("problem-25","problem-4"))proofIds.add(2);
 if(has("problem-26"))proofIds.add(4);
 // Avoid repeating the same case's facts in a second evidence card.
 if(caseIds.has(0)&&proofIds.has(2)&&!has("problem-25","problem-4"))proofIds.delete(2);
 const unsupported=(active?[active]:[]).filter(problem=>!demoIds.some(n=>demoMatches(recordedDemos[n],problem.id)&&!(n===2&&problem.id==="problem-11")&&n!==3)&&!({"problem-1":caseIds.has(0),"problem-2":caseIds.has(0),"problem-4":caseIds.has(0),"problem-5":caseIds.has(2),"problem-6":caseIds.has(2),"problem-7":false,"problem-8":false,"problem-3":caseIds.has(3),"problem-28":caseIds.has(1)} as Record<string,boolean>)[problem.id]);
 const proofToMethod:Record<number,number>={0:4,2:6,3:2,5:3};
 const proofSeen=(n:number)=>proofToMethod[n]!==undefined?p.seen.includes(proofToMethod[n])||(n===0&&p.seenCases.includes(6))||(n===2&&p.seenCases.includes(4))||false:ownSeen.includes(n);
 const toggleProof=(n:number)=>{const methodId=proofToMethod[n];if(methodId!==undefined){if(n===0&&p.seenCases.includes(6)){p.toggleCase(6);if(p.seen.includes(methodId))p.toggleEvidence(methodId)}else if(n===2&&p.seenCases.includes(4)){p.toggleCase(4);if(p.seen.includes(methodId))p.toggleEvidence(methodId)}else p.toggleEvidence(methodId)}else setOwnSeen(old=>toggle(old,n))};
 const actionFor=(agentId:string,key:string)=>{
  const context=agentId==="inbound"?"during incoming calls":agentId==="speed"?"with new leads":agentId==="revival"?"with previous leads":agentId==="guardian"?"during appointment management":agentId==="support"?"during customer support":agentId==="payments"?"during payment follow-up":"during review requests";
  const phrases:Record<string,string>={answer:"answer incoming calls",hours:"handle calls outside working hours",questions:"answer routine questions",qualify:"qualify leads "+context,book:"book appointments "+context,transfer:"route or flag requests for employees "+context,objections:"address routine concerns "+context,language:"communicate in supported languages "+context,crm:"record conversation outcomes in your CRM",contact:"contact new leads sooner",intent:agentId==="revival"?"identify renewed interest":"identify new leads' buying intentions",follow:agentId==="payments"?"follow up on unpaid invoices":agentId==="revival"?"follow up with reactivated leads":"follow up with new leads",old:"contact eligible previous leads",remind:agentId==="payments"?"send routine payment reminders":"remind customers about appointments",confirm:"confirm appointment attendance",change:"communicate appointment changes",reschedule:"reschedule appointments",cancel:"communicate appointment cancellations",message:"send appointment details",account:"answer supported account enquiries",request:"complete supported customer requests",plan:"support approved payment arrangements",trigger:"identify eligible customers for review requests",review:"request genuine customer reviews",activity:"review agent activity",record:"review recordings and transcripts",results:"review bookings and failed requests",score:"review call quality scores",connect:"connect your existing CRM",fields:"record customer information",outcome:"record call outcomes and summaries",next:"record next steps"};
  return phrases[key]??actions[agentId];
 };
 const scopedActions=[...new Set(relations.flatMap(r=>r.steps.map(s=>actionFor(r.agent.id,s[0]))))];
 const joined=scopedActions.length>1?scopedActions.slice(0,-1).join(", ")+" and "+scopedActions[scopedActions.length-1]:scopedActions[0]??"[selected functions]";
 const salesRelevant=hasAgent("inbound","speed","revival","guardian");
 const goalScripts:Record<Goal,string>={closes:"By building the relevant agents around your current process, we can help your business "+joined+". "+(salesRelevant?"Where those improvements produce more qualified and attended appointments, your sales team has more opportunities to reach that target.":"We would need to establish how those improvements contribute to additional closes."),revenue:"Our proposed system is designed to help your business "+joined+". We can then establish which improvements could help your business recover sales opportunities and generate additional revenue.",profit:"We'll identify the sales opportunities our system can help you recover and the repetitive work it can remove. We can then assess how those improvements affect your profit after accounting for the costs of the system.",costs:"We'll configure the agents to perform the repetitive tasks we've identified. Where that removes actual expenses from your business, it can help reduce your operating costs.",workload:"We'll configure the system to "+joined+". That can reduce the amount of repetitive work your employees need to perform.",expansion:"By building a system that helps your business "+joined+", we can help you increase your capacity without necessarily increasing your staffing requirements at the same rate.",cash:hasAgent("payments")?"We'll connect the system to the relevant payment information and configure routine reminders and invoice follow-ups. That can help your business pursue outstanding payments more consistently.":"We haven't yet selected the Payments & Collections Agent. We would need to establish which part of your proposed system could improve cash collection."};
 return <div className="pr-product">
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={intro} onClick={()=>setIntro(!intro)}><span>A. Explain how you use the method to produce results</span><Chevron open={intro}/></button>{intro&&<Quote>{"The way we use AI automation is by building AI voice agents around the way your business currently operates.\n\nWe configure the agents using your business information, your qualification questions and the steps you want customers to go through.\n\nWe then connect those agents to the systems your business uses, such as your CRM, calendar and WhatsApp.\n\nSo when the agent speaks to a customer, it can do more than have a conversation. It can collect the customer's information, complete the relevant tasks and record what happened during that conversation."}</Quote>}</div>
 <small>Selected problems</small>
 {active?<><div className="pr-problem"><Check/><span>{active.name}</span><Chevron open={true}/></div><div className="pr-panel pr-branch">
 <Mode all={all} setAll={setAll} label="All functions"/>
 <button className="pr-toggle pr-yellow" aria-expanded={b} onClick={()=>setB(!b)}><span className={!solutions.length?"pr-missing-strike":undefined}>B. Explain how your product works</span><Chevron open={b}/></button>
 {b&&solutions.map(agent=>{const key=agentKey(agent.id);const open=!collapsedAgents.includes(key);return <div className="pr-quote pr-comparison" data-product-agent={agent.id} key={agent.id}><button className="pr-toggle" aria-expanded={open} onClick={()=>setCollapsedAgents(old=>old.includes(key)?old.filter(k=>k!==key):[...old,key])}><span className="pr-pastel-green pr-medium">{agent.name}</span><Chevron open={open}/></button>{open&&stepsFor(agent.id).map(s=><div key={s[0]}><div className="pr-pastel-green pr-medium">{s[2]}</div><div><span className="pr-green">“</span>{s[3]}<span className="pr-green">”</span></div></div>)}</div>})}
 <hr/><button className="pr-toggle pr-yellow" aria-expanded={c} onClick={()=>setC(!c)}><span className={!solutions.length?"pr-missing-strike":undefined}>C. Explain what outcomes each part of your product produces</span><Chevron open={c}/></button>
 {c&&solutions.map(agent=><div className="pr-quote pr-comparison" data-product-outcomes={agent.id} key={agent.id}><div className="pr-pastel-green pr-medium">{agent.name}</div>{stepsFor(agent.id).map(s=><div key={s[0]}><div className="pr-pastel-green pr-medium">{s[2]}</div><div><span className="pr-green">“</span>{s[4]}<span className="pr-green">”</span></div></div>)}</div>)}
 {!solutions.length&&<small className="pr-missing-strike">No applicable solution available for this problem.</small>}
 <hr/><h2>D. Connect those outcomes to the prospect's desired outcome</h2>
 <Quote>You mentioned that your goal is to {p.businessGoal?<><span className="pr-burgundy">{p.businessGoal}</span>{p.hasTarget&&<>, and that in order to do that, you need to {p.verb}<span className="pr-pink">{p.desired}</span></>}</>:<>{p.verb}<span className="pr-pink">{p.desired}</span></>}. {goalScripts[p.goal]}</Quote>
 <hr/><h2>E. Explain why your product is different from other products</h2>
 <Mode all={allDiff} setAll={setAllDiff} label="All differentiations"/>
 {differentiations.map((d,i)=>(allDiff||visibleDiff.has(i))&&<div className="pr-panel" key={i}><button className="pr-toggle" aria-expanded={expanded.includes(i)} onClick={()=>setExpanded(old=>toggle(old,i))}><span className="pr-pastel-green pr-medium">{d[0]}</span><Chevron open={expanded.includes(i)}/></button>{expanded.includes(i)&&<><Quote>{d[1]}</Quote>{i===9&&phases.map((phase,j)=><div className="pr-panel" key={phase[0]}><div className="pr-row"><span className="pr-pastel-green">{j+1}. {phase[0]}</span><small className="pr-duration">{phase[1]}</small></div>{phase[2]}</div>)}</>}</div>)}
 <hr/><h2 className={prev===0||!confirmedFailure?"pr-missing-strike":undefined}>F. Explain why the prospect's previous solutions failed</h2>
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={prevOpen} onClick={()=>setPrevOpen(!prevOpen)}><span>Previous solution</span><Chevron open={prevOpen}/></button>{prevOpen&&<><select aria-label="Previous solution" value={prev} onChange={e=>{setPrev(Number(e.target.value));setConfirmedFailure(false)}}>{previousSolutions.map((s,i)=><option key={i} value={i}>{s[0]}</option>)}</select>{prev!==0&&<label className="pr-check"><input type="checkbox" checked={confirmedFailure} onChange={e=>setConfirmedFailure(e.target.checked)}/>Prospect confirmed this shortcoming</label>}</>}</div>
 {prev!==0&&confirmedFailure?<Quote>From what you've told me, {previousSolutions[prev][1].charAt(0).toLowerCase()+previousSolutions[prev][1].slice(1)}</Quote>:<small className="pr-missing-strike">{prev===0?"No previous solution to address.":"No confirmed shortcoming."}</small>}
 <hr/><h2 className={prev===0||!confirmedFailure?"pr-missing-strike":undefined}>G. Explain why your product is different from those previous solutions</h2>
 {prev!==0&&confirmedFailure?<Quote>{previousSolutions[prev][2]}</Quote>:<small className="pr-missing-strike">No confirmed shortcoming selected.</small>}
 <hr/><h2 className={unsupported.length?"pr-missing-strike":undefined}>H. Support your claims with factual evidence and case studies</h2>
 {demoIds.map(n=>{const demo=recordedDemos[n];const seen=n===4?proofSeen(0):seenDemos.includes(n);const open=openDemos.includes(n);const followupOnly=n===2&&!relations.some(r=>["problem-9","problem-3","problem-28"].includes(r.problem.id)&&r.agent.id==="revival"&&demoMatches(demo,r.problem.id));return <Card key={"demo-"+n} title={demo.title} subtitle={"Recorded demo · "+demo.duration} icon="▶" open={open} onToggle={()=>setOpenDemos(old=>toggle(old,n))} seen={seen}><Quote>{demo.script??proofs[0][1]}</Quote>{followupOnly&&<small>This recording demonstrates reactivation and booking, not a subsequent follow-up call.</small>}<a className="pr-source-link" href={recordedDemoPitchUrl} target="_blank" rel="noopener noreferrer">↗ Open original pitch — slide {demo.slide}</a><label className="pr-check"><input type="checkbox" checked={seen} onChange={()=>n===4?toggleProof(0):setSeenDemos(old=>toggle(old,n))}/>Already presented</label></Card>})}
 {[...proofIds].sort((a,b)=>a-b).map(n=><Card key={n} title={proofs[n][0]} open={openProof.includes(n)} onToggle={()=>setOpenProof(old=>toggle(old,n))} seen={proofSeen(n)}><Quote>{proofs[n][1]}</Quote><label className="pr-check"><input type="checkbox" checked={proofSeen(n)} onChange={()=>toggleProof(n)}/>Already presented</label></Card>)}
 {[...caseIds].sort((a,b)=>a-b).map(n=>{const item=productCases[n];const open=openCases.includes(n);return <Card key={n} title={item.name} subtitle={item.industry} icon="▣" open={open} onToggle={()=>setOpenCases(old=>toggle(old,n))} seen={p.seenCases.includes(n)}><div className="pr-stats">{item.stats.map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div><div className="pr-red pr-medium">Challenge</div><Quote>{item.challenge}</Quote><div className="pr-pastel-green pr-medium">Our implementation</div><Quote>{item.solution}</Quote><div className="pr-blue pr-medium">Results</div><Quote>{item.results}</Quote><label className="pr-check"><input type="checkbox" checked={p.seenCases.includes(n)} onChange={()=>p.toggleCase(n)}/>Already presented</label></Card>})}
 {unsupported.map(problem=><div key={problem.id} className="pr-proof-gap"><span className="pr-red">{problem.name}</span><small className="pr-missing-strike">No directly relevant measured client case study available yet.</small></div>)}
 {!selected.length&&<small>No selected problems.</small>}
 <hr/><h2>I. Confirm that the prospect believes in how you produce results</h2>
 <Quote>{confirmations[0]}</Quote>
 <hr/><footer className="pr-footer"><button disabled={index===0} onClick={()=>setId(selected[index-1].id)}>← Previous problem</button><button disabled={index===selected.length-1} onClick={()=>setId(selected[index+1].id)}>Next problem →</button></footer>
 </div></>:<div className="pr-panel"><small>Confirm a problem in Discovery to see its solutions here.</small></div>}
 </div>;
}
