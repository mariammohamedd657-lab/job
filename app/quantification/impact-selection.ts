import {displayFinancialImpacts,operatingCostImpactId} from "../discovery/cost-impacts";
import type {Problem} from "../discovery/data";

// Discovery categories map to existing Quantification outcomes, not to new cards.
// Several Discovery impacts can select one existing financial outcome.
export const discoveryFinancialOutcome:Readonly<Record<string,string>>={
 "negative-financial-lost-potential-revenue":"F7",
 "negative-financial-higher-operating-costs":"F3",
 "negative-financial-higher-delivery-costs-per-close":"F11",
 "negative-financial-wasted-marketing-spend":"F4",
 "negative-financial-wasted-staffing-costs":"F4",
 "negative-financial-higher-cost-per-customer":"F3",
 "negative-financial-higher-marketing-costs":"F3",
 "negative-financial-higher-staffing-costs":"F3",
 "negative-financial-higher-collection-costs":"F3",
 "negative-financial-delayed-cash-collection":"F5",
 "negative-financial-money-lost-from-unpaid-invoices":"F5"
};
export function selectedFinancialOutcomes(impactIds:readonly string[]):string[]{
 // The consolidated operating-cost checkbox also retains legacy IDs for
 // personalized solution relationships. Those IDs must not create extra cards.
 const consolidated=impactIds.includes(operatingCostImpactId);
 return [...new Set(impactIds.map(id=>discoveryFinancialOutcome[id]).filter(id=>Boolean(id)&&!(consolidated&&id==="F4")))];
}

// Only actual visible Discovery checkboxes control the financial panel list.
// The legacy IDs remain in Discovery state for solution personalization.
export function selectedFinancialOutcomesForProblem(problem:Problem,impactIds:readonly string[]):string[]{
 const checked=new Set(impactIds);
 return selectedFinancialOutcomes(displayFinancialImpacts(problem).filter(i=>checked.has(i.id)).map(i=>i.id));
}
