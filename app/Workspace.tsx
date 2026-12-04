"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {selectedFinancialOutcomesForProblem} from "./quantification/impact-selection";
import {agents,problems} from "./discovery/data";
import {activityScopes,type ActivitySelections} from "./discovery/problem-scopes";
import {matchedSolutions} from "./discovery/model";
import Pitch from "./pitch/Pitch";
import Presentation from "./presentation/Presentation";
import type {OutcomeSnapshot,ProblemBank} from "./presentation/outcome-snapshot";
import Discovery from "./discovery/Discovery";
import ObjectionHandling from "./objection-handling/ObjectionHandling";
import Quantification, { QuantIcon } from "./quantification/Quantification";
export default function Workspace({children}:{children:ReactNode}){
 const pathname=usePathname();const quant=pathname==="/quantification";const objection=pathname==="/objection-handling";
 const pitch=pathname==="/pitch";const presentation=pathname==="/presentation";
 const [pitchTarget,setPitchTarget]=useState("");
 const [businessGoal,setBusinessGoal]=useState("");
 const [outcomeSnapshot,setOutcomeSnapshot]=useState<OutcomeSnapshot>();
 const [outcomeProblems,setOutcomeProblems]=useState<ProblemBank>({});
 const [activitySelections,setActivitySelections]=useState<ActivitySelections>({});
 const [employeeCauses,setEmployeeCauses]=useState<string[]>([]);
 const [confirmedProblems,setConfirmedProblems]=useState<Record<string,boolean>>({});
 const [operationalSelections,setOperationalSelections]=useState<Record<string,string[]>>({});
 const selectOperational=(id:string,impactId:string,checked:boolean)=>setOperationalSelections(old=>({...old,[id]:checked?[...new Set([...(old[id]??[]),impactId]) ]:(old[id]??[]).filter(i=>i!==impactId)}));
 const [financialSelections,setFinancialSelections]=useState<Record<string,string[]>>({});
 const selectFinancial=(id:string,impactId:string,checked:boolean)=>setFinancialSelections(old=>({...old,[id]:checked?[...new Set([...(old[id]??[]),impactId])]:(old[id]??[]).filter(i=>i!==impactId)}));
 const confirmProblem=(id:string,confirmed:boolean)=>setConfirmedProblems(old=>({...old,[id]:confirmed}));
 // Resolve the same problem-to-solution list once for Discovery and Product.
 const solutionIdsByProblem=Object.fromEntries(problems.map(problem=>[problem.id,matchedSolutions(problem,agents,activityScopes[problem.id]?activitySelections[problem.id]??[]:employeeCauses).map(agent=>agent.id)]));
 // All workspaces stay mounted in the persistent root layout.
 return <div className={quant?"workspace-quantification":undefined}><nav className="workspace-nav" aria-label="Main navigation"><span>Precision Talks</span><div><Link href="/" aria-current={!quant&&!objection&&!pitch&&!presentation?"page":undefined}>Discovery</Link><Link href="/quantification" aria-current={quant?"page":undefined}><QuantIcon name="calculator"/>Quantification</Link><Link href="/objection-handling" aria-current={objection?"page":undefined}>Objection handling</Link><Link href="/pitch" aria-current={pitch?"page":undefined}>Pitch</Link><Link href="/presentation" aria-current={presentation?"page":undefined}>Presentation</Link></div></nav><div hidden={quant||objection||pitch||presentation}><Discovery solutionIdsByProblem={solutionIdsByProblem} activitySelections={activitySelections} onActivityChange={(id,values)=>setActivitySelections(old=>({...old,[id]:values}))} employeeCauses={employeeCauses} onEmployeeCausesChange={setEmployeeCauses} onProblemConfirmation={confirmProblem} onOperationalSelection={selectOperational} onFinancialSelection={selectFinancial}/></div><div hidden={!quant}><Quantification onOutcomeSnapshot={setOutcomeSnapshot} onOutcomeProblems={setOutcomeProblems} businessGoal={businessGoal} onBusinessGoalChange={setBusinessGoal} onPitchTargetChange={setPitchTarget} activitySelections={activitySelections} employeeCauses={employeeCauses} active={quant} confirmedProblems={confirmedProblems} operationalSelections={operationalSelections} financialSelections={Object.fromEntries(problems.map(problem=>[problem.id,selectedFinancialOutcomesForProblem(problem,financialSelections[problem.id]??[])]))}/></div><div hidden={!objection}><ObjectionHandling/></div><div hidden={!pitch}><Pitch businessGoal={businessGoal} target={pitchTarget} confirmed={confirmedProblems} operational={operationalSelections} financial={financialSelections} activities={activitySelections} employeeCauses={employeeCauses}/></div><div hidden={!presentation}><Presentation outcomeSnapshot={outcomeSnapshot} outcomeProblems={outcomeProblems} businessGoal={businessGoal} solutionIdsByProblem={solutionIdsByProblem} confirmed={confirmedProblems} target={pitchTarget} employeeCauses={employeeCauses} activities={activitySelections} operational={operationalSelections} financial={financialSelections}/></div>{children}</div>;
}
