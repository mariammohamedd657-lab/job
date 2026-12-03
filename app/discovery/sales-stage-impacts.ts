// Additional, problem-specific sales-stage consequences. These are conditional
// relationships, not conversions or promises of improved sales.
type Stage = "L" | "Q" | "B" | "A" | "C";
const stageIds: Record<Stage, [string, string]> = {
  L: ["lost-leads", "fewer-lost-leads"],
  Q: ["lost-qualified-leads", "fewer-lost-qualified-leads"],
  B: ["fewer-appointments-booked", "more-appointments-booked"],
  A: ["fewer-appointments-attended", "more-appointments-attended"],
  C: ["fewer-closes", "more-closes"],
};
export type SalesStageImpactRelationship = {
  problemId: string; solutionId: string; impactId: string; outcomeId: string;
  functionIds: string[]; description: string;
};
function relationship(n: number, solutionId: string, stage: Stage, functions: string[], description: string): SalesStageImpactRelationship {
  return { problemId: "problem-" + n, solutionId,
    impactId: "negative-operational-" + stageIds[stage][0],
    outcomeId: "positive-operational-" + stageIds[stage][1],
    functionIds: functions.map(f => "function-" + f), description };
}
const stages: Stage[] = ["L", "Q", "B", "A", "C"];
const staffWork: Record<Stage, string> = {
  L: "responding to and following up with leads before they are lost",
  Q: "contacting and qualifying interested leads before they disengage",
  B: "booking appointments for interested leads",
  A: "confirming appointments, following up and helping customers attend",
  C: "following up on purchase decisions and completing sales",
};
const staff = (n: number, agent: string, stage: Stage, functions: string[], work: string) =>
  relationship(n, agent, stage, functions,
    work + " can free employees' time for " + staffWork[stage] + ". This outcome applies only if that sales activity is currently affected and the freed time is used for it.");
const dashboardWork: Record<Stage, [string[], string]> = {
  L: [["displays-call-records", "displays-failed-requests"], "spot leads that need follow-up and contact them before they are lost"],
  Q: [["displays-call-transcripts", "displays-call-records"], "identify incomplete qualification and follow up with qualified leads"],
  B: [["displays-confirmed-bookings", "displays-failed-requests"], "identify booking gaps and arrange appointments where possible"],
  A: [["displays-confirmed-bookings", "displays-call-records"], "identify appointments that need attention and follow up before the appointment"],
  C: [["displays-call-transcripts", "displays-failed-requests"], "identify unresolved sales enquiries and follow up on purchase decisions"],
};
export const salesStageImpactRelationships: SalesStageImpactRelationship[] = [
  relationship(4, "inbound", "C", ["routes-calls-to-staff", "flags-requests-requiring-staff"], "Routes or flags urgent sales-related calls for employees. If employees respond in time and resolve the customer's issue, an otherwise lost purchase may be completed."),
  relationship(9, "revival", "L", ["calls-old-leads", "identifies-buying-intentions", "follows-up-with-leads"], "Contacts old leads, identifies renewed buying intentions and follows up with them. Leads that are still interested can return to the active sales process instead of being lost."),
  relationship(14, "guardian", "A", ["sends-appointment-reminders", "confirms-appointments", "reschedules-appointments"], "Reminds customers, confirms appointments and reschedules when necessary. Customers who would otherwise miss their appointments may attend instead."),
  relationship(16, "guardian", "B", ["communicates-appointment-cancellations", "checks-appointment-availability", "reschedules-appointments"], "Communicates cancellations and helps reschedule appointments. Earlier notice can give employees time to fill released slots; additional bookings depend on finding available customers."),
  relationship(16, "guardian", "A", ["communicates-appointment-cancellations", "sends-appointment-reminders", "confirms-appointments", "reschedules-appointments"], "Helps communicate cancellations, reschedule and confirm appointments. Attendance may increase if the customer reschedules or employees fill a released slot and the customer attends."),
  relationship(18, "inbound", "C", ["answers-questions", "routes-calls-to-staff"], "Answers supported questions during incoming calls and routes requests needing employees. If slow answers were preventing a purchase, a timely answer may help the sale proceed."),
  relationship(18, "support", "C", ["answers-questions", "handles-customer-requests"], "Answers supported questions and handles supported requests promptly. If the unanswered question was preventing a purchase, resolving it may help the sale proceed."),
  relationship(21, "support", "C", ["handles-customer-requests", "answers-questions"], "Handles supported buyer requests and answers questions. If an unhandled request would otherwise prevent a purchase, resolving it may allow the sale to proceed."),
  relationship(24, "reviews", "L", ["requests-customer-reviews"], "Asks buyers to leave reviews. If more buyers actually leave reviews and those reviews influence potential leads to enquire, fewer lead-generation opportunities may be lost."),
  ...[19].flatMap(n => stages.flatMap(stage => [
    staff(n, "support", stage, ["answers-questions", "handles-customer-requests"], "Handling routine customer questions"),
    staff(n, "inbound", stage, ["answers-incoming-calls", "answers-questions"], "Handling routine incoming questions"),
  ])),
  ...[28].flatMap(n => stages.flatMap(stage => {
    const entries: SalesStageImpactRelationship[] = [
      staff(n, "support", stage, ["answers-questions", "handles-customer-requests"], "Automating supported questions and requests"),
    ];
    const leadAgents: [string, string, string][] = [
      ["inbound", "answers-incoming-calls", "incoming calls"],
      ["speed", "calls-new-leads", "new lead calls"],
      ["revival", "calls-old-leads", "old lead follow-up"],
    ];
    for (const [agent, call, activity] of leadAgents) {
      if (stage === "L") entries.push(relationship(n, agent, stage, [call, agent === "inbound" ? "handles-calls-outside-working-hours" : "follows-up-with-leads"], "Handles " + activity + " that would otherwise be delayed or missed when employees are busy. Applies where those delays cause lost leads."));
      else if (stage === "Q") entries.push(relationship(n, agent, stage, [call, "qualifies-leads"], "Handles " + activity + " and qualifies leads. Where the current workload prevents timely qualification or follow-up, this can help retain qualified leads."));
      else if (stage === "B") entries.push(relationship(n, agent, stage, [call, "checks-appointment-availability", "books-appointments"], "Handles " + activity + ", checks availability and books appointments. This can reduce missed bookings when employees cannot handle those tasks in time."));
      else entries.push(staff(n, agent, stage, [call], "Automating " + activity));
    }
    if (stage === "A") entries.push(relationship(n, "guardian", stage, ["sends-appointment-reminders", "confirms-appointments", "reschedules-appointments"], "Automates supported appointment reminders, confirmations and rescheduling that employees have insufficient time to handle. Attendance may improve if those missed tasks are causing no-shows."));
    if (stage === "B") entries.push(relationship(n, "guardian", stage, ["communicates-appointment-cancellations", "reschedules-appointments"], "Handles appointment changes and cancellations. If employees use the earlier notice or rescheduling opportunities to avoid losing bookings, more appointments may be retained or booked."));
    return entries;
  })),
  ...[25, 27].flatMap(n => stages.map(stage => relationship(n, "dashboard", stage, dashboardWork[stage][0],
    (n === 25 ? "Displays available call records, conversations and outcomes." : "Makes relevant AI-agent activity and outcomes visible.") +
    " Employees can use this information to " + dashboardWork[stage][1] +
    ". This depends on employees acting on the information; the dashboard does not independently perform those sales tasks."))),
];
