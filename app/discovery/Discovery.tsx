"use client";

import { useEffect, useId, useReducer, useRef, useState, type ReactNode } from "react";
import { displayFinancialImpacts, financialImpactSelectionIds } from "./cost-impacts";
import { agents, problems, problemCategories, type Agent, type AgentIcon, type ImpactKind, type Outcome, type Problem } from "./data";
import { employeeOverloadCauses, initialState, matchedSolutions, problemReducer, relevantFunctions, visibleOutcomes, visibleOutcomeExplanations, type Mode, type ProblemState } from "./model";
import { activityScopes, scopedProblem, type ActivitySelections } from "./problem-scopes";
import { functionLibrary } from "./functions";
import "./discovery.css";
import CaseStudyButton from "./CaseStudyButton";

function Chevron({ open = false }: { open?: boolean }) {
  return <svg className={`chevron ${open ? "is-open" : ""}`} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function Check({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function Icon({ icon }: { icon: AgentIcon }) {
  return <span className="agent-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {icon === "inbound" ? <><path d="M20 16v3a2 2 0 0 1-2.2 2A18 18 0 0 1 3 6.2 2 2 0 0 1 5 4h3l2 5-2 2a14 14 0 0 0 5 5l2-2z"/><path d="M14 3v6h6M20 3l-6 6"/></> :
     icon === "speed" ? <path d="m13 2-9 12h7l-1 8 10-12h-8z"/> :
     icon === "revival" ? <><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/><path d="M12 7v5l3 2"/></> :
     icon === "guardian" ? <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18m-12 5 2 2 4-4"/></> :
     <><rect x="4" y="6" width="16" height="14" rx="3"/><path d="M12 3v3M8 12h.01M16 12h.01M9 16h6"/></>}
  </svg></span>;
}
function CircleInput({ checked, onChange, label, className = "" }: { checked: boolean; onChange: () => void; label: string; className?: string }) {
  return <label className={`circle-label ${className}`}><input type="checkbox" className="circle-input" checked={checked} onChange={onChange}/><span>{label}</span></label>;
}
function CostTypesPopup({ label, types, selectedValues, onSelectionChange, suffix="types" }: { label:string; types:readonly string[]; selectedValues?:readonly string[]; onSelectionChange?:(values:string[])=>void; suffix?:string }) {
  const [open,setOpen]=useState(false);
  const [localSelected,setLocalSelected]=useState<string[]>([]);
  const selected=selectedValues??localSelected;
  const toggle=(type:string)=>{const next=selected.includes(type)?selected.filter(t=>t!==type):[...selected,type];if(onSelectionChange)onSelectionChange(next);else setLocalSelected(next);};
  const root=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const id=useId();
  useEffect(()=>{
    if(!open)return;
    const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){setOpen(false);trigger.current?.focus();}};
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[open]);
  return <div className="cost-types" ref={root}>
    <button ref={trigger} type="button" className="cost-types-trigger" aria-label={label+" "+suffix} aria-expanded={open} aria-controls={id} data-has-selection={selected.length>0} onClick={()=>setOpen(v=>!v)}>
      <svg viewBox="0 0 18 18" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="4" cy="9" r="1.35"/><circle cx="9" cy="9" r="1.35"/><circle cx="14" cy="9" r="1.35"/></svg>
    </button>
    {open&&<div className="cost-types-popover" id={id} role="group" aria-label={label+" "+suffix}>
      {types.map(type=><button key={type} type="button" className="cost-type-choice" aria-pressed={selected.includes(type)} onClick={()=>toggle(type)}><span className="cost-type-dot" aria-hidden="true"/><span>{type}</span></button>)}
    </div>}
  </div>;
}
function Description({ title, children, tone }: { title: string; children: ReactNode; tone?: ImpactKind }) {
  // Native independent disclosure state is preserved because the parent never unmounts.
  return <details className="description"><summary>{tone ? <span className={`outcome-tone-${tone}`}>{title}</span> : title}<Chevron/></summary><div className="description-content">{children}</div></details>;
}
function Empty({ children }: { children: ReactNode }) { return <p className="empty-note">{children}</p>; }
function OutcomeColumn({ title, outcomes, empty, tone }: { title: string; outcomes: Outcome[]; empty: string; tone: ImpactKind }) {
  return <div><h4 className="outcome-heading"><span className={`outcome-tone-${tone}`}>{title}</span></h4>{outcomes.length ? <ul className="outcome-list">{outcomes.map(outcome => <li key={outcome.id}><Check className="green-check"/><span>{outcome.title}</span></li>)}</ul> : <Empty>{empty}</Empty>}</div>;
}
function Explanations({ outcomes, empty, mode }: { outcomes: Outcome[]; empty: string; mode: Mode }) {
  return outcomes.length ? <div className="explanations">{outcomes.map(outcome => <div className={mode === "personalized" ? "explanation personalized-explanation" : "explanation"} key={outcome.id}><h5><Check className="green-check"/><span>{outcome.title}</span></h5><p>{outcome.description}</p></div>)}</div> : mode === "all" ? <Empty>{empty}</Empty> : null;
}
const pendingAgent: Agent = { id: "pending", name: "Agent not yet provided", kind: "voice-agent", icon: "generic", overview: "Solution information has not been provided yet.", temporary: false, functionIds: [], operationalOutcomes: [], financialOutcomes: [] };
function SolutionCard({ problem, agent, state: problemState, pending = false }: { problem: Problem; agent: Agent; state: ProblemState; pending?: boolean }) {
  const [mode, setMode] = useState<Mode>("personalized");
  const state = { ...problemState, mode };
  const operational = visibleOutcomes(problem, agent, "operational", state);
  const financial = visibleOutcomes(problem, agent, "financial", state);
  const relevant = relevantFunctions(problem, agent, state);
  const functions = agent.functionIds.map(id => functionLibrary[id]).filter(fn => fn && fn.availability !== "proposed" && (mode === "all" || relevant.has(fn.id)));
  const message = (kind: ImpactKind) => pending ? "Content not yet provided." : state.mode === "personalized" ? `No related ${kind} impact has been confirmed.` : `No applicable ${kind} outcomes have been provided.`;
  return <div className="solution-entry" data-solution={agent.id}>
    <div className="mode-control" role="group" aria-label="Benefit viewing mode">
      <button type="button" aria-pressed={mode === "personalized"} onClick={() => setMode("personalized")}>Personalized</button>
      <button type="button" aria-pressed={mode === "all"} onClick={() => setMode("all")}>All benefits</button>
    </div>
    <div className="solution-card">
    <div className="agent-header"><Icon icon={agent.icon}/><div><h3>{agent.name}</h3>{agent.overview && <p>{agent.overview}</p>}</div></div>
    <hr/>
    <div className="two-columns">
      <OutcomeColumn tone="operational" title="Operational outcomes" outcomes={operational} empty={message("operational")}/>
      <OutcomeColumn tone="financial" title="Financial outcomes" outcomes={financial} empty={message("financial")}/>
    </div>
    <hr/>
    <div className="description-list">
      <Description title="How the agent functions">
        {functions.length ? <ul className="function-list">{functions.map(fn => <li key={fn.id} className={mode === "personalized" ? "personalized-function" : "relevant-function"}><span>{fn.name}</span><div>{fn.description}</div></li>)}</ul> : mode === "all" ? <Empty>Content not yet provided.</Empty> : null}
      </Description>
      <Description tone="operational" title="How it produces operational outcomes"><Explanations outcomes={visibleOutcomeExplanations(problem, agent, "operational", state)} empty={message("operational")} mode={mode}/></Description>
      <Description tone="financial" title="How it produces financial outcomes"><Explanations outcomes={visibleOutcomeExplanations(problem, agent, "financial", state)} empty={message("financial")} mode={mode}/></Description>
    </div>
    </div>
  </div>;
}
export function ProblemCard({ problem, onProblemConfirmation, onOperationalSelection, onFinancialSelection, employeeCauses=[], onEmployeeCausesChange, activitySelections={}, onActivityChange }: { problem: Problem; onProblemConfirmation?: (id: string, confirmed: boolean) => void; onOperationalSelection?: (problemId:string,impactId:string,checked:boolean)=>void; onFinancialSelection?: (problemId:string,impactId:string,checked:boolean)=>void; employeeCauses?:readonly string[]; onEmployeeCausesChange?:(values:string[])=>void; activitySelections?:ActivitySelections; onActivityChange?:(id:string,values:string[])=>void }) {
  const [state, dispatch] = useReducer(problemReducer, initialState);
  const activityOptions=activityScopes[problem.id];
  const activities=activitySelections[problem.id]??[];
  const visibleProblem=activityOptions?scopedProblem(problem,activities):problem;
  const matching = matchedSolutions(problem, agents, activityOptions?activities:employeeCauses);
  const changeActivities=(next:string[])=>{
    const scoped=scopedProblem(problem,next);
    for(const kind of ["operational","financial"] as const){
      const available=new Set((kind==="operational"?scoped.operationalImpacts:displayFinancialImpacts(scoped)).map(i=>i.id));
      for(const id of state.selected[kind])if(!available.has(id)){dispatch({type:"impact",kind,id});(kind==="operational"?onOperationalSelection:onFinancialSelection)?.(problem.id,id,false);}
    }
    onActivityChange?.(problem.id,next);
  };
  return <section className="problem-card" data-problem={problem.id}>
    <div className="problem-header">
      {(problem.id==="problem-28"||activityOptions)?<div className="employee-cause-header"><CircleInput className="problem-confirm" checked={state.confirmed} onChange={() => { dispatch({type:"confirm"}); onProblemConfirmation?.(problem.id,!state.confirmed); }} label={problem.name}/>{activityOptions?<CostTypesPopup label={problem.name} suffix="activities" types={activityOptions.map(a=>a.label)} selectedValues={activities} onSelectionChange={changeActivities}/>:<CostTypesPopup label={problem.name} suffix="causes" types={Object.keys(employeeOverloadCauses)} selectedValues={employeeCauses} onSelectionChange={onEmployeeCausesChange}/>}</div>:<CircleInput className="problem-confirm" checked={state.confirmed} onChange={() => { dispatch({type:"confirm"}); onProblemConfirmation?.(problem.id,!state.confirmed); }} label={problem.name}/>}
      <CaseStudyButton problemId={problem.id}/>
      <button type="button" className="problem-toggle" aria-expanded={state.expanded} aria-controls={`${problem.id}-content`} aria-label={`${state.expanded ? "Collapse" : "Expand"} ${problem.name}`} onClick={() => dispatch({type:"expand"})}><Chevron open={state.expanded}/></button>
    </div>
    <div className="problem-content" id={`${problem.id}-content`} hidden={!state.expanded}>
      <hr className="discovery-divider"/>
      <div className="two-columns impact-columns">
        {(["operational","financial"] as const).map(kind => {
          const impacts = kind === "operational" ? visibleProblem.operationalImpacts.map(i=>({...i,costTypes:undefined})) : displayFinancialImpacts(visibleProblem);
          return <div key={kind}><h4 className="impact-heading"><span className={`impact-tone-${kind}`}>Confirmed {kind} impacts</span></h4>
            {impacts.length ? <div className="impact-list">{impacts.map(impact => {
              const checked=state.selected[kind].includes(impact.id);
              const toggle=()=>{
                // Checking an impact confirms its parent, without undoing other selections.
                if(!checked&&!state.confirmed)onProblemConfirmation?.(problem.id,true);
                const ids=kind==="financial"?financialImpactSelectionIds(visibleProblem,impact.id):[impact.id];
                for(const id of ids)if(state.selected[kind].includes(id)!==!checked){
                  dispatch({type:"impact",kind,id});
                  (kind==="operational"?onOperationalSelection:onFinancialSelection)?.(problem.id,id,!checked);
                }
              };
              const input=<CircleInput checked={checked} onChange={toggle} label={impact.label}/>;
              return impact.costTypes?<div className="cost-impact-row" key={impact.id}>{input}<CostTypesPopup label={impact.label} types={impact.costTypes}/></div>:<CircleInput key={impact.id} checked={checked} onChange={toggle} label={impact.label}/>;
            })}</div> : null}
          </div>;
        })}
      </div>
      <hr/>
      <h2 className="matched-heading">Solution</h2>
      {matching.length ? matching.map(agent => <SolutionCard key={agent.id} agent={agent} problem={activityOptions?scopedProblem(problem,activities,agent.id):problem} state={state}/>) : activityOptions?<Empty>Select the affected activities using the button beside the problem name.</Empty>:<SolutionCard agent={pendingAgent} problem={problem} state={state} pending/>}
    </div>
  </section>;
}
const problemsById: Record<string, Problem> = Object.fromEntries(problems.map(problem => [problem.id, problem]));

export default function Discovery({ onProblemConfirmation, onOperationalSelection, onFinancialSelection, employeeCauses=[], onEmployeeCausesChange, activitySelections={}, onActivityChange }: { onProblemConfirmation?: (id:string,confirmed:boolean)=>void; onOperationalSelection?: (problemId:string,impactId:string,checked:boolean)=>void; onFinancialSelection?: (problemId:string,impactId:string,checked:boolean)=>void; employeeCauses?:readonly string[]; onEmployeeCausesChange?:(values:string[])=>void; activitySelections?:ActivitySelections; onActivityChange?:(id:string,values:string[])=>void } = {}) {
  return <main className="discovery-page"><section className="discovery-shell" aria-labelledby="discovery-heading"><h1 id="discovery-heading">Discovery</h1><div className="problem-list">{problemCategories.map(category => <section className="problem-category" key={category.title}><h2 className="problem-category-title">{category.title}</h2><div className="problem-list">{category.problemIds.map(id => <ProblemCard key={id} problem={problemsById[id]} onProblemConfirmation={onProblemConfirmation} onOperationalSelection={onOperationalSelection} onFinancialSelection={onFinancialSelection} employeeCauses={employeeCauses} onEmployeeCausesChange={onEmployeeCausesChange} activitySelections={activitySelections} onActivityChange={onActivityChange}/>)}</div></section>)}</div><div className="cs-reference"><span>Email and SMS — WorldStar</span><CaseStudyButton problemId="" referenceOnly/></div></section></main>;
}
