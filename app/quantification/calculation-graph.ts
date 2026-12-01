import type {Config} from "./config";
import {problems} from "../discovery/data";
import {operationalPanels,operationalEquations} from "./operational-data";
import {financialContent,routeFields} from "./step2-content";
import {financialEquations} from "./financial-equations";
import {logicalRestrictions} from "./logical-restrictions";
import {salesImpactConnections} from "./sales-impact-connections";

// Discovery controls visibility, not whether a selected financial calculation
// can use its existing operational prerequisites internally.
export function calculationGraph(config:Config,visibleOperational:readonly string[],selectedFinancial:readonly string[]){
 const problem=problems.find(p=>p.id===config.id)!;
 const required=new Set(financialContent(config)
  .filter(outcome=>selectedFinancial.includes(outcome.id))
  .flatMap(outcome=>[...outcome.fields,...routeFields(outcome.routes)].map(field=>field.key)));
 const panels=operationalPanels(config,problem.operationalImpacts.map(i=>i.id))
  .filter(panel=>visibleOperational.includes(panel.id)||required.has(panel.primaryKey));
 const base=operationalEquations(panels);
 const connections=salesImpactConnections(config.id,panels.filter(p=>visibleOperational.includes(p.id)));
 base.fields.push(...connections.map(c=>c.field));
 base.estimatedKeys=[...(base.estimatedKeys??[]),...connections.map(c=>c.field.key)];
 return logicalRestrictions(config,financialEquations(config,base),panels.map(panel=>panel.id));
}
