import type {Config} from "./config";
import {problems} from "../discovery/data";
import {allOperationalImpactIds} from "../discovery/sales-stage-links";
import {operationalPanels,operationalEquations} from "./operational-data";
import {financialContent,routeFields} from "./step2-content";
import {financialEquations} from "./financial-equations";
import {logicalRestrictions} from "./logical-restrictions";

// Discovery controls visibility, not whether a selected financial calculation
// can use its existing operational prerequisites internally.
export function calculationGraph(config:Config,visibleOperational:readonly string[],selectedFinancial:readonly string[]){
 const problem=problems.find(p=>p.id===config.id)!;
 const required=new Set(financialContent(config)
  .filter(outcome=>selectedFinancial.includes(outcome.id))
  .flatMap(outcome=>[...outcome.fields,...routeFields(outcome.routes)].map(field=>field.key)));
 const panels=operationalPanels(config,allOperationalImpactIds(problem))
  .filter(panel=>visibleOperational.includes(panel.id)||required.has(panel.primaryKey));
 return logicalRestrictions(config,financialEquations(config,operationalEquations(panels)),panels.map(panel=>panel.id));
}
