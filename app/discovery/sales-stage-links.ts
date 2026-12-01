// Conditional additional losses in the approved five-stage sales process.
// Original operational impacts and solution libraries remain unchanged.
// Counts are independently established; a historical loss is not a promise of recovery.
import type {Problem, Agent, Outcome} from "./data";
import {positiveOutcomes, negativeToPositive} from "./outcomes";
import {personalizedFunctionRelationships} from "./personalized-functions";

export const stageLossDefinitions = {
 leads:{key:"solutionLeads",id:"negative-operational-lost-leads",label:"Lost leads",primaryLabel:"Lost leads",unit:"Leads",outcomeId:"positive-operational-fewer-lost-leads",action:"recover active sales opportunities"},
 qualified:{key:"solutionQualified",id:"negative-operational-lost-qualified-leads",label:"Lost qualified leads",primaryLabel:"Lost qualified leads",unit:"Leads",outcomeId:"positive-operational-fewer-lost-qualified-leads",action:"retain qualified sales opportunities"},
 bookings:{key:"solutionBookings",id:"negative-operational-fewer-appointments-booked",label:"Fewer appointments booked",primaryLabel:"Lost bookings",unit:"Bookings",outcomeId:"positive-operational-more-appointments-booked",action:"secure additional bookings"},
 attendance:{key:"solutionAttendance",id:"negative-operational-fewer-appointments-attended",label:"Fewer appointments attended",primaryLabel:"Lost attendance",unit:"Appointments",outcomeId:"positive-operational-more-appointments-attended",action:"increase appointment attendance"},
 closes:{key:"solutionCloses",id:"negative-operational-lost-closes",label:"Lost closes",primaryLabel:"Lost closes",unit:"Closes",outcomeId:"positive-operational-more-closes",action:"complete additional purchases or renewals"}
} as const;
type Stage=keyof typeof stageLossDefinitions;
type Rule={stages:readonly Stage[];sources:readonly string[];condition:string;mechanism:string};
const allStages=Object.keys(stageLossDefinitions) as Stage[];
const work:Rule={stages:allStages,sources:["less-staff-time-available-for-other-work","fewer-tasks-completed","fewer-customers-served"],condition:"Confirm which sales activity could not be completed because of the workload. Count the affected sales opportunities, not the hours or tasks.",mechanism:"Freeing employee capacity can help the team complete the affected sales activity, if the saved time is actually used for it."};
const info:Rule={stages:allStages,sources:["missing-business-information"],condition:"Confirm which sales activity was lost because the necessary business information was missing. Count the attributable sales losses, not the records.",mechanism:"Making the missing information available can help the team identify and act on the affected sales opportunities, if it uses that information."};
const buyer:Rule={stages:["closes"],sources:["fewer-customers-served","lost-existing-customers"],condition:"Count only purchases or renewals that were lost because buyers were not served or retained. A buyer may have multiple purchases; a lost buyer does not automatically equal a lost close.",mechanism:"Helping buyers receive support or reach the right staff can help retain purchases and renewals that would otherwise be lost."};
const rules:Record<string,readonly Rule[]>={
 "problem-4":[buyer],
 "problem-9":[{stages:["leads"],sources:["fewer-old-leads-reactivated"],condition:"Count only distinct old leads that would have returned to the active sales process. Do not equate every uncontacted or potentially reactivated lead with a confirmed lost lead.",mechanism:"Contacting eligible old leads and identifying buying intentions can return interested opportunities to the active sales process."}],
 "problem-14":[{stages:["attendance"],sources:["unused-appointment-slots","fewer-customers-served"],condition:"Count actual missed attendance attributable to no-shows, not every unused slot or unserved buyer.",mechanism:"Reminders, confirmations and rescheduling can help scheduled buyers attend."}],
 "problem-15":[work],
 "problem-16":[{stages:["bookings","attendance"],sources:["fewer-customers-served"],condition:"Count bookings or attendance that would otherwise have occurred in the cancelled slots. A vacant slot is not automatically a lost booking or attendance.",mechanism:"Earlier confirmation and rescheduling can give staff time to refill cancelled slots, if replacement opportunities exist."}],
 "problem-17":[work],
 "problem-18":[buyer],
 "problem-19":[work],
 "problem-20":[work,buyer],
 "problem-21":[buyer],
 "problem-24":[{stages:["leads"],sources:["fewer-customer-reviews","fewer-new-customers"],condition:"Count only distinct leads attributable to missing reviews, not the number of reviews or buyers asked for reviews.",mechanism:"Requesting reviews can improve review coverage and may attract additional leads if prospective buyers use those reviews."}],
 "problem-25":[info],
 "problem-26":[info],
 "problem-27":[info],
 "problem-28":[work,buyer]
};
export type ConditionalSalesImpact=typeof stageLossDefinitions[Stage]&{stage:Stage;primaryKey:string;sourceOutcomeIds:string[];condition:string;mechanism:string};
export function conditionalSalesImpacts(problem:Pick<Problem,"id"|"operationalImpacts">):ConditionalSalesImpact[]{
 const existing=new Set(problem.operationalImpacts.map(i=>i.id)),result=new Map<string,ConditionalSalesImpact>();
 for(const rule of rules[problem.id]??[]){
  const sourceOutcomeIds=rule.sources.map(s=>"negative-operational-"+s).filter(id=>existing.has(id)).map(id=>negativeToPositive.operational[id]).filter(Boolean);
  if(!sourceOutcomeIds.length)continue;
  for(const stage of rule.stages){
   const def=stageLossDefinitions[stage];
   if(existing.has(def.id)||result.has(def.id))continue;
   result.set(def.id,{...def,stage,primaryKey:"op:"+def.id.slice("negative-operational-".length)+":result",sourceOutcomeIds,condition:rule.condition,mechanism:rule.mechanism});
  }
 }
 return [...result.values()];
}
export function allOperationalImpactIds(problem:Problem):string[]{return [...problem.operationalImpacts,...conditionalSalesImpacts(problem)].map(i=>i.id);}
export function conditionalSalesOutcomes(problem:Problem,agent:Agent,selected:readonly string[]):Outcome[]{
 return conditionalSalesImpacts(problem).filter(link=>selected.includes(link.id)).flatMap(link=>{
  const functionIds=[...new Set(personalizedFunctionRelationships.filter(r=>r.problemId===problem.id&&r.solutionId===agent.id&&link.sourceOutcomeIds.includes(r.outcomeId)).flatMap(r=>r.functionIds))].filter(id=>agent.functionIds.includes(id));
  if(!functionIds.length)return [];
  const existing=positiveOutcomes[link.outcomeId];
  return [{id:link.outcomeId,title:existing?.title??"More closes",description:link.mechanism+" This may "+link.action+" only when the business confirms the connection. The number recovered must be established separately.",functionIds}];
 });
}
