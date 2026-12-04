"use client";
import {useState,type ReactNode} from "react";
import {problems,problemCategories} from "../discovery/data";
import {branches,evidence,cases} from "./method-data";
import "./presentation.css";

type Goal="closes"|"revenue"|"profit"|"costs"|"workload"|"expansion"|"cash";
const goalOptions:[Goal,string][]=[["closes","More closes"],["revenue","More revenue"],["profit","More profit"],["costs","Lower operating costs"],["workload","Less employee workload"],["expansion","Business expansion"],["cash","Better cash collection"]];
const rests:Record<Goal,string>={
closes:"By using AI voice automation to contact more leads, qualify them and arrange more appointments, we can give your sales team more opportunities to reach that target.",
revenue:"By using AI voice automation to recover some of the sales opportunities you're currently losing, we can help your business generate more revenue from the leads you're already receiving.",
profit:"By using AI voice automation to generate more sales from the leads you're already paying for and reduce the cost of handling repetitive tasks, we can help your business retain more profit.",
costs:"By using AI voice automation to handle some of the repetitive tasks your employees currently perform, we can reduce the amount of manual work your business requires and potentially reduce the cost of running your operations.",
workload:"By using AI voice automation to handle some of the repetitive tasks your employees currently perform, we can give your team more time to complete the tasks that require their involvement.",
expansion:"By using AI voice automation to increase the number of enquiries, appointments and customers your business can handle, we can help you increase your operational capacity without necessarily increasing your staffing requirements at the same rate.",
cash:"By using AI voice automation to send payment reminders and follow up on outstanding invoices consistently, we can help your business collect more of the cash it's owed and receive payments on time."
};
const phrases:Record<string,string>={"problem-1":"your missed calls","problem-5":"your slow response to new leads","problem-3":"your missed bookings during calls","problem-24":"the fact that your buyers aren't being asked for reviews"};
const toggle=(old:number[],id:number)=>old.includes(id)?old.filter(x=>x!==id):[...old,id];
function Quote({children}:{children:ReactNode}){return <div className="pr-quote"><span className="pr-green">“</span>{children}<span className="pr-green">”</span></div>}
function Chevron({open}:{open:boolean}){return <svg className="pr-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={open?"m6 15 6-6 6 6":"m6 9 6 6 6-6"}/></svg>}
function Check(){return <svg className="pr-green" viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>}
function Screen(){return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 3h18M4 3v13h16V3M12 16v5m-4 0 4-5 4 5M8 8h8m-8 4h5"/></svg>}
function inferredGoal(target:string):Goal{const t=target.toLowerCase();return t.includes("closes")?"closes":t.includes("profit")?"profit":t.includes("operating costs")?"costs":t.includes("cash")?"cash":t.includes("revenue")?"revenue":"closes";}
export default function Presentation({confirmed,target,employeeCauses}:{confirmed:Record<string,boolean>;target:string;employeeCauses:string[]}){
 const selected=problemCategories.flatMap(category=>category.problemIds).map(id=>problems.find(p=>p.id===id)).filter((p):p is (typeof problems)[number]=>!!p&&!!confirmed[p.id]&&!!branches[p.id]);
 const [currentId,setCurrentId]=useState("");
 const current=selected.findIndex(p=>p.id===currentId);const index=current<0?0:current;
 const problem=selected[index];const branch=problem&&branches[problem.id];
 const [method,setMethod]=useState(false);
 const [openEvidence,setOpenEvidence]=useState<Record<string,number[]>>({});
 const [openCases,setOpenCases]=useState<Record<string,number[]>>({});
 const [seen,setSeen]=useState<number[]>([]);const [seenCases,setSeenCases]=useState<number[]>([]);
 const [showGoal,setShowGoal]=useState(false);
 const [goalOverride,setGoalOverride]=useState<Goal|null>(null);
 const [targets,setTargets]=useState<Partial<Record<Goal,string>>>({});
 const [businessGoal,setBusinessGoal]=useState("");
 const [combined,setCombined]=useState(false);
 const goal=goalOverride??inferredGoal(target);
 const numeric=goal==="closes"||goal==="revenue"||goal==="profit";
 const match=target.match(/^(?:AED )?([\d,.]+)\s+(?:closes|in .+?)\s+(a day|a week|a month|a year)$/i);
 const period=match&&inferredGoal(target)===goal?match[2]:"a month";
 const amount=targets[goal]??(match&&inferredGoal(target)===goal?match[1]:"");
 const desired=goal==="closes"?(amount||"[target closes]")+" closes "+period:goal==="revenue"||goal==="profit"?"AED "+(amount||"[target "+goal+"]")+" "+period:goal==="costs"?"reduce your monthly operating costs":goal==="workload"?"reduce your employees' workload":goal==="expansion"?businessGoal||"[business goal]":"improve your cash collection";
 const verb=goal==="closes"?"reach ":goal==="revenue"||goal==="profit"?"generate ":"";
 const goalEnd=businessGoal==="open a second location"?"opening that second location":businessGoal||"[business goal]";
 const desiredConfirmation=goal==="revenue"||goal==="profit"?desired+" in "+goal:goal==="costs"?"lower operating costs":goal==="workload"?"a lower employee workload":goal==="cash"?"better cash collection":desired;
 const eOpen=problem?(openEvidence[problem.id]??branch.e):[];const cOpen=problem?(openCases[problem.id]??[]):[];
 return <main className="pr-page"><div className="pr-content"><section className="pr-card">
 <header className="pr-header"><h1><Screen/>Presentation</h1></header>
 <div className="pr-panel"><strong>Establish the necessary beliefs</strong><div className="pr-row pr-start"><svg className="pr-green" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg><div><div className="pr-green pr-medium">Method — Underlying thesis</div><p>The method is the best way to achieve their desired outcome.</p></div></div></div>
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={method} onClick={()=>setMethod(!method)}><span>A. Explain what the method is</span><Chevron open={method}/></button>{method&&<Quote>The approach we take is using AI voice automation to handle conversations and repetitive tasks that businesses would otherwise rely on employees to handle manually.</Quote>}</div>
 <small>Selected problems</small>
 {!problem||!branch?<div className="pr-panel"><small>Confirm a problem in Discovery to see its presentation here.</small></div>:<>
 <div className="pr-problem"><Check/><span>{problem.name}</span><Chevron open={true}/></div>
 <div className="pr-panel pr-branch">
 <h2>B. Explain why the method works</h2><Quote>{branch.works}</Quote>
 <h2>C. Explain why the method is better than other methods</h2><Quote>{branch.better}</Quote>
 {problem.id==="problem-28"&&employeeCauses.includes("Payment collection")&&<><strong>When payment follow-up contributes to their workload:</strong><Quote>Your employees don't need to manually check every outstanding invoice and contact every customer about their payment. Automation can handle routine payment reminders and follow-ups, while your employees handle cases that require a person.</Quote></>}
 <hr/><h2>D. Support your claims with factual evidence</h2>
 {branch.e.map(id=>{const item=evidence[id],open=eOpen.includes(id);return <div className="pr-panel" key={id}><button className="pr-toggle" aria-expanded={open} onClick={()=>setOpenEvidence(old=>({...old,[problem.id]:toggle(eOpen,id)}))}><span className="pr-item-icon">{seen.includes(id)?<Check/>:"▤"}</span><span className="pr-grow"><span className="pr-indigo pr-medium">{item.name}</span><small>{item.type}</small>{seen.includes(id)&&<small className="pr-green">Already presented</small>}</span><Chevron open={open}/></button>{open&&<><Quote>{item.script}</Quote><small>{item.source}</small><label className="pr-check"><input type="checkbox" checked={seen.includes(id)} onChange={()=>setSeen(old=>toggle(old,id))}/>Already presented</label></>}</div>})}
 {!branch.e.length&&<div className="pr-panel"><span className="pr-yellow pr-medium">ⓘ No direct evidence available yet</span><small>A relevant demonstration or measured client result is needed.</small></div>}
 <hr/><h2>E. Show case studies of businesses that achieved results using the method</h2>
 {branch.c.map(id=>{const item=cases[id],open=cOpen.includes(id);return <div className="pr-panel" key={id}><button className="pr-toggle" aria-expanded={open} onClick={()=>setOpenCases(old=>({...old,[problem.id]:toggle(cOpen,id)}))}><span className="pr-item-icon">{seenCases.includes(id)?<Check/>:"▣"}</span><span className="pr-grow"><span className="pr-indigo pr-medium">{item.name}</span><small>{item.industry}</small>{seenCases.includes(id)&&<small className="pr-green">Already presented</small>}</span><Chevron open={open}/></button>{open&&<><div className="pr-stats">{item.stats.map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div><div className="pr-red pr-medium">Challenge</div><Quote>{item.challenge}</Quote><div className="pr-pastel-green pr-medium">Solution</div><Quote>{item.solution}</Quote><div className="pr-blue pr-medium">Results</div><Quote>{item.results}</Quote><small>{item.source}</small><label className="pr-check"><input type="checkbox" checked={seenCases.includes(id)} onChange={()=>setSeenCases(old=>toggle(old,id))}/>Already presented</label></>}</div>})}
 {!branch.c.length&&<div className="pr-panel"><span className="pr-yellow pr-medium">ⓘ No directly relevant case study available yet</span></div>}
 <hr/><h2>F. Connect the method to the prospect's desired outcome</h2>
 <div className="pr-panel"><button className="pr-toggle pr-yellow" aria-expanded={showGoal} onClick={()=>setShowGoal(!showGoal)}><span>Prospect's desired outcome</span><Chevron open={showGoal}/></button>{showGoal&&<><select aria-label="Desired outcome" value={goal} onChange={e=>setGoalOverride(e.target.value as Goal)}>{goalOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>{numeric&&<label className="pr-field pr-pink">{goal==="closes"?"Target "+period+" closes":goal==="revenue"?"Target revenue (AED) "+period:"Target profit (AED) "+period}<input value={amount} placeholder="Enter target" onChange={e=>setTargets(old=>({...old,[goal]:e.target.value}))}/></label>}{goal!=="expansion"&&<label className="pr-check"><input type="checkbox" checked={combined} onChange={e=>setCombined(e.target.checked)}/>Connect to broader business goal</label>}{(combined||goal==="expansion")&&<label className="pr-field pr-burgundy">Business goal<input value={businessGoal} placeholder="e.g. open a second location" onChange={e=>setBusinessGoal(e.target.value)}/></label>}</>}</div>
 <Quote>You mentioned that your goal is to {combined&&goal!=="expansion"?<><span className="pr-burgundy">{businessGoal||"[business goal]"}</span>, and that in order to do that, you need to {verb}<span className="pr-pink">{desired}</span>.</>:<>{verb}<span className={goal==="expansion"?"pr-burgundy":"pr-pink"}>{desired}</span>.</>} {rests[goal]}{combined&&goal!=="expansion"&&<> That can help you work towards your goal of <span className="pr-burgundy">{goalEnd}</span>.</>}</Quote>
 <hr/><h2>G. Confirm that the prospect believes in the method before explaining how your product works</h2>
 <Quote>So based on what we've gone through, can you see how AI voice automation could help you address <span className="pr-red">{phrases[problem.id]??problem.name.charAt(0).toLowerCase()+problem.name.slice(1)}</span> and get closer to <span className="pr-pink">{desiredConfirmation}</span>?</Quote>
 <hr/><footer className="pr-footer"><button disabled={index===0} onClick={()=>setCurrentId(selected[index-1].id)}>← Previous problem</button><button disabled={index===selected.length-1} onClick={()=>setCurrentId(selected[index+1].id)}>Next problem →</button></footer>
 </div></>}
 </section></div></main>;
}
