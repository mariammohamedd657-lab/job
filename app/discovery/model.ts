import type { Agent, ImpactKind, Problem } from "./data";
import { negativeToPositive } from "./outcomes";
import { personalizedFunctionRelationships } from "./personalized-functions";
import { allBenefitExplanations, personalizedExplanations } from "./explanations";
import {conditionalSalesOutcomes} from "./sales-stage-links";

// One entry per solution ID, preserving relationship order and supporting any array length.
export function matchedSolutions(problem: Problem, library: Record<string, Agent>): Agent[] {
  return [...new Set(problem.solutions.map(item => item.solutionId))].map(id => library[id]).filter(Boolean);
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
      return { ...state, selected: { ...state.selected, [action.kind]: next } };
    }
  }
}

export function visibleOutcomes(problem: Problem, agent: Agent, kind: ImpactKind, state: ProblemState) {
  const outcomes = kind === "operational" ? agent.operationalOutcomes : agent.financialOutcomes;
  // All benefits is the complete solution library, regardless of problem or selections.
  if (state.mode === "all") return outcomes;
  // Personalized uses only this problem's checked impacts of the matching kind.
  const available = new Set((kind === "operational" ? problem.operationalImpacts : problem.financialImpacts).map(impact => impact.id));
  const supported = new Set(state.selected[kind].filter(id => available.has(id)).map(id => negativeToPositive[kind][id]));
  const original=outcomes.filter(outcome => supported.has(outcome.id));
  const additional=kind==="operational"?conditionalSalesOutcomes(problem,agent,state.selected.operational):[];
  return [...original,...additional.filter(outcome=>!original.some(o=>o.id===outcome.id))];
}

export function relevantFunctions(problem: Problem, agent: Agent, state: ProblemState) {
  if (state.mode === "all") return new Set(agent.functionIds);
  if (!problem.solutions.some(item => item.solutionId === agent.id)) return new Set<string>();
  const displayed = new Set([...visibleOutcomes(problem, agent, "operational", state), ...visibleOutcomes(problem, agent, "financial", state)].map(outcome => outcome.id));
  const linked = personalizedFunctionRelationships
    .filter(rel => rel.problemId === problem.id && rel.solutionId === agent.id && displayed.has(rel.outcomeId))
    .flatMap(rel => rel.functionIds);
  // Retain only the agent's approved function IDs; a Set deduplicates shared functions.
  const additional=conditionalSalesOutcomes(problem,agent,state.selected.operational).flatMap(o=>o.functionIds);
  return new Set([...linked,...additional].filter(id => agent.functionIds.includes(id)));
}

/** Follow the currently displayed outcomes in their existing order. No fallback across modes. */
export function visibleOutcomeExplanations(problem: Problem, agent: Agent, kind: ImpactKind, state: ProblemState) {
  const descriptions = state.mode === "all"
    ? allBenefitExplanations[agent.id]
    : personalizedExplanations[problem.id]?.[agent.id];
  return visibleOutcomes(problem, agent, kind, state).flatMap(outcome => {
    const description = descriptions?.[outcome.id]??(state.mode==="personalized"&&kind==="operational"?conditionalSalesOutcomes(problem,agent,state.selected.operational).find(o=>o.id===outcome.id)?.description:undefined);
    return description ? [{ ...outcome, description }] : [];
  });
}
