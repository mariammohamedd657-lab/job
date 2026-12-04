import {test,expect} from "@playwright/test";
import {compare,rate,historicalComparisons,projectionComparisons} from "../app/presentation/outcome-data";
import type {OutcomeSnapshot} from "../app/presentation/outcome-snapshot";

const fixture:OutcomeSnapshot={scope:"problem-5",currency:"AED",fx:1,active:"Buyers",now:{attendanceClose:25},targets:[{name:"Buyers",period:"Monthly",values:{current:30,target:50,change:20},requirements:{leads:400,bookings:120,attendance:80,closes:20}}],investmentTargets:{},scenarios:{"problem-5":{solutionAttendance:100,solutionCloses:25}}};

test("Outcome compares compatible historical rates and scoped projections independently",()=>{
 const history=historicalComparisons(fixture,{},{"problem-5":["speed"]});
 expect(history.find(h=>h.record.id==="solar-book")?.required).toBe(30);
 expect(history.some(h=>h.record.id==="roof-closes")).toBe(false);
 const projections=projectionComparisons(fixture,{"problem-5":["speed"]});
 expect(projections.find(p=>p.key==="solutionCloses")).toMatchObject({required:20,actual:25});
 expect(compare(25,20)).toEqual({status:"above",difference:5});
 expect(compare(20,20)).toEqual({status:"meets",difference:0});
 expect(compare(15,20)).toEqual({status:"below",difference:5});
 expect(compare(30,60,true)).toEqual({status:"above",difference:30});
 expect(rate(0,20)).toBe(0);
 expect(rate(0,0)).toBeUndefined();
 expect(historicalComparisons(fixture,{},{"problem-12":["guardian"]})).toEqual([]);
 expect(projectionComparisons(fixture,{"problem-12":["guardian"]})).toEqual([]);
 expect(projectionComparisons({...fixture,scenarios:{}},{"problem-5":["speed"]})).toEqual([]);
 expect(projectionComparisons({...fixture,scenarios:{"problem-5":{solutionCloses:0}}},{"problem-5":["speed"]})[0].actual).toBe(0);
});

test("Outcome is a third Presentation tab, with no duplicate inputs or missing-data selector",async({page})=>{
 await page.goto("/presentation");
 await page.getByRole("button",{name:"Outcome",exact:true}).click();
 const outcome=page.locator(".pr-outcome");
 await expect(outcome).toBeVisible();
 await expect(outcome.getByRole("heading",{name:"D. Determine whether your product can provide what they need"})).toHaveClass(/pr-missing-strike/);
 await expect(outcome.locator("input:not([type=checkbox]), select")).toHaveCount(0);
 await expect(outcome.getByRole("button",{name:"Historical",exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"Method — Underlying thesis",exact:true}).click();
 await expect(page.locator(".pr-method")).toBeVisible();
 await page.getByRole("button",{name:"Product — Technical vehicle",exact:true}).click();
 await expect(page.locator(".pr-product")).toBeVisible();
});

test("Outcome receives target, baseline and solution values without duplicating inputs",async({page})=>{
 test.setTimeout(120000);
 await page.goto("/");
 const discovery=page.locator(".discovery-page:not(.pitch-page)");
 await discovery.locator('[data-problem="problem-5"] .problem-confirm input').check();
 await page.getByRole("link",{name:"Quantification",exact:true}).click();
 const target=page.locator(".inv-target");
 await target.getByRole("checkbox",{name:"Closes",exact:true}).check();
 await target.getByRole("spinbutton",{name:"Target closes",exact:true}).fill("50");
 const numbers=page.locator(".inv-numbers");
 await numbers.getByRole("button",{name:"Current sales process",exact:true}).click();
 await numbers.locator('input[data-investment-quantity="target:Buyers:current"]').fill("30");
 const inv=page.locator(".inv-investment");
 const extra=inv.locator('input[data-investment-quantity="solutionCloses"]');
 await extra.fill("25");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await page.getByRole("button",{name:"Outcome",exact:true}).click();
 const outcome=page.locator(".pr-outcome");
 await expect(outcome.getByText("50 closes a month",{exact:true})).toBeVisible();
 await expect(outcome.getByText("5 closes better than the requirement",{exact:true})).toBeVisible();
 await page.getByRole("link",{name:"Quantification",exact:true}).click();
 await extra.fill("15");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await expect(outcome.getByText("5 closes short of the requirement",{exact:true})).toBeVisible();
 await page.getByRole("link",{name:"Quantification",exact:true}).click();
 await extra.fill("");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await expect(outcome.getByRole("heading",{name:"D. Determine whether your product can provide what they need"})).toHaveClass(/pr-missing-strike/);
});


test("Outcome retains separate problem scenarios and compares gross requirements without type ambiguity",()=>{
 const snapshot:OutcomeSnapshot={...fixture,investmentRequirements:{payback:{gross:5000}},scenarios:{"problem-5":{solutionCloses:12,gross:6000},"problem-6":{solutionCloses:13,gross:4000},"problem-9":{solutionCloses:40}}};
 const comparisons=projectionComparisons(snapshot,{"problem-5":["speed"],"problem-6":["speed"]});
 expect(comparisons.filter(c=>c.key==="solutionCloses").map(c=>c.actual)).toEqual([12,13]);
 expect(comparisons.filter(c=>c.key==="gross").map(c=>({required:c.required,actual:c.actual,scope:c.scope}))).toEqual([{required:5000,actual:6000,scope:"problem-5"},{required:5000,actual:4000,scope:"problem-6"}]);
 expect(comparisons.some(c=>c.scope==="problem-9")).toBe(false);
});
test("historical matching never treats transfer share as success rate or all-hours pickup as a separately measured out-of-hours rate",()=>{
 const bank={"problem-4":{name:"Failed call transfers",values:{total:100,target:5},fields:[]},"problem-2":{name:"Calls outside working hours",values:{total:100,target:5},fields:[]}};
 const history=historicalComparisons(undefined,bank,{"problem-4":["inbound"],"problem-2":["inbound"]});
 expect(history).toEqual([]);
});
