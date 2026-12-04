"use client";
import {useState,type ReactNode} from "react";
import {agents,problems,type Agent,type Problem} from "../discovery/data";
import {matchedSolutions,initialState,relevantFunctions,type ProblemState} from "../discovery/model";
import {activityScopes,scopedProblem,type ActivitySelections} from "../discovery/problem-scopes";
import {workflows,actions,problemFunctions,differentiations,phases,previousSolutions,proofs,productCases,confirmations} from "./product-data";
type Goal="closes"|"revenue"|"profit"|"costs"|"workload"|"expansion"|"cash";
type Props={confirmed:Record<string,boolean>;employeeCauses:string[];activities:ActivitySelections;operational:Record<string,string[]>;financial:Record<string,string[]>;goal:Goal;amount:string;period:string;desired:string;verb:string;combined:boolean;businessGoal:string;setGoal:(g:Goal)=>void;setAmount:(v:string)=>void;setCombined:(v:boolean)=>void;setBusinessGoal:(v:string)=>void;seen:number[];seenCases:number[];toggleEvidence:(id:number)=>void;toggleCase:(id:number)=>void};
const options:[Goal,string][]=[["closes","More closes"],["revenue","More revenue"],["profit","More profit"],["costs","Lower operating costs"],["workload","Less employee workload"],["expansion","Business expansion"],["cash","Better cash collection"]];
const toggle=(old:number[],id:number)=>old.includes(id)?old.filter(x=>x!==id):[...old,id];
function Quote({children}:{children:ReactNode}){return <div className="pr-quote"><span className="pr-green">“</span>{children}<span className="pr-green">”</span></div>}
function Chevron({open}:{open:boolean}){return <svg className="pr-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={open?"m6 15 6-6 6 6":"m6 9 6 6 6-6"}/></svg>}
function Check(){return <svg className="pr-green" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>}
function Mode({all,setAll,label}:{all:boolean;setAll:(v:boolean)=>void;label:string}){return <div className="pr-segment"><button aria-pressed={!all} onClick={()=>setAll(false)}>Personalized</button><button aria-pressed={all} onClick={()=>setAll(true)}>{label}</button></div>}
function Card({title,open,onToggle,children,seen,icon="▤",subtitle}:{title:string;open:boolean;onToggle:()=>void;children:ReactNode;seen?:boolean;icon?:string;subtitle?:string}){return <div className="pr-panel"><button className="pr-toggle" aria-expanded={open} onClick={onToggle}><span className="pr-item-icon">{seen?<Check/>:icon}</span><span className="pr-grow"><span className="pr-indigo pr-medium">{title}</span>{subtitle&&<small>{subtitle}</small>}{seen&&<small className="pr-green">Already presented</small>}</span><Chevron open={open}/></button>{open&&children}</div>}
export default function Product(p:Props){
 const [intro,setIntro]=useState(false);const [id,setId]=useState("");const [all,setAll]=useState(false);const [b,setB]=useState(true);const [c,setC]=useState(true);const [goalOpen,setGoalOpen]=useState(false);const [allDiff,setAllDiff]=useState(false);const [expanded,setExpanded]=useState([2]);const [prevOpen,setPrevOpen]=useState(false);const [prev,setPrev]=useState(0);const [confirmedFailure,setConfirmedFailure]=useState(false);const [openProof,setOpenProof]=useState<number[]>([]);const [openCases,setOpenCases]=useState<number[]>([]);const [ownSeen,setOwnSeen]=useState<number[]>([]);const [qOpen,setQOpen]=useState(false);const [q,setQ]=useState(0);
 const selected=problems.filter(problem=>p.confirmed[problem.id]);
 const relations=selected.flatMap(problem=>{
  const scope=activityScopes[problem.id]?p.activities[problem.id]??[]:p.employeeCauses;
  return matchedSolutions(problem,agents,scope).filter(agent=>workflows[agent.id]).map(agent=>{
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
 const solutions=Object.values(agents).filter(agent=>relations.some(r=>r.agent.id===agent.id));
 const index=Math.max(0,solutions.findIndex(a=>a.id===id));const active=solutions[index];
 const links=relations.filter(r=>r.agent.id===active?.id);
 const steps=active?workflows[active.id].filter(s=>all||links.some(r=>r.steps.some(k=>k[0]===s[0]))):[];
 const allSteps=relations.flatMap(r=>r.steps.map(s=>s[0]));
 const has=(...ids:string[])=>ids.some(i=>selected.some(x=>x.id===i));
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
 if(has("problem-3","problem-7","problem-18","problem-21")&&allSteps.some(s=>["book","qualify","questions","request"].includes(s)))proofIds.add(0);
 if(visibleDiff.has(5)&&solutions.length)proofIds.add(1);
 if(has("problem-25","problem-4"))proofIds.add(2);
 if(has("problem-26"))proofIds.add(4);
 // Avoid repeating the same case's facts in a second evidence card.
 if(caseIds.has(0)&&proofIds.has(2)&&!has("problem-25","problem-4"))proofIds.delete(2);
 const unsupported=selected.filter(problem=>!({"problem-1":caseIds.has(0),"problem-2":caseIds.has(0),"problem-4":caseIds.has(0),"problem-5":caseIds.has(2),"problem-6":caseIds.has(2),"problem-7":false,"problem-8":false,"problem-3":caseIds.has(3),"problem-28":caseIds.has(1)} as Record<string,boolean>)[problem.id]);
 const proofToMethod:Record<number,number>={0:4,2:6,3:2,5:3};
 const proofSeen=(n:number)=>proofToMethod[n]!==undefined?p.seen.includes(proofToMethod[n])||(n===0&&p.seenCases.includes(6))||(n===2&&p.seenCases.includes(4))||false:ownSeen.includes(n);
 const toggleProof=(n:number)=>{const methodId=proofToMethod[n];if(methodId!==undefined){if(n===0&&p.seenCases.includes(6)){p.toggleCase(6);if(p.seen.includes(methodId))p.toggleEvidence(methodId)}else if(n===2&&p.seenCases.includes(4)){p.toggleCase(4);if(p.seen.includes(methodId))p.toggleEvidence(methodId)}else p.toggleEvidence(methodId)}else setOwnSeen(old=>toggle(old,n))};
 const joined=solutions.map(a=>actions[a.id]).join(", ").replace(/, ([^,]+)$/," and $1")||"[selected functions]";
 const salesRelevant=hasAgent("inbound","speed","revival","guardian");
 const goalScripts:Record<Goal,string>={closes:"By building the relevant agents around your current process, we can help your business "+joined+". "+(salesRelevant?"Where those improvements produce more qualified and attended appointments, your sales team has more opportunities to reach that target.":"We would need to establish how those improvements contribute to additional closes."),revenue:"Our proposed system is designed to help your business "+joined+". We can then establish which improvements could help your business recover sales opportunities and generate additional revenue.",profit:"We'll identify the sales opportunities our system can help you recover and the repetitive work it can remove. We can then assess how those improvements affect your profit after accounting for the costs of the system.",costs:"We'll configure the agents to perform the repetitive tasks we've identified. Where that removes actual expenses from your business, it can help reduce your operating costs.",workload:"We'll configure the system to "+joined+". That can reduce the amount of repetitive work your employees need to perform.",expansion:"By building a system that helps your business "+joined+", we can help you increase your capacity without necessarily increasing your staffing requirements at the same rate.",cash:hasAgent("payments")?"We'll connect the system to the relevant payment information and configure routine reminders and invoice follow-ups. That can help your business pursue outstanding payments more consistently.":"We haven't yet selected the Payments & Collections Agent. We would need to establish which part of your proposed system could improve cash collection."};
 return <div className="pr-product">
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={intro} onClick={()=>setIntro(!intro)}><span>A. Explain how you use the method to produce results</span><Chevron open={intro}/></button>{intro&&<Quote>{"The way we use AI automation is by building AI voice agents around the way your business currently operates.\n\nWe configure the agents using your business information, your qualification questions and the steps you want customers to go through.\n\nWe then connect those agents to the systems your business uses, such as your CRM, calendar and WhatsApp.\n\nSo when the agent speaks to a customer, it can do more than have a conversation. It can collect the customer's information, complete the relevant tasks and record what happened during that conversation."}</Quote>}</div>
 <small>Selected solutions</small>
 {active?<><div className="pr-solution"><Check/><span>{active.name}</span><small>{index+1}/{solutions.length}</small></div><div className="pr-panel pr-branch">
 {links.map(r=><div key={r.problem.id} className="pr-row"><span className="pr-green">✓</span><span className="pr-red">{r.problem.name}</span></div>)}
 <Mode all={all} setAll={setAll} label="All functions"/>
 <button className="pr-toggle pr-yellow" aria-expanded={b} onClick={()=>setB(!b)}><span>B. Explain how your product works</span><Chevron open={b}/></button>
 {b&&steps.map(s=><div className="pr-quote pr-comparison" key={s[0]}><div className="pr-pastel-green pr-medium">{s[2]}</div><div><span className="pr-green">“</span>{s[3]}<span className="pr-green">”</span></div></div>)}
 <hr/><button className="pr-toggle pr-yellow" aria-expanded={c} onClick={()=>setC(!c)}><span>C. Explain what outcomes each part of your product produces</span><Chevron open={c}/></button>
 {c&&steps.map(s=><div className="pr-quote pr-comparison" key={s[0]}><div className="pr-pastel-green pr-medium">{s[2]}</div><div><span className="pr-green">“</span>{s[4]}<span className="pr-green">”</span></div></div>)}
 <hr/><footer className="pr-footer"><button disabled={index===0} onClick={()=>setId(solutions[index-1].id)}>← Previous solution</button><button disabled={index===solutions.length-1} onClick={()=>setId(solutions[index+1].id)}>Next solution →</button></footer></div></>:<div className="pr-panel"><small>Confirm a problem in Discovery to see its solutions here.</small></div>}
 <hr/><h2>D. Connect those outcomes to the prospect's desired outcome</h2>
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={goalOpen} onClick={()=>setGoalOpen(!goalOpen)}><span>Prospect's desired outcome</span><Chevron open={goalOpen}/></button>{goalOpen&&<><select aria-label="Product desired outcome" value={p.goal} onChange={e=>p.setGoal(e.target.value as Goal)}>{options.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>{["closes","revenue","profit"].includes(p.goal)&&<label className="pr-field pr-pink">{p.goal==="closes"?"Target "+p.period+" closes":p.goal==="revenue"?"Target revenue (AED) "+p.period:"Target profit (AED) "+p.period}<input value={p.amount} placeholder="Enter target" onChange={e=>p.setAmount(e.target.value)}/></label>}{p.goal!=="expansion"&&<label className="pr-check"><input type="checkbox" checked={p.combined} onChange={e=>p.setCombined(e.target.checked)}/>Connect to broader business goal</label>}{(p.combined||p.goal==="expansion")&&<label className="pr-field pr-burgundy">Business goal<input value={p.businessGoal} placeholder="e.g. open a second location" onChange={e=>p.setBusinessGoal(e.target.value)}/></label>}</>}</div>
 <Quote>You mentioned that your goal is to {p.combined&&p.goal!=="expansion"&&<><span className="pr-burgundy">{p.businessGoal||"[business goal]"}</span>, and that in order to do that, you need to </>}{p.verb}<span className={p.goal==="expansion"?"pr-burgundy":"pr-pink"}>{p.desired}{p.goal==="revenue"?" in revenue":p.goal==="profit"?" in profit":""}</span>. {goalScripts[p.goal]}</Quote>
 <hr/><h2>E. Explain why your product is different from other products</h2>
 <Mode all={allDiff} setAll={setAllDiff} label="All differentiations"/>
 {differentiations.map((d,i)=>(allDiff||visibleDiff.has(i))&&<div className="pr-panel" key={i}><button className="pr-toggle" aria-expanded={expanded.includes(i)} onClick={()=>setExpanded(old=>toggle(old,i))}><span className="pr-pastel-green pr-medium">{d[0]}</span><Chevron open={expanded.includes(i)}/></button>{expanded.includes(i)&&<><Quote>{d[1]}</Quote>{i===9&&phases.map((phase,j)=><div className="pr-panel" key={phase[0]}><div className="pr-row"><span className="pr-pastel-green">{j+1}. {phase[0]}</span><small className="pr-duration">{phase[1]}</small></div>{phase[2]}</div>)}</>}</div>)}
 <hr/><h2>F. Explain why the prospect's previous solutions failed</h2>
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={prevOpen} onClick={()=>setPrevOpen(!prevOpen)}><span>Previous solution</span><Chevron open={prevOpen}/></button>{prevOpen&&<><select aria-label="Previous solution" value={prev} onChange={e=>{setPrev(Number(e.target.value));setConfirmedFailure(false)}}>{previousSolutions.map((s,i)=><option key={i} value={i}>{s[0]}</option>)}</select>{prev!==0&&<label className="pr-check"><input type="checkbox" checked={confirmedFailure} onChange={e=>setConfirmedFailure(e.target.checked)}/>Prospect confirmed this shortcoming</label>}</>}</div>
 {prev!==0&&confirmedFailure?<Quote>From what you've told me, {previousSolutions[prev][1].charAt(0).toLowerCase()+previousSolutions[prev][1].slice(1)}</Quote>:<small>{prev===0?"No previous solution to address.":"No confirmed shortcoming."}</small>}
 <hr/><h2>G. Explain why your product is different from those previous solutions</h2>
 {prev!==0&&confirmedFailure?<Quote>{previousSolutions[prev][2]}</Quote>:<small>No confirmed shortcoming selected.</small>}
 <hr/><h2>H. Support your claims with factual evidence and case studies</h2>
 {[...proofIds].sort((a,b)=>a-b).map(n=><Card key={n} title={proofs[n][0]} open={openProof.includes(n)} onToggle={()=>setOpenProof(old=>toggle(old,n))} seen={proofSeen(n)}><Quote>{proofs[n][1]}</Quote><label className="pr-check"><input type="checkbox" checked={proofSeen(n)} onChange={()=>toggleProof(n)}/>Already presented</label></Card>)}
 {[...caseIds].sort((a,b)=>a-b).map(n=>{const item=productCases[n];const open=openCases.includes(n);return <Card key={n} title={item.name} subtitle={item.industry} icon="▣" open={open} onToggle={()=>setOpenCases(old=>toggle(old,n))} seen={p.seenCases.includes(n)}><div className="pr-stats">{item.stats.map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div><div className="pr-red pr-medium">Challenge</div><Quote>{item.challenge}</Quote><div className="pr-pastel-green pr-medium">Our implementation</div><Quote>{item.solution}</Quote><div className="pr-blue pr-medium">Results</div><Quote>{item.results}</Quote><label className="pr-check"><input type="checkbox" checked={p.seenCases.includes(n)} onChange={()=>p.toggleCase(n)}/>Already presented</label></Card>})}
 {unsupported.map(problem=><div key={problem.id} className="pr-proof-gap"><span className="pr-red">{problem.name}</span><small>No directly relevant measured client case study available yet.</small></div>)}
 {!selected.length&&<small>No selected problems.</small>}
 <hr/><h2>I. Confirm that the prospect believes in how you produce results</h2>
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={qOpen} onClick={()=>setQOpen(!qOpen)}><span>Confirmation question</span><Chevron open={qOpen}/></button>{qOpen&&<select aria-label="Confirmation question" value={q} onChange={e=>setQ(Number(e.target.value))}>{["General product belief","Custom implementation","Integrated systems","Previous solution","Reliability","Remaining uncertainty"].map((s,i)=><option key={i} value={i}>{s}</option>)}</select>}</div><Quote>{confirmations[q]}</Quote>
 </div>;
}
