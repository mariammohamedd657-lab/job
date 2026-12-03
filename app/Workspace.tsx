"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {selectedFinancialOutcomesForProblem} from "./quantification/impact-selection";
import {problems} from "./discovery/data";
import {scopedProblem,type ActivitySelections} from "./discovery/problem-scopes";
import Discovery from "./discovery/Discovery";
import Quantification, { QuantIcon } from "./quantification/Quantification";
export default function Workspace({children}:{children:ReactNode}){
 const pathname=usePathname();const quant=pathname==="/quantification";
 const [activitySelections,setActivitySelections]=useState<ActivitySelections>({});
 const [employeeCauses,setEmployeeCauses]=useState<string[]>([]);
 const [confirmedProblems,setConfirmedProblems]=useState<Record<string,boolean>>({});
 const [operationalSelections,setOperationalSelections]=useState<Record<string,string[]>>({});
 const selectOperational=(id:string,impactId:string,checked:boolean)=>setOperationalSelections(old=>({...old,[id]:checked?[...new Set([...(old[id]??[]),impactId]) ]:(old[id]??[]).filter(i=>i!==impactId)}));
 const [financialSelections,setFinancialSelections]=useState<Record<string,string[]>>({});
 const selectFinancial=(id:string,impactId:string,checked:boolean)=>setFinancialSelections(old=>({...old,[id]:checked?[...new Set([...(old[id]??[]),impactId])]:(old[id]??[]).filter(i=>i!==impactId)}));
 const confirmProblem=(id:string,confirmed:boolean)=>setConfirmedProblems(old=>({...old,[id]:confirmed}));
 // Both workspaces stay mounted in the persistent root layout.
 return <div className={quant?"workspace-quantification":undefined}><nav className="workspace-nav" aria-label="Main navigation"><span>Precision Talks</span><div><Link href="/" aria-current={!quant?"page":undefined}>Discovery</Link><Link href="/quantification" aria-current={quant?"page":undefined}><QuantIcon name="calculator"/>Quantification</Link></div></nav><div hidden={quant}><Discovery activitySelections={activitySelections} onActivityChange={(id,values)=>setActivitySelections(old=>({...old,[id]:values}))} employeeCauses={employeeCauses} onEmployeeCausesChange={setEmployeeCauses} onProblemConfirmation={confirmProblem} onOperationalSelection={selectOperational} onFinancialSelection={selectFinancial}/></div><div hidden={!quant}><Quantification activitySelections={activitySelections} employeeCauses={employeeCauses} active={quant} confirmedProblems={confirmedProblems} operationalSelections={operationalSelections} financialSelections={Object.fromEntries(problems.map(problem=>[problem.id,selectedFinancialOutcomesForProblem(scopedProblem(problem,activitySelections[problem.id]??[]),financialSelections[problem.id]??[])]))}/></div>{children}</div>;
}
