// Product-only pitch prioritization. Never mutate Discovery's candidate lists.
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
