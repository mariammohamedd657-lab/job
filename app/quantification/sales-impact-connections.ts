// Conditional consequences of selected operational impacts, not automatic identities.
// All values refer to one deduplicated monthly population for the selected problem.
export const salesImpactStages=[
 {key:"solutionLeads",label:"Lost leads per month",unit:"Leads"},
 {key:"solutionQualified",label:"Lost qualified leads per month",unit:"Leads"},
 {key:"solutionBookings",label:"Lost bookings per month",unit:"Bookings"},
 {key:"solutionAttendance",label:"Lost attendance per month",unit:"Appointments"},
 {key:"solutionCloses",label:"Lost closes per month",unit:"Closes"}
] as const;
export type SalesImpactStage=typeof salesImpactStages[number]["key"];
const all=salesImpactStages.map(s=>s.key);
const prefix="negative-operational-";
const indirect:Readonly<Record<string,readonly SalesImpactStage[]>>={
 "fewer-old-leads-reactivated":["solutionLeads"],
 "unused-appointment-slots":["solutionBookings","solutionAttendance"],
 "lost-existing-customers":["solutionCloses"],
 "fewer-customers-served":["solutionCloses"],
 "less-staff-time-available-for-other-work":all,
 "fewer-tasks-completed":all,
 "fewer-customer-reviews":["solutionLeads"],
 "missing-business-information":all,
 "fewer-new-customers":["solutionCloses"]
};
const direct:Partial<Record<SalesImpactStage,string>>={solutionLeads:"lost-leads",solutionQualified:"lost-qualified-leads",solutionBookings:"fewer-appointments-booked",solutionAttendance:"fewer-appointments-attended"};
export const salesLossKey=(stage:SalesImpactStage)=>"sales-stage-loss:"+stage;
export const salesRecoveryKey=(stage:SalesImpactStage)=>stage+"RecoveryRate";
export const salesLossFactKey=(stage:SalesImpactStage)=>stage+"LossBasis";
export function salesImpactConnections(problemId:string,impacts:readonly {id:string;name:string}[]){
 return salesImpactStages.flatMap(stage=>{
  const sources=impacts.filter(impact=>{
   const id=impact.id.replace(prefix,"");
   return indirect[id]?.includes(stage.key)||(problemId==="problem-16"&&id==="fewer-customers-served"&&(stage.key==="solutionBookings"||stage.key==="solutionAttendance"));
  });
  if(!sources.length)return [];
  const existing=impacts.find(impact=>impact.id===prefix+direct[stage.key]);
  return [{...stage,field:{key:salesLossKey(stage.key),label:stage.label,unit:stage.unit,estimated:true},sources,existing}];
 });
}
