// Approved problem-specific outcome-to-function relationships (Section 7).
// Source headings are matched to existing stable IDs; no name matching is used at runtime.
// Pending relationships never imply additional outcomes or functions.
export type PersonalizedFunctionRelationship = {
  problemId: string;
  solutionId: string;
  outcomeId: string;
  functionIds: string[];
};

export const personalizedFunctionRelationships: PersonalizedFunctionRelationship[] = [
  {"problemId":"problem-1","solutionId":"inbound","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-answers-incoming-calls"]},
  {"problemId":"problem-1","solutionId":"inbound","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-answers-incoming-calls"]},
  {"problemId":"problem-1","solutionId":"inbound","outcomeId":"positive-financial-less-wasted-marketing-spend","functionIds":["function-answers-incoming-calls"]},
  {"problemId":"problem-1","solutionId":"inbound","outcomeId":"positive-financial-lower-cost-per-buyer","functionIds":["function-answers-incoming-calls"]},
  {"problemId":"problem-2","solutionId":"inbound","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-answers-incoming-calls","function-handles-calls-outside-working-hours"]},
  {"problemId":"problem-2","solutionId":"inbound","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-answers-incoming-calls","function-handles-calls-outside-working-hours"]},
  {"problemId":"problem-2","solutionId":"inbound","outcomeId":"positive-financial-less-wasted-marketing-spend","functionIds":["function-answers-incoming-calls","function-handles-calls-outside-working-hours"]},
  {"problemId":"problem-5","solutionId":"speed","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-calls-new-leads"]},
  {"problemId":"problem-5","solutionId":"speed","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-calls-new-leads"]},
  {"problemId":"problem-5","solutionId":"speed","outcomeId":"positive-financial-less-wasted-marketing-spend","functionIds":["function-calls-new-leads"]},
  {"problemId":"problem-5","solutionId":"speed","outcomeId":"positive-financial-lower-cost-per-buyer","functionIds":["function-calls-new-leads"]},
  {"problemId":"problem-6","solutionId":"speed","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-calls-new-leads"]},
  {"problemId":"problem-6","solutionId":"speed","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-calls-new-leads"]},
  {"problemId":"problem-6","solutionId":"speed","outcomeId":"positive-financial-less-wasted-marketing-spend","functionIds":["function-calls-new-leads"]},
  {"problemId":"problem-6","solutionId":"speed","outcomeId":"positive-financial-lower-cost-per-buyer","functionIds":["function-calls-new-leads"]},
  {"problemId":"problem-7","solutionId":"speed","outcomeId":"positive-operational-fewer-lost-qualified-leads","functionIds":["function-calls-new-leads","function-collects-lead-information","function-qualifies-leads"]},
  {"problemId":"problem-7","solutionId":"speed","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-calls-new-leads","function-collects-lead-information","function-qualifies-leads"]},
  {"problemId":"problem-7","solutionId":"speed","outcomeId":"positive-financial-lower-cost-per-buyer","functionIds":["function-calls-new-leads","function-collects-lead-information","function-qualifies-leads"]},
  {"problemId":"problem-7","solutionId":"inbound","outcomeId":"positive-operational-fewer-lost-qualified-leads","functionIds":["function-answers-incoming-calls","function-collects-lead-information","function-qualifies-leads"]},
  {"problemId":"problem-7","solutionId":"inbound","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-answers-incoming-calls","function-collects-lead-information","function-qualifies-leads"]},
  {"problemId":"problem-7","solutionId":"inbound","outcomeId":"positive-financial-lower-cost-per-buyer","functionIds":["function-answers-incoming-calls","function-collects-lead-information","function-qualifies-leads"]},
  {"problemId":"problem-8","solutionId":"speed","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-8","solutionId":"revival","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-8","solutionId":"speed","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-8","solutionId":"revival","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-8","solutionId":"speed","outcomeId":"positive-financial-less-wasted-marketing-spend","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-8","solutionId":"revival","outcomeId":"positive-financial-less-wasted-marketing-spend","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-9","solutionId":"revival","outcomeId":"positive-operational-more-old-leads-reactivated","functionIds":["function-calls-old-leads","function-identifies-buying-intentions"]},
  {"problemId":"problem-9","solutionId":"revival","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-calls-old-leads","function-identifies-buying-intentions"]},
  {"problemId":"problem-9","solutionId":"revival","outcomeId":"positive-financial-lower-marketing-costs","functionIds":["function-calls-old-leads","function-identifies-buying-intentions"]},
  {"problemId":"problem-11","solutionId":"revival","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-11","solutionId":"revival","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-11","solutionId":"revival","outcomeId":"positive-financial-lower-marketing-costs","functionIds":["function-follows-up-with-leads"]},
  {"problemId":"problem-3","solutionId":"inbound","outcomeId":"positive-operational-more-appointments-booked","functionIds":["function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-3","solutionId":"speed","outcomeId":"positive-operational-more-appointments-booked","functionIds":["function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-3","solutionId":"revival","outcomeId":"positive-operational-more-appointments-booked","functionIds":["function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-3","solutionId":"inbound","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-3","solutionId":"speed","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-3","solutionId":"revival","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-12","solutionId":"guardian","outcomeId":"positive-operational-more-appointments-attended","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-checks-appointment-availability","function-reschedules-appointments"]},
  {"problemId":"problem-12","solutionId":"guardian","outcomeId":"positive-operational-fewer-unused-appointment-slots","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-reschedules-appointments"]},
  {"problemId":"problem-12","solutionId":"guardian","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-checks-appointment-availability","function-reschedules-appointments"]},
  {"problemId":"problem-12","solutionId":"guardian","outcomeId":"positive-financial-less-wasted-employee-costs","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-reschedules-appointments"]},
  {"problemId":"problem-15","solutionId":"guardian","outcomeId":"positive-operational-more-appointments-attended","functionIds":["function-checks-appointment-availability","function-reschedules-appointments"]},
  {"problemId":"problem-15","solutionId":"guardian","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-checks-appointment-availability","function-reschedules-appointments"]},
  {"problemId":"problem-15","solutionId":"guardian","outcomeId":"positive-financial-lower-employee-costs","functionIds":["function-checks-appointment-availability","function-reschedules-appointments","function-sends-appointment-messages"]},
  {"problemId":"problem-4","solutionId":"inbound","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-routes-calls-to-staff","function-flags-requests-requiring-staff"]},
  {"problemId":"problem-18","solutionId":"support","outcomeId":"positive-operational-more-buyers-served","functionIds":["function-answers-questions","function-handles-account-enquiries"]},
  {"problemId":"problem-18","solutionId":"support","outcomeId":"positive-operational-fewer-lost-existing-buyers","functionIds":["function-answers-questions","function-handles-account-enquiries"]},
  {"problemId":"problem-18","solutionId":"support","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-answers-questions","function-handles-account-enquiries"]},
  {"problemId":"problem-18","solutionId":"inbound","outcomeId":"positive-operational-more-buyers-served","functionIds":["function-answers-incoming-calls","function-answers-questions"]},
  {"problemId":"problem-18","solutionId":"inbound","outcomeId":"positive-operational-fewer-lost-existing-buyers","functionIds":["function-answers-incoming-calls","function-answers-questions"]},
  {"problemId":"problem-18","solutionId":"inbound","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-answers-incoming-calls","function-answers-questions"]},
  {"problemId":"problem-21","solutionId":"support","outcomeId":"positive-operational-more-buyers-served","functionIds":["function-handles-customer-requests"]},
  {"problemId":"problem-21","solutionId":"support","outcomeId":"positive-operational-fewer-lost-existing-buyers","functionIds":["function-handles-customer-requests"]},
  {"problemId":"problem-21","solutionId":"support","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-handles-customer-requests"]},
  {"problemId":"problem-28","solutionId":"inbound","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-answers-incoming-calls","function-handles-calls-outside-working-hours"]},
  {"problemId":"problem-28","solutionId":"inbound","outcomeId":"positive-operational-more-buyers-served","functionIds":["function-answers-incoming-calls","function-answers-questions"]},
  {"problemId":"problem-28","solutionId":"inbound","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-answers-incoming-calls","function-answers-questions","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-28","solutionId":"inbound","outcomeId":"positive-financial-lower-employee-costs","functionIds":["function-answers-incoming-calls","function-handles-calls-outside-working-hours","function-answers-questions","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"speed","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-calls-new-leads","function-follows-up-with-leads"]},
  {"problemId":"problem-28","solutionId":"speed","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-calls-new-leads","function-follows-up-with-leads","function-identifies-buying-intentions","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-28","solutionId":"speed","outcomeId":"positive-financial-lower-employee-costs","functionIds":["function-calls-new-leads","function-identifies-buying-intentions","function-answers-questions","function-collects-lead-information","function-qualifies-leads","function-follows-up-with-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"revival","outcomeId":"positive-operational-fewer-lost-leads","functionIds":["function-calls-old-leads","function-follows-up-with-leads"]},
  {"problemId":"problem-28","solutionId":"revival","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-calls-old-leads","function-identifies-buying-intentions","function-follows-up-with-leads","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments"]},
  {"problemId":"problem-28","solutionId":"revival","outcomeId":"positive-financial-lower-employee-costs","functionIds":["function-calls-old-leads","function-identifies-buying-intentions","function-answers-questions","function-follows-up-with-leads","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"guardian","outcomeId":"positive-operational-more-buyers-served","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-checks-appointment-availability","function-reschedules-appointments"]},
  {"problemId":"problem-28","solutionId":"guardian","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-checks-appointment-availability","function-reschedules-appointments","function-communicates-appointment-updates","function-sends-appointment-messages"]},
  {"problemId":"problem-28","solutionId":"guardian","outcomeId":"positive-financial-lower-employee-costs","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-communicates-appointment-updates","function-checks-appointment-availability","function-reschedules-appointments","function-communicates-appointment-cancellations","function-sends-appointment-messages","function-answers-questions","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"support","outcomeId":"positive-operational-more-buyers-served","functionIds":["function-answers-questions","function-handles-account-enquiries","function-handles-customer-requests"]},
  {"problemId":"problem-28","solutionId":"support","outcomeId":"positive-operational-more-tasks-completed","functionIds":["function-answers-questions","function-handles-account-enquiries","function-handles-customer-requests","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"support","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-answers-questions","function-handles-account-enquiries","function-handles-customer-requests"]},
  {"problemId":"problem-28","solutionId":"support","outcomeId":"positive-financial-lower-employee-costs","functionIds":["function-answers-questions","function-handles-account-enquiries","function-handles-customer-requests","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"payments","outcomeId":"positive-operational-fewer-missed-payment-reminders","functionIds":["function-sends-payment-reminders"]},
  {"problemId":"problem-28","solutionId":"payments","outcomeId":"positive-operational-more-consistent-invoice-follow-ups","functionIds":["function-follows-up-on-unpaid-invoices"]},
  {"problemId":"problem-28","solutionId":"payments","outcomeId":"positive-financial-lower-collection-costs","functionIds":["function-follows-up-on-unpaid-invoices","function-supports-payment-plans"]},
  {"problemId":"problem-28","solutionId":"payments","outcomeId":"positive-operational-fewer-unpaid-invoices","functionIds":["function-sends-payment-reminders","function-follows-up-on-unpaid-invoices","function-supports-payment-plans"]},
  {"problemId":"problem-28","solutionId":"payments","outcomeId":"positive-financial-less-money-lost-from-unpaid-invoices","functionIds":["function-follows-up-on-unpaid-invoices","function-supports-payment-plans"]},
  {"problemId":"problem-28","solutionId":"payments","outcomeId":"positive-financial-faster-cash-collection","functionIds":["function-sends-payment-reminders","function-follows-up-on-unpaid-invoices"]},
  {"problemId":"problem-28","solutionId":"inbound","outcomeId":"positive-operational-more-employee-time-available-for-other-work","functionIds":["function-answers-incoming-calls","function-handles-calls-outside-working-hours","function-answers-questions","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"inbound","outcomeId":"positive-financial-less-wasted-employee-costs","functionIds":["function-answers-incoming-calls","function-handles-calls-outside-working-hours","function-answers-questions","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"speed","outcomeId":"positive-operational-more-employee-time-available-for-other-work","functionIds":["function-calls-new-leads","function-identifies-buying-intentions","function-answers-questions","function-collects-lead-information","function-qualifies-leads","function-follows-up-with-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"speed","outcomeId":"positive-financial-less-wasted-employee-costs","functionIds":["function-calls-new-leads","function-identifies-buying-intentions","function-answers-questions","function-collects-lead-information","function-qualifies-leads","function-follows-up-with-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"revival","outcomeId":"positive-operational-more-employee-time-available-for-other-work","functionIds":["function-calls-old-leads","function-identifies-buying-intentions","function-answers-questions","function-follows-up-with-leads","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"revival","outcomeId":"positive-financial-less-wasted-employee-costs","functionIds":["function-calls-old-leads","function-identifies-buying-intentions","function-answers-questions","function-follows-up-with-leads","function-collects-lead-information","function-qualifies-leads","function-checks-appointment-availability","function-books-appointments","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"guardian","outcomeId":"positive-operational-more-employee-time-available-for-other-work","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-communicates-appointment-updates","function-checks-appointment-availability","function-reschedules-appointments","function-communicates-appointment-cancellations","function-sends-appointment-messages","function-answers-questions","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"guardian","outcomeId":"positive-financial-less-wasted-employee-costs","functionIds":["function-sends-appointment-reminders","function-confirms-appointments","function-communicates-appointment-updates","function-checks-appointment-availability","function-reschedules-appointments","function-communicates-appointment-cancellations","function-sends-appointment-messages","function-answers-questions","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"support","outcomeId":"positive-operational-more-employee-time-available-for-other-work","functionIds":["function-answers-questions","function-handles-account-enquiries","function-handles-customer-requests","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"support","outcomeId":"positive-financial-less-wasted-employee-costs","functionIds":["function-answers-questions","function-handles-account-enquiries","function-handles-customer-requests","function-updates-the-crm"]},
  {"problemId":"problem-28","solutionId":"payments","outcomeId":"positive-operational-more-employee-time-available-for-other-work","functionIds":["function-sends-payment-reminders","function-follows-up-on-unpaid-invoices","function-supports-payment-plans","function-answers-questions","function-handles-account-enquiries","function-updates-the-crm"]},
  {"problemId":"problem-24","solutionId":"reviews","outcomeId":"positive-operational-more-buyer-reviews","functionIds":["function-requests-customer-reviews"]},
  {"problemId":"problem-24","solutionId":"reviews","outcomeId":"positive-financial-increased-revenue-potential","functionIds":["function-requests-customer-reviews"]},
  {"problemId":"problem-24","solutionId":"reviews","outcomeId":"positive-financial-lower-cost-per-buyer","functionIds":["function-requests-customer-reviews"]},
  {"problemId":"problem-25","solutionId":"dashboard","outcomeId":"positive-operational-more-complete-business-information","functionIds":["function-displays-call-records","function-provides-call-playback","function-displays-call-transcripts","function-displays-confirmed-bookings","function-displays-failed-requests"]},
  {"problemId":"problem-26","solutionId":"crm","outcomeId":"positive-operational-more-complete-business-information","functionIds":["function-connects-to-the-existing-crm","function-saves-lead-information","function-saves-call-outcomes","function-saves-conversation-summaries","function-saves-next-steps"]},
];

export const pendingPersonalizedRelationships = [
  {
    "problemId": "problem-28",
    "solutionId": "crm",
    "outcomeId": "positive-operational-more-employee-time-available-for-other-work",
    "topic": "More employee time available for other work",
    "reason": "Potential outcome is not assigned to this solution; do not add it."
  },
  {
    "problemId": "problem-28",
    "solutionId": "reviews",
    "outcomeId": "positive-operational-more-employee-time-available-for-other-work",
    "topic": "More employee time available for other work",
    "reason": "Potential outcome is not assigned to this solution; do not add it."
  },
  {
    "problemId": "problem-28",
    "solutionId": "reviews",
    "outcomeId": "positive-financial-increased-revenue-potential",
    "topic": "Increased revenue potential",
    "reason": "Approved outcome remains visible; contributing functions pending review."
  },
  {
    "problemId": "problem-28",
    "solutionId": "reviews",
    "outcomeId": "positive-operational-more-tasks-completed",
    "topic": "More tasks completed",
    "reason": "Potential outcome is not assigned to this solution; do not add it."
  },
  {
    "problemId": "problem-28",
    "solutionId": "payments",
    "outcomeId": "positive-operational-more-tasks-completed",
    "topic": "More tasks completed",
    "reason": "Potential outcome is not assigned to this solution; do not add it."
  },
  {
    "problemId": "problem-26",
    "solutionId": "crm",
    "outcomeId": "positive-operational-fewer-lost-leads",
    "topic": "Fewer lost leads",
    "reason": "Potential outcome is not assigned to this solution; do not add it."
  }
];

export const personalizedRelationshipNotes = [
  "These relationships are conditional on the business receiving earlier notice and employees using that information to fill available appointment slots.",
  "Do not assume that the agent independently fills canceled appointment slots.",
  "The proposed function Contacts waitlisted customers after cancellations must remain pending confirmation.",
  "Do not automatically activate or highlight that proposed function.",
  "Preserve the existing routing and employee-response conditions.",
  "The potential relationship between automated review requests, reduced manual work and increased revenue requires further review.",
  "Preserve all existing payment-related limitations.",
  "Do not imply that the agent independently processes payments, approves payment plans or changes payment deadlines.",
  "The agent does not guarantee that buyers leave reviews or that reviews are favorable."
];
