import {test,expect,type Page} from "@playwright/test";
import {problems} from "../app/discovery/data";
import {displayFinancialImpacts,displayedFinancialSelectionIds,financialImpactSelectionIds} from "../app/discovery/cost-impacts";
import {configs} from "../app/quantification/config";
import {financialContent} from "../app/quantification/step2-content";
import {discoveryFinancialOutcome,selectedFinancialOutcomes,selectedFinancialOutcomesForProblem} from "../app/quantification/impact-selection";
const choose=async(page:Page,id:string)=>{await page.locator("#q-problem").click();await page.locator('#q-problem-options [data-value="'+id+'"]').click();};
test("every Discovery financial impact maps to an applicable existing card",()=>{
 for(const p of problems){
  const outcomes=financialContent(configs.find(c=>c.id===p.id)!);
  for(const impact of displayFinancialImpacts(p)){const id=discoveryFinancialOutcome[impact.id];expect(id,p.id+" "+impact.id).toBeTruthy();expect(outcomes.some(o=>o.id===id),p.id+" "+id).toBeTruthy();}
 }
});
for(const p of problems)test(p.id+" Discovery selects and deselects both impact types",async({page})=>{
 await page.goto("/");
 const problem=page.locator('[data-problem="'+p.id+'"]');
 await problem.locator(".problem-toggle").click();
 const op=problem.locator(".impact-columns > div").nth(0),fin=problem.locator(".impact-columns > div").nth(1);
 for(const impact of p.operationalImpacts)await op.getByRole("checkbox",{name:impact.label,exact:true}).check();
 for(const impact of displayFinancialImpacts(p))await fin.getByRole("checkbox",{name:impact.label,exact:true}).check();
 await page.getByRole("link",{name:"Quantification"}).click();
 await choose(page,p.id);
 await page.getByRole("button",{name:/^Negative operational impacts/}).click();
 await page.getByRole("button",{name:"Negative financial impacts",exact:true}).click();
 await expect(page.locator(".op-impact-card[data-impact]")).toHaveCount(p.operationalImpacts.length);
 for(const impact of p.operationalImpacts)await expect(page.locator('[data-impact="'+impact.id+'"]')).toBeVisible();
 const expected=selectedFinancialOutcomesForProblem(p,displayedFinancialSelectionIds(p));
 for(const id of expected)await expect(page.locator('[data-financial-impact="'+id+'"] .op-result-tick')).toBeVisible();
 await expect(page.locator(".fin-card")).toHaveCount(expected.length);
 expect(await page.locator(".fin-card").evaluateAll(cards=>cards.map(card=>card.getAttribute("data-financial-impact")))).toEqual(expected);
 await expect(page.locator(".fin-impact-content input[type=checkbox]")).toHaveCount(0);
 await page.getByRole("link",{name:"Discovery"}).click();
 for(const impact of p.operationalImpacts)await op.getByRole("checkbox",{name:impact.label,exact:true}).uncheck();
 for(const impact of displayFinancialImpacts(p))await fin.getByRole("checkbox",{name:impact.label,exact:true}).uncheck();
 await page.getByRole("link",{name:"Quantification"}).click();
 await expect(page.locator(".op-impact-card[data-impact]")).toHaveCount(0);
 await expect(page.locator(".fin-card")).toHaveCount(0);
});
test("multiple Discovery financial impacts sharing one card do not prematurely deselect it",()=>{
 expect(selectedFinancialOutcomes(["negative-financial-higher-cost-per-customer","negative-financial-higher-marketing-costs"])).toEqual(["F3"]);
 expect(selectedFinancialOutcomes(["negative-financial-higher-cost-per-customer"])).toEqual(["F3"]);
 expect(selectedFinancialOutcomes([])).toEqual([]);
});

test("every combination of visible financial selections maps exactly to the corresponding cards",()=>{
 const expected:Record<string,string>={"Lost revenue":"F7","Higher operating costs":"F3","Higher delivery costs per close":"F11","Cash collected late":"F5","Cash lost":"F5"};
 for(const problem of problems){
  const impacts=displayFinancialImpacts(problem),outcomes=financialContent(configs.find(c=>c.id===problem.id)!);
  for(let mask=0;mask<(1<<impacts.length);mask++){
   const checked=impacts.filter((_,i)=>Boolean(mask&(1<<i)));
   const ids=checked.flatMap(i=>financialImpactSelectionIds(problem,i.id));
   const cards=[...new Set(checked.map(i=>expected[i.label]))];
   expect(cards.every(Boolean),problem.id).toBe(true);
   expect(selectedFinancialOutcomesForProblem(problem,ids),problem.id).toEqual(cards);
   expect(cards.every(id=>outcomes.some(o=>o.id===id)),problem.id).toBe(true);
   expect(new Set(selectedFinancialOutcomes(ids)),problem.id).toEqual(new Set(cards));
  }
 }
});
test("consolidated operating costs show one card and retain optional wasted-cost calculations",async({page})=>{
 await page.goto("/");
 const p=page.locator('[data-problem="problem-1"]');await p.locator(".problem-toggle").click();
 const check=p.getByRole("checkbox",{name:"Higher operating costs",exact:true});
 await check.check();await page.getByRole("link",{name:"Quantification"}).click();await choose(page,"problem-1");
 await page.getByRole("button",{name:"Negative financial impacts",exact:true}).click();
 const card=page.locator('[data-financial-impact="F3"]');
 await expect(page.locator(".fin-card")).toHaveCount(1);
 await expect(card.locator(".fin-card-toggle")).toHaveText("Higher operating costs");
 await expect(page.locator('[data-financial-impact="F4"]')).toHaveCount(0);
 await card.getByRole("button",{name:"Wasted costs (optional)",exact:true}).click();
 await expect(card.getByLabel("Wasted costs",{exact:true})).toBeEditable();
 await page.getByRole("link",{name:"Discovery"}).click();await check.uncheck();
 await page.getByRole("link",{name:"Quantification"}).click();await expect(page.locator(".fin-card")).toHaveCount(0);
});

test("checking either impact type confirms its parent and opens the topmost confirmed problem",async({page})=>{
 await page.goto("/");
 const later=page.locator('[data-problem="problem-28"]'),earlier=page.locator('[data-problem="problem-9"]');
 const missed=page.locator('[data-problem="problem-1"]');
 await later.locator(".problem-toggle").click();
 const lateParent=later.locator(".problem-confirm input");
 await expect(lateParent).not.toBeChecked();
 await later.getByRole("checkbox",{name:"Cash lost",exact:true}).check();
 await expect(lateParent).toBeChecked();
 await page.getByRole("link",{name:"Quantification"}).click();
 await expect(page.locator("#q-problem")).toHaveAttribute("data-value","problem-28");
 await expect(page.locator("#q-problem")).toHaveAttribute("data-status","incomplete");
 await page.getByRole("button",{name:"Negative financial impacts",exact:true}).click();
 await expect(page.locator('[data-financial-impact="F5"]')).toBeVisible();
 await page.getByRole("link",{name:"Discovery",exact:true}).click();
 await earlier.locator(".problem-toggle").click();
 await earlier.getByRole("checkbox",{name:"Less reactivated leads",exact:true}).check();
 await expect(earlier.locator(".problem-confirm input")).toBeChecked();
 await expect(missed.locator(".problem-confirm input")).not.toBeChecked();
 await page.getByRole("link",{name:"Quantification"}).click();
 await expect(page.locator("#q-problem")).toHaveAttribute("data-value","problem-9");
 await choose(page,"problem-28");
 await expect(page.locator("#q-problem")).toHaveAttribute("data-value","problem-28");
 await page.getByRole("link",{name:"Discovery",exact:true}).click();
 await earlier.getByRole("checkbox",{name:"Less reactivated leads",exact:true}).uncheck();
 await expect(earlier.locator(".problem-confirm input")).toBeChecked();
 await earlier.locator(".problem-confirm input").uncheck();
 await page.getByRole("link",{name:"Quantification"}).click();
 await expect(page.locator("#q-problem")).toHaveAttribute("data-value","problem-28");
});

test("merged employee problem is present once and transfers all 11 operational and five financial impacts",async({page})=>{
 await page.goto("/");
 await expect(page.locator(".problem-card")).toHaveCount(18);
 await expect(page.locator('[data-problem="problem-20"],[data-problem="problem-17"],[data-problem="problem-10"],[data-problem="problem-27"]')).toHaveCount(0);
 const merged=page.locator('[data-problem="problem-28"]');
 await merged.locator(".problem-toggle").click();
 const op=merged.locator(".impact-columns > div").nth(0),fin=merged.locator(".impact-columns > div").nth(1);
 await expect(op.getByRole("checkbox")).toHaveCount(11);
 await expect(fin.getByRole("checkbox")).toHaveCount(5);
 await op.getByRole("checkbox",{name:"Less employee time available for other work",exact:true}).check();
 await fin.getByRole("checkbox",{name:"Higher operating costs",exact:true}).check();
 await fin.getByRole("checkbox",{name:"Higher delivery costs per close",exact:true}).check();
 await fin.getByRole("checkbox",{name:"Lost revenue",exact:true}).check();
 await fin.getByRole("checkbox",{name:"Cash collected late",exact:true}).check();
 await fin.getByRole("checkbox",{name:"Cash lost",exact:true}).check();
 await expect(merged.locator(".problem-confirm input")).toBeChecked();
 await page.getByRole("link",{name:"Quantification"}).click();
 await expect(page.locator("#q-problem")).toHaveAttribute("data-value","problem-28");
 await page.getByRole("button",{name:/^Negative operational impacts/}).click();
 const time=page.locator('[data-impact="negative-operational-less-staff-time-available-for-other-work"]');
 await time.locator('input[data-quantity="hours"]').fill("120");
 await time.locator('input[data-quantity="op:less-staff-time-available-for-other-work:avoidable-percentage"]').fill("25");
 await expect(time.locator('input[data-quantity="op:less-staff-time-available-for-other-work:result"]')).toHaveValue("30");
 await page.getByRole("button",{name:"Negative financial impacts",exact:true}).click();
 await expect(page.locator(".fin-card")).toHaveCount(4);
 for(const id of ["F3","F11","F7","F5"])await expect(page.locator('[data-financial-impact="'+id+'"]')).toBeVisible();
 await page.locator("#q-problem").click();
 await expect(page.locator('#q-problem-options [role="option"]')).toHaveCount(18);
 await expect(page.locator('#q-problem-options [data-value="problem-20"],#q-problem-options [data-value="problem-17"],#q-problem-options [data-value="problem-10"],#q-problem-options [data-value="problem-27"]')).toHaveCount(0);
});

test("merged appointment problem keeps both complete, independently editable measurement panels",async({page})=>{
 await page.goto("/");
 const card=page.locator('[data-problem="problem-12"]');
 await expect(page.locator('[data-problem="problem-13"]')).toHaveCount(0);
 await card.getByRole("button",{name:/^Expand/}).click();
 const op=card.locator(".impact-columns > div").nth(0),fin=card.locator(".impact-columns > div").nth(1);
 await expect(op.getByRole("checkbox")).toHaveCount(2);await expect(fin.getByRole("checkbox")).toHaveCount(2);
 await op.getByRole("checkbox",{name:"Lost attendance",exact:true}).check();
 await op.getByRole("checkbox",{name:"Unused appointment slots",exact:true}).check();
 await fin.getByRole("checkbox",{name:"Lost revenue",exact:true}).check();
 await fin.getByRole("checkbox",{name:"Higher operating costs",exact:true}).check();
 await page.getByRole("link",{name:"Quantification"}).click();
 await expect(page.locator("#q-problem")).toHaveAttribute("data-value","problem-12");
 await page.locator("#q-problem").click();
 await expect(page.locator('#q-problem-options [data-value="problem-13"]')).toHaveCount(0);
 await page.locator('#q-problem-options [data-value="problem-12"]').click();
 const base=page.locator(".q-panel").nth(0),reminders=base.locator(".q-calculator").first();
 await reminders.locator('[data-section="Quantity"] input[data-quantity="total"]').fill("100");
 await reminders.locator('[data-section="Quantity"] input[data-quantity="affected"]').fill("30");
 await base.getByRole("button",{name:"Unconfirmed appointments",exact:true}).click();
 const confirmations=base.locator(".q-merged-subpanel .q-calculator");
 await confirmations.locator('[data-section="Quantity"] input[data-quantity="total"]').fill("80");
 await confirmations.locator('[data-section="Quantity"] input[data-quantity="affected"]').fill("20");
 await expect(confirmations.locator('[data-section="Quantity"] input[data-quantity="unaffected"]')).toHaveValue("60");
 await expect(reminders.locator('[data-section="Quantity"] input[data-quantity="unaffected"]')).toHaveValue("70");
 await page.getByRole("button",{name:/^Negative operational impacts/}).click();
 const operational=page.locator(".q-panel").nth(1);
 const reminderAttendance=operational.locator('[data-impact="negative-operational-fewer-appointments-attended"]').first();
 await reminderAttendance.getByRole("button",{name:"Alternative calculation methods",exact:true}).click();
 await reminderAttendance.locator('input[data-quantity="step2:negative-operational-fewer-appointments-attended:unique-appointments"]').fill("10");
 await reminderAttendance.locator('input[data-quantity="op:fewer-appointments-attended:attendance-loss-rate"]').fill("20");
 await expect(reminderAttendance.locator('input[data-quantity="op:fewer-appointments-attended:result"]')).toHaveValue("2");
 await operational.getByRole("button",{name:"Unconfirmed appointments",exact:true}).click();
 const confirmationAttendance=operational.locator('.q-merged-subpanel [data-impact="negative-operational-fewer-appointments-attended"]');
 await confirmationAttendance.locator('input[data-quantity="op:fewer-appointments-attended:attendance-loss-rate"]').fill("25");
 await expect(confirmationAttendance.locator('input[data-quantity="op:fewer-appointments-attended:result"]')).toHaveValue("5");
 await expect(reminderAttendance.locator('input[data-quantity="op:fewer-appointments-attended:result"]')).toHaveValue("2");
 await page.getByRole("button",{name:"Negative financial impacts",exact:true}).click();
 const financial=page.locator(".q-panel").nth(2);
 await financial.getByRole("button",{name:"Unconfirmed appointments",exact:true}).click();
 await expect(financial.locator('.q-merged-subpanel [data-financial-impact="F7"]')).toBeVisible();
 await expect(financial.locator('.q-merged-subpanel [data-financial-impact="F3"]')).toBeVisible();
 await page.locator("#appointment-history-scope").selectOption("problem-13");
 await base.getByRole("button",{name:"Unconfirmed appointments",exact:true}).click();
 await base.getByRole("button",{name:"Unconfirmed appointments",exact:true}).click();
 await expect(confirmations.locator('[data-section="Quantity"] input[data-quantity="affected"]')).toHaveValue("20");
});
