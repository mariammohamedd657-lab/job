import type { Agent, ImpactKind, Problem } from "./data";
import {activityScopes,scopedProblem} from "./problem-scopes";
import { negativeToPositive, positiveOutcomes } from "./outcomes";
import { salesStageImpactRelationships } from "./sales-stage-impacts";
import { personalizedFunctionRelationships } from "./personalized-functions";
import { allBenefitExplanations, personalizedExplanations } from "./explanations";

// One entry per solution ID, preserving relationship order and supporting any array length.
export const employeeOverloadCauses = {
  "Repetitive questions": ["inbound", "support"],
  "Repetitive requests": ["support"],
  "Manual incoming call handling": ["inbound"],
  "Manual lead handling": ["inbound", "speed", "revival"],
  "Manual appointment management": ["guardian"],
  "Manual payment follow-ups": ["payments"],
  "Manual review requests": ["reviews"],
  "Manual CRM updates": ["crm"],
  "Other repetitive tasks": [],
} as const;
export function matchedSolutions(problem: Problem, library: Record<string, Agent>, causes: readonly string[] = []): Agent[] {
  const ids = [...new Set((activityScopes[problem.id]?scopedProblem(problem,causes):problem).solutions.map(item => item.solutionId))];
  const selected = causes.filter(cause => Object.prototype.hasOwnProperty.call(employeeOverloadCauses,cause));
  if (problem.id !== "problem-28" || !selected.length || selected.includes("Other repetitive tasks")) return ids.map(id => library[id]).filter(Boolean);
  const relevant = new Set<string>(selected.flatMap(cause => [...employeeOverloadCauses[cause as keyof typeof employeeOverloadCauses]]));
  return ids.filter(id => relevant.has(id)).map(id => library[id]).filter(Boolean);
}

export type Mode = "personalized" | "all";
export type Selection = Record<ImpactKind, string[]>;
export type ProblemState = { confirmed: boolean; expanded: boolean; mode: Mode; selected: Selection };
export const initialState: ProblemState = { confirmed: false, expanded: false, mode: "personalized", selected: { operational: [], financial: [] } };

export type Action =
  | { type: "confirm" }
  | { type: "expand" }
  | { type: "mode"; mode: Mode }
  | { type: "impact"; kind: ImpactKind; id: string };

export function problemReducer(state: ProblemState, action: Action): ProblemState {
  switch (action.type) {
    case "confirm": return { ...state, confirmed: !state.confirmed };
    case "expand": return { ...state, expanded: !state.expanded };
    case "mode": return { ...state, mode: action.mode };
    case "impact": {
      const current = state.selected[action.kind];
      const next = current.includes(action.id) ? current.filter(id => id !== action.id) : [...current, action.id];
      return { ...state, confirmed: state.confirmed || !current.includes(action.id), selected: { ...state.selected, [action.kind]: next } };
    }
  }
}

export function visibleOutcomes(problem: Problem, agent: Agent, kind: ImpactKind, state: ProblemState) {
  const outcomes = kind === "operational" ? agent.operationalOutcomes : agent.financialOutcomes;
  if(activityScopes[problem.id]){
    const impacts=kind==="operational"?problem.operationalImpacts:problem.financialImpacts;
    const ids=[...new Set(impacts.filter(i=>state.mode==="all"||state.selected[kind].includes(i.id)).map(i=>negativeToPositive[kind][i.id]))];
    const scoped=ids.map(id=>positiveOutcomes[id]).filter(Boolean);
    return state.mode==="all"?[...outcomes,...scoped.filter(o=>!outcomes.some(existing=>existing.id===o.id))]:scoped;
  }
  // Keep the complete existing library and append only applicable problem-specific sales outcomes.
  const added = kind === "operational" ? salesStageImpactRelationships.filter(rel => rel.problemId === problem.id) : [];
  const agentAdded = added.filter(rel => rel.solutionId === agent.id);
  const additionalOutcomes = [...new Set(agentAdded.map(rel => rel.outcomeId))]
    .filter(id => !outcomes.some(outcome => outcome.id === id)).map(id => positiveOutcomes[id]);
  if(kind==="financial"&&problem.id==="problem-25"&&agent.id==="dashboard"&&!outcomes.some(o=>o.id==="positive-financial-increased-revenue-potential"))additionalOutcomes.push(positiveOutcomes["positive-financial-increased-revenue-potential"]);
  const combined = [...outcomes, ...additionalOutcomes];
  if (state.mode === "all") return combined;
  // Personalized uses only this problem's checked impacts of the matching kind.
  const available = new Set((kind === "operational" ? problem.operationalImpacts : problem.financialImpacts).map(impact => impact.id));
  const supported = new Set(state.selected[kind].filter(id => available.has(id)).map(id => negativeToPositive[kind][id]));
  return combined.filter(outcome => supported.has(outcome.id) &&
    (!added.some(rel => rel.outcomeId === outcome.id) || agentAdded.some(rel => rel.outcomeId === outcome.id)));
}

export function relevantFunctions(problem: Problem, agent: Agent, state: ProblemState) {
  if (state.mode === "all") return new Set(agent.functionIds);
  if (!problem.solutions.some(item => item.solutionId === agent.id)) return new Set<string>();
  const displayed = new Set([...visibleOutcomes(problem, agent, "operational", state), ...visibleOutcomes(problem, agent, "financial", state)].map(outcome => outcome.id));
  if(activityScopes[problem.id])return new Set(displayed.size?[problem.id==="problem-29"?"function-handles-objections":"function-speaks-multiple-languages"].filter(id=>agent.functionIds.includes(id)):[]);
  const linked = [...personalizedFunctionRelationships, ...salesStageImpactRelationships]
    .filter(rel => rel.problemId === problem.id && rel.solutionId === agent.id && displayed.has(rel.outcomeId))
    .flatMap(rel => rel.functionIds);
  // Retain only the agent's approved function IDs; a Set deduplicates shared functions.
  return new Set(linked.filter(id => agent.functionIds.includes(id)));
}

/** Follow the currently displayed outcomes in their existing order. No fallback across modes. */
export function visibleOutcomeExplanations(problem: Problem, agent: Agent, kind: ImpactKind, state: ProblemState) {
  const descriptions = state.mode === "all"
    ? allBenefitExplanations[agent.id]
    : personalizedExplanations[problem.id]?.[agent.id];
  return visibleOutcomes(problem, agent, kind, state).flatMap(outcome => {
    if(activityScopes[problem.id]&&(state.mode==="personalized"||!descriptions?.[outcome.id])){
      const action=problem.id==="problem-29"?"Responds to concerns using the business’s approved objection-handling responses.":"Communicates in the customer’s preferred supported language during the selected activity.";
      return [{...outcome,description:action+" This may contribute to "+outcome.title.toLowerCase()+" when the communication issue directly causes that impact. Results depend on the customer response and configured process."}];
    }
    const description = descriptions?.[outcome.id] ?? salesStageImpactRelationships.find(rel => rel.problemId === problem.id && rel.solutionId === agent.id && rel.outcomeId === outcome.id)?.description;
    return description ? [{ ...outcome, description }] : [];
  });
}
