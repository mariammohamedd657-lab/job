import {agents,problems,problemCategories} from "../discovery/data";
import {matchedSolutions} from "../discovery/model";
import {activityScopes,type ActivitySelections} from "../discovery/problem-scopes";
import {workflows} from "./product-data";

// Shared Product and Investment pitch prioritization. Never mutate Discovery's candidate lists.
export type ProductCandidate={problemId:string;agentIds:readonly string[];explicitlyScoped?:boolean};
export function personalizedProductSolutions(candidates:readonly ProductCandidate[]):Record<string,string[]>{
 const entries=candidates.map(c=>({...c,agentIds:[...new Set(c.agentIds)]}));
 const result:Record<string,string[]>={};
 // A confirmed activity/cause must not be hidden just because another problem has fewer options.
 const established=new Set(entries.filter(c=>c.explicitlyScoped||c.agentIds.length===1).flatMap(c=>c.agentIds));
 for(const c of entries.filter(c=>c.explicitlyScoped))result[c.problemId]=c.agentIds;
 // Resolve narrower lists before broader lists. Equal-width alternatives don't
 // feed into one another, so the result doesn't depend on Discovery order.
 const widths=[...new Set(entries.map(c=>c.agentIds.length))].sort((a,b)=>a-b);
 for(const width of widths){
  const group=entries.filter(c=>!c.explicitlyScoped&&c.agentIds.length===width);
  const grounded=new Set(established);
  for(const c of group){
   const common=c.agentIds.filter(id=>grounded.has(id));
   result[c.problemId]=common.length?common:c.agentIds;
  }
  for(const c of group)for(const id of result[c.problemId])established.add(id);
 }
 return result;
}

export function solutionsForPitch(confirmed:Record<string,boolean>,activities:ActivitySelections={},employeeCauses:readonly string[]=[],solutionIdsByProblem?:Record<string,string[]>):Record<string,string[]>{
 const selected=problemCategories.flatMap(category=>category.problemIds).map(id=>problems.find(problem=>problem.id===id)!).filter(problem=>problem&&confirmed[problem.id]);
 const candidates=selected.map(problem=>{
  const scope=activityScopes[problem.id]?activities[problem.id]??[]:employeeCauses;
  const matching=solutionIdsByProblem? (solutionIdsByProblem[problem.id]??[]).map(id=>agents[id]).filter(Boolean) : matchedSolutions(problem,agents,scope);
  const agentIds=matching.filter(agent=>workflows[agent.id]).map(agent=>agent.id);
  const explicitlyScoped=activityScopes[problem.id]?scope.length>0:problem.id==="problem-28"&&scope.length>0&&!scope.includes("Other repetitive tasks")&&agentIds.length<problem.solutions.length;
  return {problemId:problem.id,agentIds,explicitlyScoped};
 });
 return personalizedProductSolutions(candidates);
}

export function pitchVoiceAgentCount(confirmed:Record<string,boolean>,activities:ActivitySelections={},employeeCauses:readonly string[]=[]):number{
 return new Set(Object.values(solutionsForPitch(confirmed,activities,employeeCauses)).flat().filter(id=>agents[id]?.kind==="voice-agent")).size;
}
