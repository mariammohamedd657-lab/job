import {test,expect} from "@playwright/test";
import {configs} from "../app/quantification/config";
import {problems} from "../app/discovery/data";
import {operationalPanels,operationalEquations} from "../app/quantification/operational-data";
import {operationalAlternatives} from "../app/quantification/step2-content";
import {logicalRestrictions} from "../app/quantification/logical-restrictions";
import {solve,type Figures} from "../app/quantification/solver";
import {solveDealProfit,solveCurrentSales,resolved} from "../app/quantification/investment-equations";

test("existing operational alternative fields are executable in the live solver",()=>{
 let exercised=0;
 for(const c of configs){
  const problem=problems.find(p=>p.id===c.id)!;
  for(const panel of operationalPanels(c,problem.operationalImpacts.map(p=>p.id))){
   const graph=logicalRestrictions(c,operationalEquations([panel]),[panel.id]);
   for(const route of operationalAlternatives(c,panel.id)){
    const [a,b]=route.fields.map(f=>f.key);
    if(!a||!b)continue;
    const run=(raw:Figures)=>solve(c,raw,graph);
    if(["slots","buyers","tasks","rate","reviews"].includes(route.id)){
     const product=route.id==="rate"||route.id==="reviews";
     const target=product?10:30;
     const forward=run({[a]:"40",[b]:product?"25":"10"});
     expect(forward.errors,c.id+" "+route.id).toEqual([]);
     expect(forward.values[panel.primaryKey],c.id+" "+route.id).toBeCloseTo(target);
     const reverse=run({[a]:"40",[panel.primaryKey]:String(target)});
     expect(reverse.errors,c.id+" reverse "+route.id).toEqual([]);
     expect(reverse.values[b]).toBeCloseTo(product?25:10);
     exercised++;
    }else if(route.id==="historical-reactivation"||route.id==="historical-reviews"){
     const rate=panel.fields.find(f=>f.unit==="%")!.key;
     const r=run({affected:"80",[a]:"40",[b]:"10"});
     expect(r.errors,c.id+" "+route.id).toEqual([]);
     expect(r.values[rate]).toBeCloseTo(25);
     expect(r.values[panel.primaryKey]).toBeCloseTo(20);
     exercised++;
    }
   }
  }
 }
 expect(exercised).toBeGreaterThan(0);
});

test("shortfall is calculated from existing hours and can be reversed only when positive",()=>{
 const c=configs.find(c=>c.id==="problem-28")!;
 const graph=logicalRestrictions(c,operationalEquations([]),[]);
 const key="step2:staff-shortfall";
 const forward=solve(c,{hours:"120",target:"90"},graph);
 expect(forward.errors).toEqual([]);
 expect(forward.values[key]).toBe(30);
 const reverse=solve(c,{[key]:"30",target:"90"},graph);
 expect(reverse.errors).toEqual([]);
 expect(reverse.values.hours).toBe(120);
 const zero=solve(c,{hours:"80",target:"90"},graph);
 expect(zero.values[key]).toBe(0);
 const ambiguous=solve(c,{[key]:"0",target:"90"},graph);
 expect(ambiguous.values.hours).toBeUndefined();
});

test("aggregate deal totals identify missing delivery cost without a count",()=>{
 const result=solveDealProfit({dealTotalRevenue:"10000",dealTotalProfit:"3500"});
 expect(result.errors).toEqual([]);
 expect(resolved(result,"dealTotalCost")).toBe(6500);
 expect(resolved(result,"dealCloses")).toBeUndefined();
});

test("current sales infer per-deal averages and hidden total delivery costs only with matching populations",()=>{
 const raw={revenue:"10000",profit:"3500",buyers:"10"};
 const r=solveCurrentSales(raw,{},true);
 expect(r.errors).toEqual([]);
 expect(resolved(r,"averageRevenue")).toBe(1000);
 expect(resolved(r,"averageProfit")).toBe(350);
 expect(resolved(r,"averageCost")).toBe(650);
 expect(resolved(r,"deliveryCosts")).toBe(6500);
 const unrelated=solveCurrentSales(raw,{},false);
 expect(resolved(unrelated,"averageRevenue")).toBeUndefined();
 expect(resolved(unrelated,"deliveryCosts")).toBeUndefined();
});

import {calculationGraph} from "../app/quantification/calculation-graph";
test("financial calculations resolve hidden operational prerequisites without selecting an operational card",()=>{
 const c=configs.find(c=>c.id==="problem-6")!;
 const graph=calculationGraph(c,[],["F7"]);
 const r=solve(c,{affected:"0","fin:average-revenue-buyer":"500"},graph);
 expect(r.errors).toEqual([]);
 expect(r.values["op:lost-leads:result"]).toBe(0);
 expect(r.values["fin:potential-buyers"]).toBe(0);
 expect(r.values["fin:potential-revenue"]).toBe(0);
});
test("payment amount uses distinct payments rather than missed reminder events in the live graph",()=>{
 const c=configs.find(c=>c.id==="problem-22")!;
 const graph=calculationGraph(c,[],[]);
 const r=solve(c,{affected:"20","step2:payments-without-reminders":"8",moneyAverage:"50"},graph);
 expect(r.errors).toEqual([]);
 expect(r.values.moneyTotal).toBe(400);
 const reverse=solve(c,{moneyTotal:"400",moneyAverage:"50"},graph);
 expect(reverse.errors).toEqual([]);
 expect(reverse.values["step2:payments-without-reminders"]).toBe(8);
 expect(reverse.values.affected).toBeUndefined();
});
test("attendance loss can be computed from the existing distinct appointment count",()=>{
 const c=configs.find(c=>c.id==="problem-12")!;
 const graph=calculationGraph(c,["negative-operational-fewer-appointments-attended"],[]);
 const raw={affected:"30","step2:negative-operational-fewer-appointments-attended:unique-appointments":"10","op:fewer-appointments-attended:attendance-loss-rate":"20"};
 const r=solve(c,raw,graph);
 expect(r.errors).toEqual([]);
 expect(r.values["op:fewer-appointments-attended:result"]).toBe(2);
 const reverse=solve(c,{"op:fewer-appointments-attended:result":"2","op:fewer-appointments-attended:attendance-loss-rate":"20"},graph);
 expect(reverse.values["step2:negative-operational-fewer-appointments-attended:unique-appointments"]).toBe(10);
});
test("aggregate margin and per-deal profit are calculated without a deal count",()=>{
 const r=solveDealProfit({dealTotalRevenue:"10000",dealMargin:"35"});
 expect(r.errors).toEqual([]);
 expect(resolved(r,"dealTotalProfit")).toBe(3500);
 expect(resolved(r,"dealTotalCost")).toBe(6500);
 const reverse=solveDealProfit({dealTotalRevenue:"10000",dealTotalProfit:"3500",averageRevenue:"1000"});
 expect(reverse.errors).toEqual([]);
 expect(resolved(reverse,"dealMargin")).toBe(35);
 expect(resolved(reverse,"averageProfit")).toBe(350);
});
test("financial per-buyer and per-purchase margins do not require lost counts",()=>{
 const c=configs.find(c=>c.id==="problem-1")!;
 const graph=calculationGraph(c,[],["F2","F8"]);
 const r=solve(c,{"fin:average-revenue-buyer":"500","fin:potential-margin":"60","fin:average-revenue-purchase":"800","fin:confirmed-margin":"25"},graph);
 expect(r.errors).toEqual([]);
 expect(r.values["fin:average-profit-buyer"]).toBe(300);
 expect(r.values["fin:average-avoided-buyer"]).toBe(200);
 expect(r.values["fin:average-profit-purchase"]).toBe(200);
 expect(r.values["fin:average-avoided-purchase"]).toBe(600);
});
test("browser: funnel-derived closes identify deal size and solution revenue without manually repeating closes",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await now.getByRole("button",{name:"Current revenue",exact:true}).click();
 await now.getByRole("checkbox",{name:"Each buyer represents one close in the same sales population"}).check();
 await now.getByLabel("Current revenue value",{exact:true}).fill("10000");
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 await now.getByLabel("Current leads",{exact:true}).fill("100");
 await now.getByRole("button",{name:"Current conversion rates",exact:true}).click();
 await now.getByLabel("Lead-to-close rate",{exact:true}).fill("10");
 await expect(now.locator('[data-investment-quantity="target:Buyers:current"]').filter({visible:true}).first()).toHaveValue("10");
 await expect(now.getByLabel("Average deal size value",{exact:true})).toHaveValue("1,000");
 await inv.getByLabel("Extra closes value",{exact:true}).fill("3");
 await expect(inv.getByLabel("Extra monthly revenue from closes only value",{exact:true})).toHaveValue("3,000");
});


import {conditionalSalesImpacts,conditionalSalesOutcomes,allOperationalImpactIds} from "../app/discovery/sales-stage-links";
import {agents} from "../app/discovery/data";
import {registryFor} from "../app/quantification/quantity-registry";

test("conditional sales stage losses register independently without altering approved impacts",()=>{
 for(const problem of problems){
  const links=conditionalSalesImpacts(problem);
  const original=problem.operationalImpacts.map(i=>i.id);
  const all=allOperationalImpactIds(problem);
  expect(new Set(all).size).toBe(all.length);
  expect(all.slice(0,original.length)).toEqual(original);
  if(["problem-22","problem-23"].includes(problem.id))expect(links).toHaveLength(0);
  const c=configs.find(c=>c.id===problem.id)!;
  for(const link of links){
   const panels=operationalPanels(c,[link.id]);
   expect(panels).toHaveLength(1);
   expect(panels[0].primaryKey).toBe(link.primaryKey);
   expect(registryFor(problem.id).instances[link.primaryKey]).toBeDefined();
   const result=solve(c,{[link.primaryKey]:"7"},calculationGraph(c,[link.id],[]));
   expect(result.values[link.primaryKey]).toBe(7);
   expect(result.blocked.has(link.primaryKey)).toBe(false);
   expect(solve(c,{},calculationGraph(c,[link.id],[])).values[link.primaryKey]).toBeUndefined();
   const positive=problem.solutions.flatMap(s=>conditionalSalesOutcomes(problem,agents[s.solutionId],[link.id]));
   expect(positive.some(o=>o.id===link.outcomeId),problem.id+" "+link.id).toBe(true);
   expect(positive.every(o=>o.functionIds.length>0)).toBe(true);
  }
 }
 const by=(id:string)=>conditionalSalesImpacts(problems.find(p=>p.id===id)!).map(x=>x.stage);
 expect(by("problem-9")).toEqual(["leads"]);expect(by("problem-14")).toEqual(["attendance"]);
 expect(by("problem-4")).toEqual(["closes"]);expect(by("problem-16")).toEqual(["bookings","attendance"]);
 expect(by("problem-10")).toEqual([]);expect(by("problem-24")).toEqual(["leads"]);
});

test("browser: additional sales-stage loss connects Discovery, Quantification and the existing Extra leads result",async({page})=>{
 await page.goto("/");
 const p=page.locator('[data-problem="problem-9"]');
 await p.locator(".problem-toggle").click();
 await p.getByRole("button",{name:"Additional sales-process impacts",exact:true}).click();
 await p.getByRole("checkbox",{name:"Lost leads",exact:true}).check();
 await expect(p.getByText("Fewer lost leads",{exact:true}).first()).toBeVisible();
 await page.getByRole("link",{name:"Quantification"}).click();
 await page.locator("#q-problem").click();
 await page.locator('#q-problem-options [data-value="problem-9"]').click();
 await page.getByRole("button",{name:/^Negative operational impacts/}).click();
 const card=page.locator('[data-impact="negative-operational-lost-leads"]');
 await expect(card).toBeVisible();
 await card.getByLabel("Lost leads",{exact:true}).fill("7");
 const inv=page.locator(".inv-investment");
 await inv.getByRole("button",{name:"Extra leads",exact:true}).click();
 await expect(inv.locator('[data-sales-stage-reference="negative-operational-lost-leads"]')).toContainText("Historical lost leads: 7 Leads");
 await expect(inv.getByLabel("Extra leads value",{exact:true})).toHaveValue("");
 await page.getByRole("link",{name:"Discovery"}).click();
 await p.getByRole("checkbox",{name:"Lost leads",exact:true}).uncheck();
 await page.getByRole("link",{name:"Quantification"}).click();
 await expect(card).toHaveCount(0);
 await expect(inv.locator('[data-sales-stage-reference="negative-operational-lost-leads"]')).toHaveCount(0);
});
