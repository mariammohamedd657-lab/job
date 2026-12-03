import type {Problem} from "./data";
type Activity={label:string;agent:string;operational:readonly string[];financial:readonly string[]};
const sales=["lost-leads","fewer-closes"] as const;
const revenue=["lost-potential-revenue"] as const;
const objections:readonly Activity[]=[
 {label:"During incoming calls",agent:"inbound",operational:sales,financial:revenue},
 {label:"During calls with new leads",agent:"speed",operational:sales,financial:revenue},
 {label:"During calls with previous or reactivated leads",agent:"revival",operational:sales,financial:revenue},
];
const languages:readonly Activity[]=[
 {label:"Incoming calls",agent:"inbound",operational:sales,financial:revenue},
 {label:"New lead conversations",agent:"speed",operational:sales,financial:revenue},
 {label:"Previous lead conversations",agent:"revival",operational:sales,financial:revenue},
 {label:"Appointment management",agent:"guardian",operational:["fewer-appointments-attended"],financial:revenue},
 {label:"Customer support",agent:"support",operational:["fewer-customers-served","fewer-closes"],financial:revenue},
 {label:"Payment collection",agent:"payments",operational:["more-unpaid-invoices"],financial:["delayed-cash-collection","money-lost-from-unpaid-invoices"]},
 {label:"Review requests",agent:"reviews",operational:["fewer-customer-reviews"],financial:revenue},
];
export const activityScopes:Readonly<Record<string,readonly Activity[]>>={"problem-29":objections,"problem-30":languages};
export type ActivitySelections=Record<string,string[]>;
export function selectedActivities(problemId:string,values:readonly string[]){return (activityScopes[problemId]??[]).filter(a=>values.includes(a.label));}
export function scopedProblem(problem:Problem,values:readonly string[],agentId?:string):Problem{
 if(!activityScopes[problem.id])return problem;
 const activities=selectedActivities(problem.id,values).filter(a=>!agentId||a.agent===agentId);
 const ops=new Set(activities.flatMap(a=>a.operational.map(id=>"negative-operational-"+id)));
 const fin=new Set(activities.flatMap(a=>a.financial.map(id=>"negative-financial-"+id)));
 return {...problem,operationalImpacts:problem.operationalImpacts.filter(i=>ops.has(i.id)),financialImpacts:problem.financialImpacts.filter(i=>fin.has(i.id)),solutions:problem.solutions.filter(s=>activities.some(a=>a.agent===s.solutionId))};
}
export function scopedFigureKey(id:string,selections:ActivitySelections){return activityScopes[id]?id+":"+JSON.stringify([...(selections[id]??[])].sort()):id;}
