import {test,expect} from "@playwright/test";
import {targetValues,finance,packages,editTarget,expectedValues,paymentFinance,solveExpectedValues,monthlyFactor} from "../app/quantification/investment-model";
test("target calculations work in reverse",()=>{expect(targetValues("Buyers",{current:"50",target:"456"},undefined).change).toBe(406);expect(targetValues("Buyers",{target:"456",rate:"812"},undefined).current).toBeCloseTo(50);expect(targetValues("Monthly costs",{current:"1000",rate:"20"},undefined).target).toBe(800)});
test("investment math uses full period and launch delay",()=>{const f=finance(110250,16650,5,1,1624000,-16650,0,200000,0);expect(f.total).toBe(193500);expect(f.payback).toBeCloseTo(1.07895,4);expect(f.gain).toBe(1607350);expect(packages.Growth.setup+12*packages.Growth.monthly).toBe(150000);expect(finance(100,10,5,1,0,-10,0,0,0).noPayback).toBe(true);expect(finance(100,undefined,5,1,0,undefined,0,0,0).total).toBeUndefined()});
test("approved target, Numbers now and investment results are available with consistent current closes",async({page})=>{
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await expect(target).toBeVisible();await expect(now).toBeVisible();await expect(inv).toBeVisible();
 for(const name of ["Extra leads","Extra qualified leads","Extra bookings","Extra attendance","Extra closes","Extra monthly delivery costs","Total new operating costs","Operating costs removed","Extra monthly revenue from closes only","Extra monthly profit from closes only","Extra monthly profit from closes and operating costs saved","Final extra monthly profit","Final extra profit","Return on investment (ROI)"])await expect(inv.getByLabel(name+" value",{exact:true})).toBeVisible();
 await target.getByRole("checkbox",{name:"Closes",exact:true}).check();
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 await now.getByRole("spinbutton",{name:"Current closes",exact:true}).fill("50");
 await target.getByRole("spinbutton",{name:"Target closes",exact:true}).fill("456");
 await expect(target.getByRole("spinbutton",{name:"Increase needed",exact:true})).toHaveValue("406");
 await expect(target.getByRole("spinbutton",{name:"Increase rate needed",exact:true})).toHaveValue("812");
 await inv.getByRole("button",{name:"Growth",exact:true}).click();
 await expect(inv.getByRole("spinbutton",{name:"Package payments",exact:true})).toHaveValue("110250");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 for(const name of ["Package","Extra leads","Extra qualified leads","Extra bookings","Extra attendance","Extra closes","Payback period","Maximum cash shortage","Implementation period"])await expect(inv.getByRole("button",{name,exact:true})).toHaveAttribute("aria-expanded","true");
 await inv.getByRole("button",{name:"Collapse all",exact:true}).click();
 for(const name of ["Package","Extra leads","Extra qualified leads","Extra bookings","Extra attendance","Extra closes","Payback period","Maximum cash shortage","Implementation period"])await expect(inv.getByRole("button",{name,exact:true})).toHaveAttribute("aria-expanded","false");
});

test("editing target increase or percentage replaces obsolete goal across all targets",()=>{
 for(const name of ["Revenue","Profit from sales","Monthly costs","Buyers"] as const){
  const saving=name==="Monthly costs",first={current:"100",target:saving?"80":"120"};
  let raw=editTarget(name,first,"change","30",undefined);
  expect(targetValues(name,raw,undefined).target).toBe(saving?70:130);
  raw=editTarget(name,raw,"rate","40",undefined);
  expect(targetValues(name,raw,undefined).target).toBe(saving?60:140);
  expect(targetValues(name,raw,undefined).conflict).toBe(false);
 }
});
test("monthly results do not require a deadline",()=>{
 const f=finance(73500,1000,undefined,1,2000,-1000,0,undefined,undefined);
 expect(f.gain).toBe(1000);expect(f.total).toBeUndefined();expect(f.payback).toBe(75.5);
 expect(expectedValues("Expected extra buyers",{expectedBuyers:"10"},undefined,undefined,200).profit).toBe(2000);
 expect(expectedValues("Expected extra monthly profit from sales",{expectedProfit:"3000"},undefined,undefined,undefined).profit).toBe(3000);
});
test("editable targets, independent monthly results, comparison toggle and reset",async({page})=>{
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();
 const field=(key:string)=>target.locator('[data-investment-quantity="target:Revenue:'+key+'"]');
 await now.locator('[data-investment-quantity="target:Revenue:current"]').fill("10000");
 await field("target").fill("12000");await expect(field("change")).toHaveValue("2000");
 await field("change").fill("4000");await expect(field("target")).toHaveValue("14000");await expect(field("rate")).toHaveValue("40");
 await field("rate").fill("50");await expect(field("target")).toHaveValue("15000");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 await inv.locator('[data-investment-quantity="running"]').fill("1000");
 await inv.locator('[data-investment-quantity="removed"]').fill("0");
 await now.locator('[data-investment-quantity="averageRevenue"]:visible').first().fill("500");
 await now.locator('[data-investment-quantity="averageProfit"]:visible').first().fill("200");
 await target.getByRole("button",{name:"Method",exact:true}).click();
 await expect(target.locator('[data-investment-quantity="method:Revenue:closes"]')).toHaveValue("10");
 await expect(inv.locator('[data-investment-quantity="solutionCloses"]')).toHaveValue("");
 await expect(inv.locator('[data-investment-quantity="profit"]')).toHaveValue("");
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await expect(inv.locator('[data-comparison-for="salesRevenue"]')).toContainText("Insufficient information");
 await inv.locator('[data-investment-quantity="solutionCloses"]').fill("15");
 await expect(inv.locator('[data-investment-quantity="profit"]')).toHaveValue("3,000");
 await expect(inv.locator('[data-comparison-for="salesRevenue"]')).toContainText("Above target by 2,500 AED");
 await inv.getByRole("button",{name:"Solution results",exact:true}).click();
 await expect(inv.locator(".inv-comparison-notes")).toHaveCount(0);
 await expect(inv.locator('[data-investment-quantity="profit"]')).toHaveValue("3,000");
 await inv.getByRole("button",{name:"Reset",exact:true}).click();
 await expect(field("target")).toHaveValue("");await expect(inv.locator('[data-investment-quantity="running"]')).toHaveValue("");
 await expect(inv.getByRole("spinbutton",{name:"Package payments",exact:true})).toHaveValue("73500");
});

test("consolidated payments, cash timing, zero and independent results",()=>{
 const f=paymentFinance(78500,16650,12,1,40000,3350,0,100000,10000);
 expect(f.total).toBe(261650);expect(f.gain).toBe(43350);expect(f.net).toBe(398350);
 expect(f.payback).toBeCloseTo(1+78500/43350);expect(f.shortage).toBe(5150);
 expect(paymentFinance(78500,16650,12,1,40000,3350,0,100000,10000,-1000).shortage).toBe(15150);
 expect(paymentFinance(73500,16650,12,1,undefined,undefined,0,undefined,undefined).total).toBe(256650);
 const zero=paymentFinance(73500,undefined,1,1,undefined,undefined,undefined,70000,0);
 expect(zero.total).toBe(73500);expect(zero.net).toBe(-73500);expect(zero.shortage).toBe(3500);
 expect(paymentFinance(100,10,3,0,0,-10,0,0,0).shortage).toBe(130);
 expect(paymentFinance(100,10,1.5,0,0,-2,0,0,0).shortage).toBe(110);
});
test("expected routes support reverse calculation, chaining and conflicting manual values",()=>{
 const e=solveExpectedValues({expectedProfit:"2000",expectedRate:"50"},undefined,25,100);
 expect(e.buyers).toBe(20);expect(e.recovered).toBe(80);expect(e.pool).toBe(160);expect(e.errors).toEqual([]);
 expect(solveExpectedValues({expectedBuyers:"20",expectedProfit:"2000"},undefined,undefined,undefined).averageProfit).toBe(100);
 expect(solveExpectedValues({expectedBuyers:"20",expectedRecovered:"80"},undefined,undefined,undefined).conversion).toBe(25);
 expect(solveExpectedValues({expectedRate:"0"},undefined,25,100).profit).toBe(0);
 expect(solveExpectedValues({expectedProfit:"2000"},undefined,undefined,undefined).profit).toBe(2000);
 expect(solveExpectedValues({expectedBuyers:"20",expectedProfit:"1000"},undefined,undefined,100).errors.length).toBeGreaterThan(0);
 expect(solveExpectedValues({expectedRate:"150"},100,25,100).errors.length).toBeGreaterThan(0);
});
test("approved investment layout preserves controls and converts currency and target periods without losing inputs",async({page})=>{
 await page.goto("/quantification");
 const inv=page.locator(".inv-investment"),target=page.locator(".inv-target"),now=page.locator(".inv-numbers");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 const field=(key:string)=>inv.locator('[data-investment-quantity="'+key+'"]');
 const select=async(scope:typeof inv,label:string,option:string)=>{
  await scope.getByRole("combobox",{name:label,exact:true}).click();
  await scope.getByRole("option",{name:option,exact:true}).click();
 };
 await expect(inv.getByRole("spinbutton",{name:"Package payments",exact:true})).toHaveValue("73500");
 await field("otherUpfront").fill("5000");await field("running").fill("16650");await field("period").fill("12");await field("removed").fill("20000");
 await field("profit").fill("0");
 await expect(field("gain")).toHaveValue("3,350");
 await now.locator('[data-investment-quantity="target:Monthly costs:current"]').fill("50000");
 await target.getByRole("checkbox",{name:"Operating costs",exact:true}).check();
 await target.getByLabel("Target operating costs",{exact:true}).fill("30000");
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 const note=inv.locator('[data-comparison-for="businessCostsAfter"]');
 await expect(note).toHaveText("Target met");
 const targetValue=target.getByLabel("Target operating costs",{exact:true});
 for(const period of ["Yearly","Daily","Weekly","Monthly"] as const){
  await select(target,"Monthly costs period",period);
  expect(Number(await targetValue.inputValue())).toBeCloseTo(30000/monthlyFactor(period),6);
  await expect(note).toHaveText("Target met");await expect(field("removed")).toHaveValue("20,000");await expect(field("gain")).toHaveValue("3,350");
 }
 await select(inv,"Investment currency","USD");
 expect(Number(await field("running").inputValue())).toBeCloseTo(16650/3.6725);
 await select(inv,"Investment currency","AED");
 await expect(field("running")).toHaveValue("16650");await expect(field("otherUpfront")).toHaveValue("5000");
 await expect(inv.getByRole("spinbutton",{name:"Upfront payment budget (optional)",exact:true})).toBeVisible();
 await expect(inv.getByRole("spinbutton",{name:"Extra cash needed upfront",exact:true})).toBeVisible();
 await expect(inv.getByRole("button",{name:"Implementation period",exact:true})).toBeVisible();
 await inv.getByRole("button",{name:"Collapse all",exact:true}).click();
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 await expect(field("removed")).toHaveValue("20,000");
});

test("package defaults follow distinct Discovery agents and manual scope remains separate",async({page})=>{
 await page.goto("/");
 const nav=page.getByRole("navigation",{name:"Main navigation"});
 const confirm=(id:number)=>page.locator('[data-problem="problem-'+id+'"]').getByRole("checkbox").first();
 const inv=page.locator(".inv-investment"),count=inv.locator('[data-investment-quantity="agents"]');
 const choice=(name:string)=>inv.getByRole("button",{name,exact:true});
 const details=inv.locator("[data-discovery-agent-count]");
 await nav.getByRole("link",{name:"Quantification"}).click();
 await expect(choice("Starter")).toHaveAttribute("aria-pressed","true");
 await expect(count).toHaveValue("1");await expect(count).not.toBeEditable();
 await choice("From Discovery").click();await expect(details).toHaveText("Agents selected in Discovery: 0");
 await nav.getByRole("link",{name:"Discovery"}).click();
 await confirm(1).check();await confirm(2).check();
 await nav.getByRole("link",{name:"Quantification"}).click();
 await expect(count).toHaveValue("1");await expect(details).toHaveText("Agents selected in Discovery: 1");
 await nav.getByRole("link",{name:"Discovery"}).click();await confirm(5).check();
 await nav.getByRole("link",{name:"Quantification"}).click();
 await expect(choice("Growth")).toHaveAttribute("aria-pressed","true");await expect(count).toHaveValue("2–3");await expect(count).not.toBeEditable();
 await expect(details).toHaveText("Agents selected in Discovery: 2");
 await expect(inv.getByText("Available agent types:",{exact:false})).toHaveCount(0);
 await choice("Starter").click();await expect(count).toHaveValue("1");
 await choice("Subscription").click();await expect(inv.getByLabel("Package payments",{exact:true})).toHaveValue("22000");
 await expect(choice("Starter")).toHaveAttribute("aria-pressed","true");
 await choice("From Discovery").click();await expect(details).toHaveCount(0);
 await choice("From Discovery").click();await expect(details).toHaveText("Agents selected in Discovery: 2");
 await expect(choice("Starter")).toHaveAttribute("aria-pressed","true");
 await nav.getByRole("link",{name:"Discovery"}).click();await confirm(9).check();
 await nav.getByRole("link",{name:"Quantification"}).click();
 await expect(choice("Growth")).toHaveAttribute("aria-pressed","true");await expect(count).toHaveValue("2–3");
 await expect(inv.getByLabel("Package payments",{exact:true})).toHaveValue("33000");
 await expect(inv.getByLabel("Subscription payments",{exact:true})).toHaveValue("9750");
 await nav.getByRole("link",{name:"Discovery"}).click();await confirm(14).check();
 await nav.getByRole("link",{name:"Quantification"}).click();
 await expect(choice("Enterprise")).toHaveAttribute("aria-pressed","true");await expect(count).toHaveValue("4");
 await count.fill("6");await expect(count).toHaveValue("6");
 await expect(details).toHaveText("Agents selected in Discovery: 4");
 await expect(inv.getByLabel("Package payments",{exact:true})).toBeEditable();
 await choice("Ownership").click();await expect(count).toHaveValue("6");
});
