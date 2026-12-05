import type {Problem} from "./data";
type Activity={label:string;agent:string|readonly string[];operational:readonly string[];financial:readonly string[]};
const revenue=["lost-potential-revenue"] as const;
const objectionAgents=["inbound","speed","revival"] as const;
const objections:readonly Activity[]=[
 {label:"During calls with new leads",agent:["inbound","speed"],operational:["lost-leads","lost-qualified-leads"],financial:revenue},
 {label:"During calls with previous leads",agent:"revival",operational:["fewer-old-leads-reactivated"],financial:revenue},
 {label:"During calls with reactivated leads",agent:"revival",operational:["lost-leads","lost-qualified-leads"],financial:revenue},
 {label:"During calls with qualified leads",agent:objectionAgents,operational:["fewer-appointments-booked"],financial:revenue},
 {label:"During calls with booked leads",agent:objectionAgents,operational:["fewer-appointments-attended"],financial:revenue},
 {label:"During closing conversations",agent:objectionAgents,operational:["fewer-closes"],financial:revenue},
];
const supportsAgent=(activity:Activity,agentId:string)=>typeof activity.agent==="string"?activity.agent===agentId:activity.agent.includes(agentId);
const languageSales=["lost-leads","lost-qualified-leads","fewer-appointments-booked","fewer-closes"] as const;
const languages:readonly Activity[]=[
 {label:"Incoming calls",agent:"inbound",operational:languageSales,financial:revenue},
 {label:"New lead conversations",agent:"speed",operational:languageSales,financial:revenue},
 {label:"Previous lead conversations",agent:"revival",operational:["fewer-old-leads-reactivated",...languageSales],financial:revenue},
 {label:"Appointment management",agent:"guardian",operational:["fewer-appointments-attended"],financial:revenue},
 {label:"Customer support",agent:"support",operational:["lost-existing-customers","fewer-closes"],financial:revenue},
 {label:"Payment collection",agent:"payments",operational:[],financial:["delayed-cash-collection","money-lost-from-unpaid-invoices"]},
 {label:"Review requests",agent:"reviews",operational:[],financial:revenue},
];
export const activityScopes:Readonly<Record<string,readonly Activity[]>>={"problem-29":objections,"problem-30":languages};
export type ActivitySelections=Record<string,string[]>;
export function selectedActivities(problemId:string,values:readonly string[]){return (activityScopes[problemId]??[]).filter(a=>values.includes(a.label));}
export function scopedProblem(problem:Problem,values:readonly string[],agentId?:string):Problem{
 if(!activityScopes[problem.id])return problem;
 // Match employee overload: no selection shows all candidate solutions.
 const activities=(values.length?selectedActivities(problem.id,values):activityScopes[problem.id]).filter(a=>!agentId||supportsAgent(a,agentId));
 const ops=new Set(activities.flatMap(a=>a.operational.map(id=>"negative-operational-"+id)));
 const fin=new Set(activities.flatMap(a=>a.financial.map(id=>"negative-financial-"+id)));
 return {...problem,operationalImpacts:problem.operationalImpacts.filter(i=>ops.has(i.id)),financialImpacts:problem.financialImpacts.filter(i=>fin.has(i.id)),solutions:problem.solutions.filter(s=>activities.some(a=>supportsAgent(a,s.solutionId)))};
}
