"use client";
import {useState,type ReactNode} from "react";
import {problems,problemCategories} from "../discovery/data";
import {branches,evidence,cases,paymentMethod} from "./method-data";
import "./presentation.css";
import Product from "./Product";
import Outcome from "./Outcome";
import type {OutcomeSnapshot,ProblemBank} from "./outcome-snapshot";
import type {ActivitySelections} from "../discovery/problem-scopes";

type Goal="closes"|"revenue"|"profit"|"costs"|"workload"|"expansion"|"cash";
const rests:Record<Goal,string>={
closes:"",revenue:"",
profit:"By automating suitable repetitive tasks and recovering sales opportunities, your business can potentially retain more profit after accounting for automation costs.",
costs:"By automating suitable repetitive tasks, your business can reduce the amount of manual work it requires and potentially reduce its operating costs.",
workload:"By automating some of the repetitive tasks your employees currently perform, your business can give them more time to complete the tasks that require their involvement.",
expansion:"AI automation can increase the number of enquiries and routine tasks your business can handle without necessarily increasing staffing requirements at the same rate.",
cash:"Automating payment reminders and follow-ups can help your business contact customers about outstanding invoices more consistently."
};
const toggle=(old:number[],id:number)=>old.includes(id)?old.filter(x=>x!==id):[...old,id];
function Quote({children}:{children:ReactNode}){return <div className="pr-quote"><span className="pr-green">“</span>{children}<span className="pr-green">”</span></div>}
function Chevron({open}:{open:boolean}){return <svg className="pr-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={open?"m6 15 6-6 6 6":"m6 9 6 6 6-6"}/></svg>}
function Check(){return <svg className="pr-green" viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>}
function Screen(){return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 3h18M4 3v13h16V3M12 16v5m-4 0 4-5 4 5M8 8h8m-8 4h5"/></svg>}
function inferredGoal(target:string):Goal{const t=target.toLowerCase();return t.includes("closes")?"closes":t.includes("profit")?"profit":t.includes("operating costs")?"costs":t.includes("cash")?"cash":t.includes("revenue")?"revenue":"closes";}
export default function Presentation({confirmed,target,businessGoal="",employeeCauses,activities={},operational={},financial={},solutionIdsByProblem,outcomeSnapshot,outcomeProblems={}}:{outcomeSnapshot?:OutcomeSnapshot;outcomeProblems?:ProblemBank;solutionIdsByProblem?:Record<string,string[]>;confirmed:Record<string,boolean>;target:string;businessGoal?:string;employeeCauses:string[];activities?:ActivitySelections;operational?:Record<string,string[]>;financial?:Record<string,string[]>}){
 const selected=problemCategories.flatMap(category=>category.problemIds).map(id=>problems.find(p=>p.id===id)).filter((p):p is (typeof problems)[number]=>!!p&&!!confirmed[p.id]&&!!branches[p.id]);
 const [currentId,setCurrentId]=useState("");
 const current=selected.findIndex(p=>p.id===currentId);const index=current<0?0:current;
 const problem=selected[index];const branch=problem&&branches[problem.id];
 const [section,setSection]=useState<"method"|"product"|"outcome">("method");
 const [method,setMethod]=useState(false);
 const [openEvidence,setOpenEvidence]=useState<Record<string,number[]>>({});
 const [openCases,setOpenCases]=useState<Record<string,number[]>>({});
 const [seen,setSeen]=useState<number[]>([]);const [seenCases,setSeenCases]=useState<number[]>([]);const [seenDemos,setSeenDemos]=useState<number[]>([]);const [ownSeen,setOwnSeen]=useState<number[]>([]);
 // Quantification is the sole source of the presentation target.
 const goal=inferredGoal(target);
 const desired=goal==="costs"? "reduce your operating costs to "+target.replace(" in operating costs","") : target||"[target closes] closes a month";
 const verb=goal==="closes"?"reach ":goal==="revenue"||goal==="profit"?"generate ":"";
 const paymentSelected=problem?.id==="problem-28"&&employeeCauses.includes("Payment collection");
 const evidenceIds=branch?(paymentSelected?[...branch.e,paymentMethod.e]:branch.e):[];
 const eOpen=problem?(openEvidence[problem.id]??evidenceIds):[];const cOpen=problem?(openCases[problem.id]??[]):[];
 return <main className="pr-page"><div className="pr-content"><section className="pr-card">
 <header className="pr-header"><h1><Screen/>Presentation</h1></header>
 <div className="pr-tabbar" role="group" aria-label="Presentation section">{(["method","product","outcome"] as const).map(item=><button key={item} className="pr-panel pr-tab pr-green pr-medium" aria-pressed={section===item} onClick={()=>setSection(item)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>{item==="method"?"Method — Underlying thesis":item==="product"?"Product — Technical vehicle":"Outcome"}</button>)}</div>
 <div className="pr-method" hidden={section!=="method"}>
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={method} onClick={()=>setMethod(!method)}><span>A. Explain what the method is</span><Chevron open={method}/></button>{method&&<Quote>AI voice automation uses artificial intelligence to speak to customers and complete tasks that employees would otherwise have to do manually, such as answering calls, contacting leads, answering questions and arranging appointments.</Quote>}</div>
 <small>Selected problems</small>
 {!problem||!branch?<div className="pr-panel"><small>Confirm a problem in Discovery to see its presentation here.</small></div>:<>
 <div className="pr-problem"><Check/><span>{problem.name}</span><Chevron open={true}/></div>
 <div className="pr-panel pr-branch">
 <h2>B. Explain why the method works</h2><Quote>{branch.works}</Quote>{paymentSelected&&<><strong>When payment follow-up contributes to their workload:</strong><Quote>{paymentMethod.works}</Quote></>}
 <h2>C. Explain why the method is better than other methods</h2>{(paymentSelected?[...branch.comparisons,...paymentMethod.comparisons]:branch.comparisons).map(([label,script])=><div className="pr-quote pr-comparison" key={label}><div className="pr-pastel-green pr-medium">Compared with {label==="CRM notifications"||label==="CRM reminders"||label==="FAQ pages"||label==="QR codes"?label:label.charAt(0).toLowerCase()+label.slice(1)}</div><div><span className="pr-green">“</span>{script}<span className="pr-green">”</span></div></div>)}
 <hr/><h2 className={!evidenceIds.length?"pr-missing-strike":undefined}>D. Support your claims with factual evidence</h2>
 {evidenceIds.map(id=>{const item=evidence[id],open=eOpen.includes(id);return <div className="pr-panel" key={id}><button className="pr-toggle" aria-expanded={open} onClick={()=>setOpenEvidence(old=>({...old,[problem.id]:toggle(eOpen,id)}))}><span className="pr-item-icon">{seen.includes(id)?<Check/>:"▤"}</span><span className="pr-grow"><span className="pr-indigo pr-medium">{item.name}</span>{seen.includes(id)&&<small className="pr-green">Already presented</small>}</span><Chevron open={open}/></button>{open&&<><Quote>{item.script}</Quote><label className="pr-check"><input type="checkbox" checked={seen.includes(id)} onChange={()=>setSeen(old=>toggle(old,id))}/>Already presented</label></>}</div>})}
 {!evidenceIds.length&&<div className="pr-panel"><span className="pr-yellow pr-medium pr-missing-strike">ⓘ No direct evidence available yet</span><small className="pr-missing-strike">A relevant demonstration or measured client result is needed.</small></div>}
 <hr/><h2 className={!branch.c.length?"pr-missing-strike":undefined}>E. Show case studies of businesses that achieved results using the method</h2>
 {branch.c.map(id=>{const item=cases[id],open=cOpen.includes(id);return <div className="pr-panel" key={id}><button className="pr-toggle" aria-expanded={open} onClick={()=>setOpenCases(old=>({...old,[problem.id]:toggle(cOpen,id)}))}><span className="pr-item-icon">{seenCases.includes(id)?<Check/>:"▣"}</span><span className="pr-grow"><span className="pr-indigo pr-medium">{item.name}</span><small>{item.industry}</small>{seenCases.includes(id)&&<small className="pr-green">Already presented</small>}</span><Chevron open={open}/></button>{open&&<>{item.stats.length>0&&<div className="pr-stats">{item.stats.map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>}<div className="pr-red pr-medium">Challenge</div><Quote>{item.challenge}</Quote><div className="pr-pastel-green pr-medium">Method used</div><Quote>{item.solution}</Quote><div className="pr-blue pr-medium">Results</div><Quote>{item.results}</Quote><small>{item.source}</small>{item.url&&<a className="pr-source-link" href={item.url} target="_blank" rel="noopener noreferrer">↗ Read original case study</a>}<label className="pr-check"><input type="checkbox" checked={seenCases.includes(id)} onChange={()=>setSeenCases(old=>toggle(old,id))}/>Already presented</label></>}</div>})}
 {!branch.c.length&&<div className="pr-panel"><span className="pr-yellow pr-medium pr-missing-strike">ⓘ No directly relevant case study available yet</span></div>}
 <hr/><h2>F. Connect the method to the prospect's desired outcome</h2>
 <Quote>You mentioned that your goal is to {businessGoal.trim()?<><span className="pr-burgundy">{businessGoal.trim()}</span>{target&&<>, and that in order to do that, you need to {verb}<span className="pr-pink">{desired}</span></>}</>:<>{verb}<span className="pr-pink">{desired}</span></>}. {paymentSelected&&goal==="cash"?paymentMethod.outcome:branch.outcomes[goal]??(goal==="closes"?`By ${branch.action}, AI automation can help your business ${branch.benefit}. That can give your sales team more opportunities to reach that target.`:goal==="revenue"?`By ${branch.action}, your business can ${branch.benefit}. That may help your business generate more revenue.`:rests[goal])}</Quote>
 <hr/><h2>G. Confirm that the prospect believes in the method before explaining how your product works</h2>
 <Quote>So based on what we've gone through, can you see why {branch.confirm}?</Quote>{paymentSelected&&<Quote>Can you see why {paymentMethod.confirm}?</Quote>}
 <hr/><footer className="pr-footer"><button disabled={index===0} onClick={()=>setCurrentId(selected[index-1].id)}>← Previous problem</button><button disabled={index===selected.length-1} onClick={()=>setCurrentId(selected[index+1].id)}>Next problem →</button></footer>
 </div></>}
 </div><div hidden={section!=="product"}><Product solutionIdsByProblem={solutionIdsByProblem} confirmed={confirmed} activities={activities} employeeCauses={employeeCauses} operational={operational} financial={financial} goal={goal} desired={desired} verb={verb} businessGoal={businessGoal.trim()} hasTarget={!!target} seenDemos={seenDemos} setSeenDemos={setSeenDemos} ownSeen={ownSeen} setOwnSeen={setOwnSeen} seen={seen} seenCases={seenCases} toggleEvidence={id=>setSeen(old=>toggle(old,id))} toggleCase={id=>setSeenCases(old=>toggle(old,id))}/></div>
 <div hidden={section!=="outcome"}>{section==="outcome"&&<Outcome snapshot={outcomeSnapshot} problemBank={outcomeProblems} confirmed={confirmed} solutionIdsByProblem={solutionIdsByProblem} activities={activities} employeeCauses={employeeCauses} operational={operational} financial={financial} businessGoal={businessGoal} seen={seen} seenCases={seenCases} seenDemos={seenDemos} ownSeen={ownSeen} toggleEvidence={id=>setSeen(old=>toggle(old,id))} toggleCase={id=>setSeenCases(old=>toggle(old,id))} toggleDemo={id=>setSeenDemos(old=>toggle(old,id))} toggleOwn={id=>setOwnSeen(old=>toggle(old,id))}/>}</div>
 </section></div></main>;
}
