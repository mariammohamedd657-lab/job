import {chooseAllActivities} from "./activity-test-helper";
import {test,expect} from "@playwright/test";
import {configs,calculationConfigs} from "../app/quantification/config";
import {quantityDefinitions,numericalTypes,validNumericalValue,definition} from "../app/quantification/canonical-definitions";
import {fieldReference,canShare,instanceState} from "../app/quantification/quantity-identity";
import {registryFor,registeredPopulationRelationships} from "../app/quantification/quantity-registry";
import {problemPairRelationships,crossPanelIdentitySpecification,populationRelationshipSpecification} from "../app/quantification/canonical-relationships";
import {solve} from "../app/quantification/solver";
import {problems} from "../app/discovery/data";
import {displayFinancialImpacts,displayedFinancialSelectionIds} from "../app/discovery/cost-impacts";
import {financialContent} from "../app/quantification/step2-content";
import {financialEquations} from "../app/quantification/financial-equations";
import {selectedFinancialOutcomes} from "../app/quantification/impact-selection";
test("canonical registry resolves every visible and hidden field and every registered route across all 20 problems",()=>{
 let fields=0,instances=0,routes=0,conditional=0;
 expect(configs.length).toBe(20);
 for(const [id,d] of Object.entries(quantityDefinitions)){
  expect(d.id).toBe(id);expect(d.name.length).toBeGreaterThan(0);expect(d.definition.length).toBeGreaterThan(0);expect(d.unit.length).toBeGreaterThan(0);
  expect(d.types.every(t=>t in numericalTypes)).toBe(true);expect(d.scopeRequirements).toContain("populationId");expect(d.scopeRequirements).toContain("measurementPeriod");
 }
 const all=new Set<string>();
 for(const c of calculationConfigs){
  const registry=registryFor(c.id);
  for(const f of registry.fields){
   expect(definition(f.reference.canonicalId)).toBe(f.reference.definition);
   expect(f.reference.label).not.toBe("");expect(f.reference.unit).not.toBe("");
   expect(registry.instances[f.reference.legacyKey].instanceId).toBe(f.reference.instanceId);
   expect(registry.instances[f.reference.legacyKey].canonicalId).toBe(f.reference.canonicalId);
   expect(f.reference.scope.status).toBe("local-reference");
  }
  for(const f of Object.values(registry.instances)){expect(all.has(f.instanceId)).toBe(false);all.add(f.instanceId);}
  const ids=new Set(Object.values(registry.instances).map(f=>f.instanceId));
  for(const route of registry.routes){
   expect(route.reference).not.toBe("");expect(route.condition).not.toBe("");
   for(const id of [...route.fieldInstanceIds,...(route.resultInstanceId?[route.resultInstanceId]:[])])expect(ids.has(id),route.id+" "+id).toBe(true);
   if(route.panel==="financial")expect(route.active).toBe(false);
  }
  for(const rel of registry.conditionalIdentities){expect(ids.has(rel.left)&&ids.has(rel.right)).toBe(true);expect(rel.active).toBe(false);}
  fields+=registry.fields.length;instances+=ids.size;routes+=registry.routes.length;conditional+=registry.conditionalIdentities.length;
 }
 expect(problemPairRelationships.length).toBe(15);expect(crossPanelIdentitySpecification.length).toBe(27);expect(populationRelationshipSpecification.length).toBe(66);
 const population=registeredPopulationRelationships();expect(population.length).toBe(66);for(const relation of population){expect(definition(relation.reference.canonicalId)).toBeDefined();expect(definition(relation.related.canonicalId)).toBeDefined();expect(relation.active).toBe(false);expect(relation.kinds.length).toBeGreaterThan(0);}
 console.log("STEP3_REGISTRY_AUDIT "+JSON.stringify({definitions:Object.keys(quantityDefinitions).length,problems:20,measurementScopes:calculationConfigs.length,fields,instances,routes,conditional,pairs:15}));
});
test("type restrictions distinguish actual counts, estimates, signed values, rates and ratios",()=>{
 for(const [type,value,valid] of [["COUNT",12.5,false],["EST_COUNT",15.544,true],["PCT",123,false],["TARGET_PCT",123,true],["SIGNED_MONEY",-4500,true],["MINUTES",2.75,true],["DIFF",-30,true],["COUNT",1.5,false],["FTE",1.5,true],["INTEREST",125,true],["RATIO",2,true],["MARGIN",-20,true],["MONEY",-1,false]] as const)expect(validNumericalValue(type,value),type+" "+value).toBe(valid);
 expect(validNumericalValue("MARGIN",101,{positiveRevenueAndNonnegativeCosts:true})).toBe(false);
 expect(validNumericalValue("DAYS",0,{denominator:true})).toBe(false);
});
test("identical explicit keys share an instance; similar or conditional measurements remain distinct",()=>{
 const r1=registryFor("problem-1"),r2=registryFor("problem-2"),r28=registryFor("problem-28");
 expect(r1.instances.affected.canonicalId).toBe("incoming_calls.affected");
 expect(r1.instances["op:lost-leads:unique-leads"].canonicalId).toBe("unique_affected_leads");
 expect(canShare(r1.instances.affected,r1.instances["op:lost-leads:unique-leads"])).toBe(false);
 expect(canShare(r1.instances["op:lost-leads:result"],r2.instances["op:lost-leads:result"])).toBe(false);
 expect(r28.instances.total.canonicalId).toBe("tasks.total");
 expect(r28.instances.hours.canonicalId).toBe("required_staff_hours");
 expect(r28.instances.target.canonicalId).toBe("available_staff_hours");
 expect(r28.fields.filter(f=>f.reference.legacyKey==="hours").every(f=>f.reference.instanceId===r28.instances.hours.instanceId)).toBe(true);
 expect(r1.instances["fin:purchase-total-revenue"].canonicalId).toBe(r1.instances["fin:buyer-scope-revenue"].canonicalId);
 expect(canShare(r1.instances["fin:purchase-total-revenue"],r1.instances["fin:buyer-scope-revenue"])).toBe(false);
 expect(canShare(r1.instances["fin:confirmed-margin"],r1.instances["fin:potential-margin"])).toBe(false);
 const c=configs.find(c=>c.id==="problem-1")!,raw={total:"100",affected:"25"},result=solve(c,raw);
 const state=instanceState(r1.instances.unaffected,raw,result);
 expect(state.calculatedValue).toBe(75);expect(state.source).toBe("calculated");
 expect(instanceState(r1.instances.affected,raw,result).manualValue).toBe("25");
});
test("browser uses canonical field identities in all 28 problem selectors and financial routes",async({page})=>{
 test.setTimeout(180000);
 await page.goto("/");
 for(const problem of problems){
  const card=page.locator('[data-problem="'+problem.id+'"]');
  await chooseAllActivities(card);
  await card.getByRole("button",{name:/^Expand/}).click();
  for(const impact of displayFinancialImpacts(problem))await card.getByRole("checkbox",{name:impact.label,exact:true}).check();
  await card.getByRole("button",{name:/^Collapse/}).click();
 }
 await page.getByRole("link",{name:"Quantification"}).click();
 await page.getByRole("button",{name:"Negative financial impacts",exact:true}).click();
 for(const c of configs){
  await page.locator("#q-problem").click();await page.locator('#q-problem-options [data-value="'+c.id+'"]').click();
  const registry=registryFor(c.id),problem=problems.find(p=>p.id===c.id)!;
  const selected=selectedFinancialOutcomes(displayedFinancialSelectionIds(problem));
  const visible=financialContent(c).filter(outcome=>selected.includes(outcome.id));
  const base=page.locator('.q-calculator input[data-quantity="affected"]').first();
  await expect(base).toHaveAttribute("data-canonical-quantity",registry.instances.affected.canonicalId);
  await expect(base).toHaveAttribute("data-quantity-instance",registry.instances.affected.instanceId);
  await expect(page.locator(".fin-card")).toHaveCount(visible.length);
  for(const outcome of visible){
   const card=page.locator('[data-financial-impact="'+outcome.id+'"]');
   await expect(card).toBeVisible();
   for(const field of await card.locator("input[data-quantity]").all()){
    const key=await field.getAttribute("data-quantity");await expect(field).toHaveAttribute("data-quantity-instance",registry.instances[key!].instanceId);
    await expect(field).toBeEditable();
   }
  }
 }
});

test("confirmed financial routes preserve count restrictions, shared instances and signed profit in the engine",()=>{
 const c=configs.find(c=>c.id==="problem-1")!,e=financialEquations(c,{fields:[],relations:[]}),registry=registryFor(c.id);
 const bad=solve(c,{"fin:confirmed-purchases":"12.5"},e);
 expect(bad.blocked.has("fin:confirmed-purchases")).toBe(true);
 const raw={"fin:confirmed-purchases":"12","fin:confirmed-revenue":"1200","fin:confirmed-profit":"-4500"};
 const r=solve(c,raw,e,{includeBounds:true});
 expect(r.errors).toEqual([]);expect(r.values["fin:confirmed-profit"]).toBe(-4500);
 expect(r.values["fin:avoided-variable"]).toBe(5700);
 const refs=financialContent(c).filter(o=>["F1","F2"].includes(o.id)).flatMap(o=>o.fields.filter(f=>f.key==="fin:confirmed-revenue").map(f=>fieldReference(c.id,f)));
 expect(refs.length).toBe(2);expect(refs[0].instanceId).toBe(refs[1].instanceId);
 for(const ref of refs)expect(instanceState(ref,raw,r).manualValue).toBe("1200");
 expect(registry.instances["fin:confirmed-purchases"].type).toBe("COUNT");
});
test("canonical browser references preserve visible estimated counts and actual historical count domains",async({page})=>{
 await page.goto("/");
 const problem=page.locator('[data-problem="problem-1"]');
 await problem.getByRole("button",{name:/^Expand/}).click();
 await problem.getByRole("checkbox",{name:"Lost revenue",exact:true}).check();
 await page.getByRole("link",{name:"Quantification"}).click();
 await page.getByRole("button",{name:"Negative financial impacts",exact:true}).click();
 const card=page.locator('[data-financial-impact="F7"]'),buyers=card.locator('input[data-quantity="fin:potential-buyers"]');
 await buyers.fill("15.544");await expect(buyers).not.toHaveClass(/q-invalid/);
 await expect(buyers).toHaveAttribute("data-numerical-type","EST_COUNT");
 await card.getByRole("button",{name:"Average revenue per buyer",exact:true}).click();
 const count=card.locator('input[data-quantity="fin:total-buyers"]');
 await expect(count).toHaveAttribute("data-numerical-type","COUNT");
 await count.fill("12.5");await expect(count).toHaveClass(/q-invalid/);
 await count.fill("12");await expect(count).not.toHaveClass(/q-invalid/);
 await card.locator('input[data-quantity="fin:average-revenue-buyer"]').fill("500");
 await expect(page.locator('.inv-numbers [data-investment-quantity="averageRevenue"]')).toHaveValue("500");
});

test("unknown scopes across all active problem pairs never activate sharing merely from a matching type",()=>{
 let pairs=0,compared=0;
 for(let i=0;i<configs.length;i++)for(let j=i+1;j<configs.length;j++){
  pairs++;const left=Object.values(registryFor(configs[i].id).instances),right=Object.values(registryFor(configs[j].id).instances);
  const rightByType=new Map<string,typeof right>();for(const ref of right){const same=rightByType.get(ref.canonicalId)??[];same.push(ref);rightByType.set(ref.canonicalId,same);}
  for(const a of left)for(const b of rightByType.get(a.canonicalId)??[]){expect(canShare(a,b)).toBe(false);compared++;}
 }
 expect(pairs).toBe(configs.length*(configs.length-1)/2);console.log("STEP3_SCOPE_ISOLATION "+JSON.stringify({pairs,matchingTypeComparisons:compared}));
});
