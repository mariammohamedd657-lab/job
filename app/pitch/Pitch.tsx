"use client";
import { Fragment, type ReactNode } from "react";
import { agents, problems, type Agent, type ImpactKind, type Problem } from "../discovery/data";
import { functionLibrary } from "../discovery/functions";
import { initialState, matchedSolutions, relevantFunctions, visibleOutcomes, visibleOutcomeExplanations, type ProblemState } from "../discovery/model";
import { activityScopes, scopedProblem, type ActivitySelections } from "../discovery/problem-scopes";
import "./pitch.css";

type Props = {
  target: string;
  businessGoal?: string;
  confirmed: Record<string, boolean>;
  operational: Record<string, string[]>;
  financial: Record<string, string[]>;
  activities: ActivitySelections;
  employeeCauses: string[];
};

const speech: Record<string, string> = {
  "problem-1": "missing incoming calls",
  "problem-5": "taking too long to call new leads",
  "problem-9": "leaving previous leads in the CRM without calling them again",
};
const features: Record<string, string> = {
  "function-answers-incoming-calls": "answers incoming calls around the clock and follows your call-handling rules, so callers can ask questions even when your team’s unavailable",
  "function-calls-new-leads": "calls new leads from your connected forms and ads within 60 seconds and follows your process for qualifying them and booking appointments",
  "function-calls-old-leads": "calls previous leads in your CRM to find out who’s interested again and can qualify them and book appointments",
};
const firstOutcomes: Record<string, string> = {
  "problem-1": "stop you from losing leads when nobody on your team can pick up",
  "problem-5": "stop you from losing new leads while they’re waiting for a call",
  "problem-9": "restart conversations with previous leads who are ready to buy",
};
const lowerFirst = (value: string) => value.charAt(0).toLowerCase() + value.slice(1);
function Quote({ tone, children }: { tone: string; children: ReactNode }) {
  return <p className="pitch-spoken"><b className={tone}>“</b>{children}<b className={tone}>”</b></p>;
}

function Solution({ problem, agent, state }: { problem: Problem; agent: Agent; state: ProblemState }) {
  const functions = [...relevantFunctions(problem, agent, state)].map(id => functionLibrary[id]).filter(f => f && f.availability !== "proposed");
  const [first, ...rest] = functions;
  const action = first ? features[first.id] ?? lowerFirst(first.description.replace(/^The agent /i, "").replace(/\.$/, "")) : agent.overview.replace(/^(The agent |It )/i, "").replace(/\.$/, "");
  function outcomes(kind: ImpactKind) {
    const tone = "outcome-tone-" + kind;
    const explanations = visibleOutcomeExplanations(problem, agent, kind, state);
    return visibleOutcomes(problem, agent, kind, state).map(outcome => {
      const description = explanations.find(item => item.id === outcome.id)?.description;
      const financial = kind === "financial";
      const approved = outcome.id === "positive-operational-fewer-lost-leads" ||
        (problem.id === "problem-9" && outcome.id === "positive-operational-more-old-leads-reactivated");
      const phrase = outcome.id === "positive-financial-increased-revenue-potential" ? "increase your revenue potential"
        : approved && firstOutcomes[problem.id] ? firstOutcomes[problem.id] : "work toward " + lowerFirst(outcome.title);
      return <Fragment key={outcome.id}><hr/>
        <Quote tone={tone}>{financial ? "And it’s also going to " : "And what that’s going to do for you is "}<span className={tone}>{phrase}.</span></Quote>
        {description && <Quote tone={tone}><span className={tone}>{description}</span></Quote>}
      </Fragment>;
    });
  }
  return <section className="solution-card">
    <Quote tone="pitch-feature">What we’re going to do is set up the <span className="pitch-feature">{agent.name}</span>, which <span className="pitch-feature">{action}.{rest.map(fn => " " + fn.description).join("")}</span></Quote>
    {outcomes("operational")}{outcomes("financial")}
  </section>;
}

export default function Pitch({ target, businessGoal="", confirmed, operational, financial, activities, employeeCauses }: Props) {
  const selected = problems.filter(problem => confirmed[problem.id]);
  return <main className="discovery-page pitch-page"><section className="discovery-shell"><h1>Pitch</h1>
    <Quote tone="pitch-feature">Okay, let me show you how we’d fix those issues{target && <> and help you get closer to your goal of <span className="pitch-target">{target}</span>, so you can <span className="pitch-goal">{businessGoal.trim()||"[prospect’s goal]"}</span></>}.</Quote>
    <div className="problem-list">{selected.map((problem, index) => {
      const circumstances = activityScopes[problem.id] ? activities[problem.id] ?? [] : employeeCauses;
      const matching = matchedSolutions(problem, agents, circumstances);
      const checkedOperational = operational[problem.id] ?? [];
      const checkedFinancial = financial[problem.id] ?? [];
      const state: ProblemState = {
        ...initialState,
        confirmed: true,
        selected: {
          operational: checkedOperational.length ? checkedOperational : problem.operationalImpacts.map(impact => impact.id),
          financial: checkedFinancial.length ? checkedFinancial : problem.financialImpacts.map(impact => impact.id),
        },
      };
      return <details className="problem-card" key={problem.id} open={index === 0}>
        <summary className="problem-header"><span className="circle-label problem-confirm"><span aria-hidden="true" className="pitch-check">✓</span><span>{index + 1}. {problem.name}</span></span><svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
        <div className="problem-content"><hr className="discovery-divider"/>
          <Quote tone="pitch-problem">Remember how you mentioned one of the biggest problems you’re facing is <span className="pitch-problem">{speech[problem.id] ?? lowerFirst(problem.name)}</span>?</Quote>
          {matching.map(agent => <Solution key={agent.id} agent={agent} problem={scopedProblem(problem, circumstances, agent.id)} state={state}/>)}
          <Quote tone="pitch-feature">Does that make sense? And do you feel like this could help you?</Quote>
        </div>
      </details>;
    })}</div>
    {!selected.length && <p className="empty-note">Confirm a problem in Discovery to see its pitch here.</p>}
  </section></main>;
}
