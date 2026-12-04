import {test,expect} from "@playwright/test";
import {editTarget,targetValues,monthlyFactor} from "../app/quantification/investment-model";
import {solveInvestmentCore,solveInvestmentExpected,solveInvestmentPayback,solveDealProfit,resolved,solveBusinessBaseline,solveCallVolume,solveTargetSales,solveTargetCosts,solveTargetInvestment,solveHistoricalSalesFunnel,solveTargetGoal} from "../app/quantification/investment-equations";

const facts={packageFee:73500,subscription:0,launch:1,period:undefined,profit:undefined,currentCosts:undefined,invoices:0,otherLost:0};
async function enterRequiredChange(inv:import("@playwright/test").Locator,key:string,value:string){
 const comparison=inv.getByRole("button",{name:"Target comparison",exact:true});
 const restore=await comparison.getAttribute("aria-pressed")!=="true";
 if(restore)await comparison.click();
 const input=inv.locator('[data-investment-quantity="'+key+'"]');
 await input.fill(value);await input.blur();
 if(restore)await inv.getByRole("button",{name:"Solution results",exact:true}).click();
}

test("shared solver calculates costs removed, payments and savings in either direction",()=>{
 const cases:Record<string,string>[]=[{removed:"689",running:"610"},{removed:"689",saved:"79"},{running:"610",saved:"79"}];
 for(const raw of cases){
  const r=solveInvestmentCore(raw,facts,false);
  expect(r.errors).toEqual([]);
  expect(resolved(r,"removed")).toBeCloseTo(689);
  expect(resolved(r,"monthlyCost")).toBeCloseTo(610);
  expect(resolved(r,"saved")).toBeCloseTo(79);
  expect(resolved(r,"running")).toBeCloseTo(610);
 }
});
test("shared solver reuses an entered total and computes an independent payment component",()=>{
 const r=solveInvestmentCore({upfront:"78500",running:"16650",period:"12"},facts,false);
 expect(r.errors).toEqual([]);
 expect(resolved(r,"otherUpfront")).toBe(5000);
 expect(resolved(r,"totalPayments")).toBe(261650);
 expect(resolved(r,"gain")).toBeUndefined();
});
test("shared solver chains gains, payback, net gain and ROI",()=>{
 const r=solveInvestmentCore({otherUpfront:"5000",running:"16650",period:"12",removed:"20000"},{...facts,profit:40000},false);
 expect(r.errors).toEqual([]);
 expect(resolved(r,"saved")).toBe(3350);
 expect(resolved(r,"gain")).toBe(43350);
 expect(resolved(r,"net")).toBe(398350);
 expect(resolved(r,"payback")).toBeCloseTo(1+78500/43350);
 expect(resolved(r,"roi")).toBeCloseTo(398350/261650*100);
});
test("shared solver derives running payments from breakdown and rejects contradictions",()=>{
 const r=solveInvestmentCore({running:"1000",minutes:"500",lines:"100",whatsapp:"0"},facts,true);
 expect(r.errors).toEqual([]);
 expect(resolved(r,"minuteCost")).toBeCloseTo(1.8);
 const conflict=solveInvestmentCore({removed:"689",running:"610",saved:"100"},facts,false);
 expect(conflict.errors.length).toBeGreaterThan(0);
 expect(resolved(conflict,"saved")).toBeUndefined();
});
test("shared solver respects cost bounds and handles zero separately from unknown",()=>{
 const r=solveInvestmentCore({running:"610"},{...facts,currentCosts:1000},false);
 expect(r.bounds?.removed?.max).toBe(1000);
 expect(resolved(r,"removed")).toBeUndefined();
 expect(resolved(solveInvestmentCore({removed:"0",running:"610"},facts,false),"saved")).toBe(-610);
 const zero=solveInvestmentCore({period:"1"},{...facts,packageFee:0},false);
 expect(resolved(zero,"totalPayments")).toBe(0);
 expect(resolved(zero,"roi")).toBeUndefined();
});
test("expected and required payback calculations use the shared solver",()=>{
 const e=solveInvestmentExpected({expectedProfit:"2000",expectedRate:"50"},undefined,25,100);
 expect(e.errors).toEqual([]);
 expect(e.buyers).toBe(20);expect(e.recovered).toBe(80);expect(e.pool).toBe(160);
 expect(solveInvestmentExpected({expectedBuyers:"20",expectedProfit:"1000"},undefined,undefined,100).errors.length).toBeGreaterThan(0);
 const r=solveInvestmentPayback({requiredNet:"10000"},{upfront:73500,monthlyCost:1000,launch:1,deadline:undefined});
 expect(r.conflict).toBe(false);expect(r.deadline).toBeCloseTo(8.35);expect(r.gainNeeded).toBe(11000);
});
test("browser: cost reduction and monthly payments share values across the approved result panels",async({page})=>{
 await page.goto("/quantification");
 const inv=page.locator(".inv-investment"),now=page.locator(".inv-numbers");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 await now.getByLabel("Total current operating costs value",{exact:true}).fill("1000");
 await inv.getByLabel("Operating costs removed value",{exact:true}).fill("689");
 await inv.getByLabel("Total monthly payments value",{exact:true}).fill("610");
 expect(Number(await inv.locator('[data-investment-quantity="running"]').inputValue())).toBeCloseTo(610);
 expect(Number((await inv.getByLabel("Total new operating costs value",{exact:true}).inputValue()).replaceAll(",",""))).toBeCloseTo(311);
 await inv.getByRole("button",{name:"Collapse all",exact:true}).click();
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 expect(Number((await inv.getByLabel("Operating costs removed value",{exact:true}).inputValue()).replaceAll(",",""))).toBeCloseTo(689);
});

test("browser: identical historical buyer amounts transfer in both directions",async({page})=>{
 await page.goto("/");
 const problem=page.locator('[data-problem="problem-1"]');
 await problem.locator(".problem-toggle").click();
 await problem.getByRole("checkbox",{name:"Lost revenue",exact:true}).check();
 await page.getByRole("link",{name:"Quantification"}).click();
 await page.getByRole("button",{name:"Negative financial impacts",exact:true}).click();
 const historical=page.locator('[data-financial-impact="F7"] input[data-quantity="fin:average-revenue-buyer"]').first();
 const inv=page.locator(".inv-investment");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 const shared=page.locator('.inv-numbers [data-investment-quantity="averageRevenue"]');
 await historical.fill("500");
 await expect(shared).toHaveValue("500");
 await expect(shared).toHaveAttribute("data-shared-historical-quantity","fin:average-revenue-buyer");
 await shared.click();await shared.fill("750");
 await expect(historical).toHaveValue("750");
 await shared.click();await shared.fill("");
 await expect(historical).toHaveValue("");
});

test("average profit per deal: every forward and reverse route shares the same solver",()=>{
 const cases:[Record<string,string>,string,number][]=[
 [{averageRevenue:"10000",dealMargin:"40"},"averageProfit",4000],
 [{averageProfit:"4000",averageRevenue:"10000"},"dealMargin",40],
 [{averageProfit:"4000",dealMargin:"40"},"averageRevenue",10000],
 [{averageRevenue:"10000",dealCost:"6000"},"averageProfit",4000],
 [{averageProfit:"4000",averageRevenue:"10000"},"dealCost",6000],
 [{averageProfit:"4000",dealCost:"6000"},"averageRevenue",10000],
 [{dealTotalProfit:"200000",dealCloses:"50"},"averageProfit",4000],
 [{averageProfit:"4000",dealCloses:"50"},"dealTotalProfit",200000],
 [{dealTotalProfit:"200000",averageProfit:"4000"},"dealCloses",50]
 ];
 for(const [raw,key,value] of cases){
  const r=solveDealProfit(raw);
  expect(r.errors,JSON.stringify(raw)).toEqual([]);
  expect(resolved(r,key)).toBeCloseTo(value);
 }
 const chain=solveDealProfit({dealTotalProfit:"200000",dealCloses:"50",dealMargin:"40"});
 expect(resolved(chain,"averageRevenue")).toBe(10000);
 expect(resolved(chain,"dealCost")).toBe(6000);
 expect(solveDealProfit({averageProfit:"4000",averageRevenue:"10000",dealCost:"7000"}).errors.length).toBeGreaterThan(0);
 expect(resolved(solveDealProfit({dealTotalProfit:"0",dealCloses:"0"}),"averageProfit")).toBeUndefined();
 expect(resolved(solveDealProfit({averageRevenue:"10000",dealMargin:"0"}),"averageProfit")).toBe(0);
 expect(resolved(solveDealProfit({averageRevenue:"100",dealCost:"150"}),"averageProfit")).toBe(-50);
 expect(solveDealProfit({dealCloses:"1.5"}).errors.length).toBeGreaterThan(0);
 expect(solveDealProfit({averageRevenue:"10000"}).bounds?.averageProfit?.max).toBe(10000);
 expect(resolved(solveDealProfit({averageProfit:"0"}),"averageProfit")).toBe(0);
});
test("browser: simplified average profit panel shares profit with sales",async({page})=>{
 await page.goto("/quantification");
 const inv=page.locator(".inv-investment");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 const panel=page.locator(".inv-numbers [data-deal-profit-panel]");
 const field=(key:string)=>["solutionCloses","profit"].includes(key)?inv.locator('[data-investment-quantity="'+key+'"]'):panel.locator('[data-investment-quantity="'+key+'"]');
 await expect(panel.getByRole("button",{name:"Direct amount",exact:true})).toHaveCount(0);
 await expect(inv.getByLabel("Average profit per buyer",{exact:true})).toHaveCount(0);
 const numbers=page.locator(".inv-numbers");
 await numbers.getByLabel("Average deal size value",{exact:true}).fill("10000");
 await field("dealMargin").fill("40");
 expect(Number((await field("averageProfit").inputValue()).replaceAll(",",""))).toBe(4000);
 await expect(panel.getByRole("button",{name:"Cost per deal",exact:true})).toHaveCount(0);
 await expect(numbers.getByLabel("Average delivery cost per deal value",{exact:true})).toHaveValue("6,000");
 const closes=numbers.locator('[data-investment-quantity="target:Buyers:current"]:visible').first(),currentProfit=numbers.getByLabel("Current profit from sales value",{exact:true});
 await closes.fill("50");
 await expect(currentProfit).toHaveValue("200,000");
 await expect(field("dealTotalProfit")).toHaveCount(0);
 await expect(field("dealCloses")).toHaveCount(0);
 await field("solutionCloses").fill("10");
 expect(Number((await field("profit").inputValue()).replaceAll(",",""))).toBe(40000);
 expect(Number((await field("averageProfit").inputValue()).replaceAll(",",""))).toBe(4000);
 await expect(closes).toHaveValue("50");
 await inv.getByRole("combobox",{name:"Investment currency",exact:true}).click();
 await inv.getByRole("option",{name:"USD",exact:true}).click();
 expect(Number((await field("averageProfit").inputValue()).replaceAll(",",""))).toBeCloseTo(4000/3.6725,3);
 await inv.getByRole("combobox",{name:"Investment currency",exact:true}).click();
 await inv.getByRole("option",{name:"AED",exact:true}).click();
 expect(Number((await field("averageProfit").inputValue()).replaceAll(",",""))).toBe(4000);
 await inv.getByRole("button",{name:"Collapse all",exact:true}).click();
 await field("averageProfit").click();await field("averageProfit").fill("4000");await field("averageProfit").blur();
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 await expect(currentProfit).toHaveValue("200,000");
 await expect(field("averageProfit")).toHaveAttribute("data-quantity-source","manual");
});

test("average revenue shares historical and profit equations, with midpoint only as an estimate",()=>{
 const cases:[Record<string,string>,string,number][]=[
 [{dealTotalRevenue:"500000",dealCloses:"50"},"averageRevenue",10000],
 [{averageRevenue:"10000",dealCloses:"50"},"dealTotalRevenue",500000],
 [{dealTotalRevenue:"500000",averageRevenue:"10000"},"dealCloses",50],
 [{averageProfit:"4000",dealCost:"6000"},"averageRevenue",10000],
 [{dealTotalRevenue:"500000",dealCloses:"50",dealMargin:"40"},"averageProfit",4000],
 [{dealLow:"5000",dealHigh:"15000"},"averageRevenue",10000],
 [{dealLow:"5000",dealHigh:"15000",dealTotalRevenue:"600000",dealCloses:"50"},"averageRevenue",12000]
 ];
 for(const [raw,key,value] of cases){const r=solveDealProfit(raw);expect(r.errors,JSON.stringify(raw)).toEqual([]);expect(resolved(r,key)).toBeCloseTo(value);}
 const range=solveDealProfit({dealLow:"5000",dealHigh:"15000",dealMargin:"40"});
 expect(range.estimated.has("averageRevenue")).toBe(true);expect(resolved(range,"averageProfit")).toBe(4000);
 const actual=solveDealProfit({dealLow:"5000",dealHigh:"15000",averageRevenue:"12000"});
 expect(actual.errors).toEqual([]);expect(resolved(actual,"averageRevenue")).toBe(12000);
 expect(solveDealProfit({dealLow:"15000",dealHigh:"5000"}).errors.length).toBeGreaterThan(0);
 expect(solveDealProfit({dealLow:"5000",dealHigh:"15000",averageRevenue:"20000"}).errors.length).toBeGreaterThan(0);
 expect(resolved(solveDealProfit({dealTotalRevenue:"0",dealCloses:"0"}),"averageRevenue")).toBeUndefined();
 expect(resolved(solveDealProfit({dealTotalRevenue:"0",dealCloses:"50"}),"averageRevenue")).toBe(0);
 const partial=solveDealProfit({dealTotalRevenue:"55000",dealLow:"5000",dealHigh:"15000"});
 expect(resolved(partial,"dealCloses")).toBeUndefined();expect(resolved(partial,"dealTotalRevenue")).toBe(55000);
});
test("browser: revenue panel position, direct entry, shared current revenue and deal size range",async({page})=>{
 await page.goto("/quantification");
 const inv=page.locator(".inv-investment"),numbers=page.locator(".inv-numbers"),rev=numbers.locator("[data-deal-revenue-panel]"),profit=numbers.locator("[data-deal-profit-panel]");
 await expect(numbers.getByRole("heading",{name:"Numbers now",exact:true})).toBeVisible();
 expect(await numbers.evaluate(e=>[e.previousElementSibling?.classList.contains("inv-target"),e.nextElementSibling?.classList.contains("inv-investment")])).toEqual([true,true]);
 await expect(inv.locator("[data-deal-revenue-panel], [data-deal-profit-panel]")).toHaveCount(0);
 await expect(page.locator("[data-deal-revenue-panel]")).toHaveCount(1);
 await expect(page.locator("[data-deal-profit-panel]")).toHaveCount(1);
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 const field=(key:string)=>rev.locator('[data-investment-quantity="'+key+'"]');
 const pfield=(key:string)=>profit.locator('[data-investment-quantity="'+key+'"]');
 expect(await rev.evaluate(e=>e.nextElementSibling?.hasAttribute("data-deal-profit-panel"))).toBe(true);
 await expect(inv.getByLabel("Average revenue per buyer",{exact:true})).toHaveCount(0);
 const current= numbers.locator('[data-investment-quantity="target:Buyers:current"]:visible').first(),revenue=numbers.getByLabel("Current revenue value",{exact:true});
 await revenue.fill("500000");await revenue.blur();await current.fill("50");
 await expect(field("dealTotalRevenue")).toHaveCount(0);await expect(field("dealCloses")).toHaveCount(0);
 expect(Number((await field("averageRevenue").inputValue()).replaceAll(",",""))).toBe(10000);
 await expect(pfield("deal-revenue")).toHaveCount(0);
 await pfield("dealMargin").fill("40");
 expect(Number((await pfield("averageProfit").inputValue()).replaceAll(",",""))).toBe(4000);
 await expect(pfield("dealCloses")).toHaveCount(0);await expect(pfield("dealTotalProfit")).toHaveCount(0);
 await expect(numbers.getByLabel("Current profit from sales value",{exact:true})).toHaveValue("200,000");
 await field("dealLow").fill("5000");await field("dealHigh").fill("15000");
 await expect(field("averageRevenue")).toHaveAttribute("data-quantity-source","calculated");
 expect(Number((await field("averageRevenue").inputValue()).replaceAll(",",""))).toBe(10000);
 await inv.getByRole("combobox",{name:"Investment currency",exact:true}).click();
 await inv.getByRole("option",{name:"USD",exact:true}).click();
 expect(Number((await field("averageRevenue").inputValue()).replaceAll(",",""))).toBeCloseTo(10000/3.6725,2);
 await inv.getByRole("combobox",{name:"Investment currency",exact:true}).click();
 await inv.getByRole("option",{name:"AED",exact:true}).click();
 await inv.getByRole("button",{name:"Reset",exact:true}).click();
 // Reset clears both local current inputs; historical records remain separate.
 await expect(field("averageRevenue")).toHaveAttribute("data-quantity-source","unknown");
 await expect(current).toHaveValue("");await expect(revenue).toHaveValue("");
 await field("dealLow").fill("5000");await field("dealHigh").fill("15000");
 await expect(field("averageRevenue")).toHaveAttribute("data-quantity-source","estimated");
 await rev.getByRole("button",{name:"Average deal size",exact:true}).click();
 await field("averageRevenue").click();await field("averageRevenue").fill("12000");await field("averageRevenue").blur();
 await expect(field("averageRevenue")).toHaveAttribute("data-quantity-source","manual");
 await expect(pfield("deal-revenue")).toHaveCount(0);
 await pfield("dealMargin").fill("40");
 await expect(pfield("averageProfit")).toHaveValue("4,800");
});

test("browser: payback and ROI targets live in Target, and closes replace the old sales rectangle",async({page})=>{
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),inv=page.locator(".inv-investment"),numbers=page.locator(".inv-numbers");
 const field=(key:string)=>(["averageRevenue","averageProfit"].includes(key)?numbers:inv).locator('[data-investment-quantity="'+key+'"]');
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();
 await enterRequiredChange(inv,"salesRevenue","5000");
 await target.locator('[data-investment-quantity="target:Revenue:deadline"]').fill("12");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 await field("averageRevenue").click();await field("averageRevenue").fill("500");
 await field("averageProfit").click();await field("averageProfit").fill("200");
 await expect(inv.getByLabel("Extra closes value",{exact:true})).toHaveValue("");
 await expect(inv.getByRole("button",{name:"Extra profit from sales",exact:true})).toHaveCount(0);
 await field("running").fill("1000");await inv.getByLabel("Operating costs removed value",{exact:true}).fill("0");
 await expect(field("period")).toHaveValue("");
 await field("period").fill("12");
 await target.getByRole("checkbox",{name:"Target payback period",exact:true}).check();
 await expect(target.getByRole("spinbutton",{name:"Target payback period",exact:true})).toHaveValue("12");
 await expect(inv.getByRole("spinbutton",{name:"Target payback period",exact:true})).toHaveCount(0);
 await target.getByRole("spinbutton",{name:"Target payback period",exact:true}).fill("8");
 const requiredProfit=target.getByRole("spinbutton",{name:"Final extra monthly profit needed",exact:true});
 await expect(requiredProfit).toHaveCount(2);
 for(const field of await requiredProfit.all())await expect(field).toHaveValue("10500");
 await target.getByRole("checkbox",{name:"Target ROI",exact:true}).check();
 await target.getByRole("spinbutton",{name:"Target return on investment",exact:true}).fill("25");
 await expect(inv.getByRole("spinbutton",{name:"Target return on investment",exact:true})).toHaveCount(0);
 await expect(field("solutionCloses")).toHaveValue("");
 await field("solutionCloses").fill("15");
 expect(Number((await field("profit").inputValue()).replaceAll(",",""))).toBe(3000);
 await enterRequiredChange(inv,"salesRevenue","8000");
 await expect(field("solutionCloses")).toHaveValue("15");
 const net=await field("net").inputValue(),roi=await field("roi").inputValue();
 expect(net).not.toBe("");expect(roi).not.toBe("");
 await target.locator('[data-investment-quantity="target:Revenue:deadline"]').fill("6");
 await expect(field("period")).toHaveValue("12");
 await expect(field("net")).toHaveValue(net);
 await expect(field("roi")).toHaveValue(roi);
});

test("baseline costs and required sales methods share the existing solver",()=>{
 const baseline=solveBusinessBaseline({leadQualified:"50",qualifiedBooking:"50",bookingAttendance:"80",attendanceClose:"25",paidHours:"100",hourCost:"20",overtime:"0",marketing:"0",software:"0",outsourcing:"0",otherCosts:"0"});
 expect(resolved(baseline,"currentCosts")).toBe(2000);
 const rates=Object.fromEntries(["leadQualified","qualifiedBooking","bookingAttendance","attendanceClose"].map(k=>[k,resolved(baseline,k)]));
 const target=solveTargetSales({}, {change:10000,average:1000,rates},"Revenue","Full sales process");
 expect(resolved(target,"closes")).toBeCloseTo(10);
 expect(resolved(target,"leads")).toBeCloseTo(200);
 expect(resolved(solveTargetSales({closes:"10"},{change:undefined,average:1000,rates},"Revenue","Full sales process"),"change")).toBe(10000);
 expect(resolved(solveTargetCosts({},1000,20),"decrease")).toBe(50);
 expect(resolved(solveTargetInvestment({costReduction:"0"},{deadline:8,launch:1,upfront:73500,monthlyCost:1000,averageProfit:500},false),"closes")).toBeCloseTo(23);
});
test("browser: current values and rates moved out of Target, and required closes calculate",async({page})=>{
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await expect(target.locator('[data-investment-quantity="target:Revenue:current"]')).toHaveCount(0);
 await now.locator('[data-investment-quantity="target:Revenue:current"]').fill("50000");
 await target.locator('[data-investment-quantity="target:Revenue:target"]').fill("60000");
 await now.locator('[data-investment-quantity="averageRevenue"]').fill("1000");
 await now.getByRole("button",{name:"Current conversion rates",exact:true}).click();
 await now.locator('[data-investment-quantity="now:leadQualified"]').fill("50");
 await now.locator('[data-investment-quantity="now:qualifiedBooking"]').fill("50");
 await now.locator('[data-investment-quantity="now:bookingAttendance"]').fill("80");
 await now.locator('[data-investment-quantity="now:attendanceClose"]').fill("25");
 await expect(inv.locator('[data-investment-quantity="method:Revenue:closes"]')).toHaveValue("10");
 await expect(inv.locator('[data-investment-quantity="method:Revenue:leads"]')).toHaveValue("200");
 await expect(target.getByLabel("Lead-to-qualified-lead rate",{exact:true})).toHaveCount(0);
});

test("Average delivery cost per deal shares the existing deal solver and supports both directions",()=>{
 const cases:[Record<string,string>,string,number][]=[
  [{averageRevenue:"5000",averageProfit:"2000"},"dealCost",3000],
  [{dealTotalCost:"75000",dealCloses:"25"},"dealCost",3000],
  [{dealCost:"3000",dealCloses:"25"},"dealTotalCost",75000],
  [{dealTotalCost:"75000",dealCost:"3000"},"dealCloses",25],
  [{dealCost:"3000",averageRevenue:"5000"},"averageProfit",2000],
  [{dealTotalCost:"75000",dealCloses:"25",averageProfit:"2000"},"averageRevenue",5000]
 ];
 for(const [raw,key,value] of cases){const r=solveDealProfit(raw);expect(r.errors,JSON.stringify(raw)).toEqual([]);expect(resolved(r,key)).toBeCloseTo(value);}
 expect(solveDealProfit({dealCost:"3000",dealTotalCost:"80000",dealCloses:"25"}).errors.length).toBeGreaterThan(0);
 expect(resolved(solveDealProfit({dealTotalCost:"0",dealCloses:"0"}),"dealCost")).toBeUndefined();
});
test("browser: standalone Average delivery cost per deal uses the existing cost field and stays outside Total current operating costs",async({page})=>{
 await page.goto("/quantification");
 const numbers=page.locator(".inv-numbers"),cost=numbers.locator("[data-deal-cost-panel]"),profit=numbers.locator("[data-deal-profit-panel]");
 await expect(cost).toHaveCount(1);
 expect(await profit.evaluate(e=>e.nextElementSibling?.hasAttribute("data-deal-cost-panel"))).toBe(true);
 await cost.getByRole("button",{name:"Average delivery cost per deal",exact:true}).click();
 await expect(cost.getByRole("button",{name:"Revenue and profit",exact:true})).toHaveCount(0);
 await cost.locator('[data-investment-quantity="dealTotalCost"]').fill("75000");
 await numbers.getByRole("button",{name:"Current sales process",exact:true}).click();
 await numbers.locator('[data-investment-quantity="target:Buyers:current"]:visible').first().fill("25");
 await expect(cost.locator('[data-investment-quantity="cost-closes"]')).toHaveCount(0);
 await expect.poll(async()=>Number((await cost.locator('[data-investment-quantity="dealCost"]').inputValue()).replaceAll(",",""))).toBe(3000);
 await profit.getByRole("button",{name:"Average profit per deal",exact:true}).click();
 await numbers.getByLabel("Average deal size value",{exact:true}).fill("5000");
 await expect(profit.getByLabel("Average profit per deal value",{exact:true})).toHaveValue("2,000");
 await expect(profit.locator('[data-investment-quantity="dealCost"]')).toHaveCount(0);
 await expect(numbers.locator('[data-investment-quantity="target:Monthly costs:current"]')).toHaveValue("");
});

test("standalone solution graph calculates the approved financial structure in either direction",()=>{
 const sf={averageRevenue:5000,averageCost:3000,averageProfit:2000};
 const r=solveInvestmentCore({solutionCloses:"25",businessCostsAfter:"40000",running:"15000",otherUpfront:"16500",period:"12"},{...facts,currentCosts:50000},false,true,sf);
 expect(r.errors).toEqual([]);
 for(const [key,value] of Object.entries({salesRevenue:125000,salesCosts:75000,profit:50000,removed:10000,gross:60000,gain:45000,net:405000,totalPayments:255000,after:11,payback:3}))expect(resolved(r,key),key).toBeCloseTo(value);
 expect(resolved(r,"roi")).toBeCloseTo(405000/255000*100);
 const reverse=solveInvestmentCore({salesRevenue:"125000",removed:"10000"},{...facts,currentCosts:50000},false,true,sf);
 expect(resolved(reverse,"solutionCloses")).toBeCloseTo(25);
 expect(resolved(reverse,"businessCostsAfter")).toBeCloseTo(40000);
 const blank=solveInvestmentCore({},facts,false,true,sf);
 expect(resolved(blank,"solutionCloses")).toBeUndefined();
 const operations=solveInvestmentCore({currentLeads:"100",currentQualified:"40",afterLeads:"150",solutionLeadQualified:"40"},facts,false,true,sf);
 expect(resolved(operations,"solutionLeads")).toBeCloseTo(50);
 expect(resolved(operations,"solutionQualified")).toBeCloseTo(20);
});

test("browser: financial headings and non-expandable result rectangles use the approved order",async({page})=>{
 await page.goto("/quantification");
 const inv=page.locator(".inv-investment");
 const headings=await inv.locator("h5").allTextContents();
 expect(headings.filter(x=>["Payments","Costs","Money saved","Money gained","Combined profit","Financial feasibility"].includes(x))).toEqual(["Payments","Costs","Money saved","Money gained","Combined profit","Financial feasibility"]);
 for(const name of ["Extra monthly profit from closes only","Operating costs removed","Extra monthly profit from closes and operating costs saved","Final extra monthly profit","Final extra profit"]){
  await expect(inv.getByLabel(name+" value",{exact:true})).toBeVisible();
  await expect(inv.getByRole("button",{name,exact:true})).toHaveCount(0);
 }
 await expect(inv.getByRole("button",{name:"Package",exact:true})).toBeVisible();
 await expect(inv.getByLabel("Months after launch",{exact:true})).toBeVisible();
 await expect(inv.getByRole("button",{name:"Maximum cash shortage",exact:true})).toBeVisible();
 await expect(inv.getByRole("button",{name:"Implementation period",exact:true})).toBeVisible();
});

test("browser: revenue, extra close costs and ROI are standalone editable results",async({page})=>{
 await page.goto("/quantification");
 const inv=page.locator(".inv-investment");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 for(const name of ["Extra monthly revenue from closes only","Extra monthly delivery costs","Return on investment (ROI)"]){
  await expect(inv.getByLabel(name+" value",{exact:true})).toBeVisible();
  await expect(inv.getByRole("button",{name,exact:true})).toHaveCount(0);
 }
 await expect(inv.getByLabel("Extra monthly closes",{exact:true})).toHaveCount(0);
 await expect(inv.getByText("Automatically calculated using Extra closes and Average delivery cost per deal.",{exact:true})).toHaveCount(0);
 await expect(inv.locator('[data-investment-quantity="roi-gain"],[data-investment-quantity="roi-investment"]')).toHaveCount(0);
 await expect(inv.getByLabel("Extra closes value",{exact:true})).toBeVisible();
 await expect(inv.getByLabel("Total payments value",{exact:true})).toBeVisible();
});

test("new conversion rates use full post-solution volumes and can improve results without additional leads",()=>{
 const sf={averageRevenue:5000,averageCost:3000,averageProfit:2000};
 const r=solveInvestmentCore({currentLeads:"1000",currentQualified:"400",currentBookings:"200",currentAttendance:"160",currentCloses:"50",afterLeads:"1000",solutionLeadQualified:"60",solutionQualifiedBooking:"50",solutionBookingAttendance:"80",solutionAttendanceClose:"31.25"},facts,false,true,sf);
 expect(r.errors).toEqual([]);
 for(const [key,value] of Object.entries({solutionLeads:0,afterQualified:600,solutionQualified:200,afterBookings:300,solutionBookings:100,afterAttendance:240,solutionAttendance:80,afterCloses:75,solutionCloses:25,salesRevenue:125000}))expect(resolved(r,key),key).toBeCloseTo(value);
 const reverse=solveInvestmentCore({afterLeads:"1000",afterQualified:"600"},facts,false,true,sf);
 expect(resolved(reverse,"solutionLeadQualified")).toBeCloseTo(60);
 const missing=solveInvestmentCore({currentQualified:"400",afterLeads:"1000"},facts,false,true,sf);
 expect(resolved(missing,"solutionQualified")).toBeUndefined();
 const conflict=solveInvestmentCore({afterLeads:"1000",afterQualified:"500",solutionLeadQualified:"60"},facts,false,true,sf);
 expect(conflict.errors.length).toBeGreaterThan(0);
});
test("browser: simplified operational panels share current quantities and reveal numeric formulas only on request",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 await now.getByLabel("Current leads",{exact:true}).fill("1000");
 await now.getByLabel("Current qualified leads",{exact:true}).fill("400");
 await inv.getByRole("button",{name:"Extra leads",exact:true}).click();
 await inv.getByLabel("Leads after solution",{exact:true}).fill("1000");
 await inv.getByRole("button",{name:"Extra qualified leads",exact:true}).click();
 await inv.getByLabel("New lead-to-qualified-lead rate",{exact:true}).fill("60");
 await expect(inv.getByLabel("Qualified leads after solution",{exact:true})).toHaveValue("600");
 await expect.poll(async()=>Number((await inv.getByLabel("Extra qualified leads value",{exact:true}).inputValue()).replaceAll(",",""))).toBe(200);
 await expect(inv.getByLabel("Current qualified leads",{exact:true})).toHaveCount(0);
 await expect(inv.getByRole("checkbox",{name:/estimate extra/i})).toHaveCount(0);
 await expect(inv.getByText("600 − 400 = 200 Leads",{exact:true})).toHaveCount(0);
 await inv.getByRole("checkbox",{name:"Show calculations",exact:true}).check();
 await expect(inv.getByText("600 − 400 = 200 Leads",{exact:true})).toBeVisible();
 await expect(inv.getByText("1,000 × 60 ÷ 100 = 600 Leads",{exact:true})).toBeVisible();
});

test("browser: the current sales process reuses the existing current closes quantity and period",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 const current=now.locator('[data-investment-quantity="target:Buyers:current"]');
 await expect(current).toHaveCount(1);
 await current.fill("50");
 await inv.getByRole("button",{name:"Extra closes",exact:true}).click();
 await inv.getByLabel("Closes after solution",{exact:true}).fill("75");
 await expect.poll(async()=>Number((await inv.getByLabel("Extra closes value",{exact:true}).inputValue()).replaceAll(",",""))).toBe(25);
 await expect(inv.getByLabel("Current closes",{exact:true})).toHaveCount(0);
 await current.fill("60");
 await expect.poll(async()=>Number((await inv.getByLabel("Extra closes value",{exact:true}).inputValue()).replaceAll(",",""))).toBe(15);
});

test("browser: target comparison is read-only, right-aligned and respects independent operating cost results",async({page})=>{
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await now.getByLabel("Total current operating costs value",{exact:true}).fill("50000");
 await inv.getByLabel("Total new operating costs value",{exact:true}).fill("40000");
 await target.getByRole("checkbox",{name:"Operating costs",exact:true}).check();
 await target.getByLabel("Target operating costs",{exact:true}).fill("45000");
 const value=inv.locator('[data-investment-quantity="businessCostsAfter"]');
 const notes=inv.locator('[data-comparison-for="businessCostsAfter"]');
 await expect(notes).toHaveCount(0);
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await expect.poll(async()=>Number((await value.inputValue()).replaceAll(",",""))).toBe(45000);
 await target.getByLabel("Target operating costs",{exact:true}).fill("35000");
 await expect.poll(async()=>Number((await value.inputValue()).replaceAll(",",""))).toBe(35000);
 await inv.getByRole("button",{name:"Solution results",exact:true}).click();
 await expect(notes).toHaveCount(0);
 await expect.poll(async()=>Number((await value.inputValue()).replaceAll(",",""))).toBe(40000);
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await target.getByRole("checkbox",{name:"Operating costs",exact:true}).uncheck();
 await expect(notes).toHaveCount(0);
});
test("browser: unknown primary comparison does not invent a solution result",async({page})=>{
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),inv=page.locator(".inv-investment");
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();
 await target.getByLabel("Target revenue",{exact:true}).fill("100000");
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await expect(inv.locator('[data-investment-quantity="salesRevenue"]').locator("xpath=ancestor::section[1]")).toHaveClass(/inv-comparison-unknown/);
 await expect(inv.getByLabel("Extra monthly revenue from closes only needed value",{exact:true})).toHaveValue("");
 await expect(inv.locator('[data-comparison-for="solutionLeads"]')).toHaveCount(0);
});

test("target-derived baseline is never promoted to a manual current business figure",()=>{
 for(const name of ["Buyers","Monthly costs","Revenue","Profit from sales"] as const){
  const a=editTarget(name,{},"target","100",undefined);
  const b=editTarget(name,a,"change","20",undefined);
  expect(targetValues(name,b,undefined).current).toBe(name==="Monthly costs"?120:80);
  expect(b.current).toBeUndefined();
  const c=editTarget(name,b,"rate","10",undefined);
  expect(c.current).toBeUndefined();
  const actual=editTarget(name,b,"current","50",undefined);
  expect(editTarget(name,actual,"target","80",50).current).toBe("50");
 }
});
test("zero baseline does not invent a target or percentage",()=>{
 const empty=targetValues("Revenue",{},0);
 expect(empty.target).toBeUndefined();
 expect(empty.change).toBeUndefined();
 const positive=targetValues("Revenue",{target:"100"},0);
 expect(positive.change).toBe(100);
 expect(positive.rate).toBeUndefined();
 expect(positive.conflict).toBe(false);
 expect(targetValues("Revenue",{target:"100",change:"90"},0).conflict).toBe(true);
});
test("target investment methods resolve reverse ROI, payback and optional net gains",()=>{
 const facts={after:11,totalPayments:255000,upfront:90000,monthlyCost:15000,averageProfit:2000,otherNetGains:5000};
 const r=solveTargetInvestment({totalProfit:"510000"},facts,true);
 expect(resolved(r,"roi")).toBeCloseTo(200);
 expect(resolved(r,"netMonthly")).toBeCloseTo(600000/11);
 const p=solveTargetInvestment({salesProfit:"50000",costReduction:"5000"},{launch:1,upfront:90000,monthlyCost:15000,averageProfit:2000,otherNetGains:5000},false);
 expect(resolved(p,"gross")).toBeCloseTo(60000);
 expect(resolved(p,"netMonthly")).toBeCloseTo(45000);
 expect(resolved(p,"deadline")).toBeCloseTo(3);
});
test("all target periods normalize to the same monthly amount",()=>{
 for(const period of ["Daily","Weekly","Monthly","Yearly"] as const){
  const entered=120000/monthlyFactor(period);
  expect(entered*monthlyFactor(period)).toBeCloseTo(120000);
 }
});
test("browser: target-only inferred closes do not populate Numbers now or expected solution results",async({page})=>{
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 await inv.getByRole("button",{name:"Extra closes",exact:true}).click();
 await inv.getByLabel("Closes after solution",{exact:true}).fill("75");
 await target.getByRole("checkbox",{name:"Closes",exact:true}).check();
 await target.getByLabel("Target closes",{exact:true}).fill("100");
 await enterRequiredChange(inv,"solutionCloses","50");
 await expect(now.locator('[data-investment-quantity="target:Buyers:current"]:visible').first()).toHaveValue("");
 await expect(inv.getByLabel("Extra closes value",{exact:true})).toHaveValue("");
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await expect(inv.locator('[data-investment-quantity="solutionCloses"]').locator("xpath=ancestor::section[1]")).toHaveClass(/inv-comparison-miss/);
 await target.getByLabel("Target closes",{exact:true}).fill("60");
 await inv.getByRole("button",{name:"Solution results",exact:true}).click();
 await expect(inv.getByLabel("Closes after solution",{exact:true})).toHaveValue("75");
 await expect(now.locator('[data-investment-quantity="target:Buyers:current"]:visible').first()).toHaveValue("");
});

test("browser: all six primary targets, periods, currency and independent solution figures",async({page})=>{
 test.setTimeout(90000);
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers"),target=page.locator(".inv-target"),inv=page.locator(".inv-investment");
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 await now.locator('[data-investment-quantity="target:Buyers:current"]:visible').first().fill("50");
 const fill=async(scope:typeof now,key:string,value:string)=>{await scope.locator('[data-investment-quantity="'+key+'"]:visible').first().fill(value);};
 await fill(now,"averageRevenue","5000");await fill(now,"averageProfit","2000");
 await fill(now,"target:Revenue:current","250000");await fill(now,"target:Profit from sales:current","100000");
 await fill(now,"target:Monthly costs:current","50000");
 await fill(inv,"otherUpfront","16500");await fill(inv,"running","15000");await fill(inv,"period","12");
 await fill(inv,"solutionCloses","25");await fill(inv,"businessCostsAfter","40000");
 for(const name of ["Revenue","Profit from sales","Operating costs","Closes","Target payback period","Target ROI"])await target.getByRole("checkbox",{name,exact:true}).check();
 const select=async(scope:typeof now,label:string,option:string)=>{await scope.getByRole("combobox",{name:label,exact:true}).click();await scope.getByRole("option",{name:option,exact:true}).click();};
 await select(target,"Revenue period","Yearly");
 await fill(target,"target:Revenue:target","4200000");await fill(target,"target:Profit from sales:target","160000");
 await fill(target,"target:Monthly costs:target","45000");await fill(target,"target:Buyers:target","70");
 await fill(target,"targetPayback","4");await fill(target,"roiTarget","200");
 const values=async()=>Promise.all(["solutionCloses","salesRevenue","profit","businessCostsAfter","gain","net","roi"].map(key=>inv.locator('[data-investment-quantity="'+key+'"]:visible').first().inputValue()));
 const originalProjection=await values();
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 const original=await values();
 const transferred=(key:string)=>inv.locator('[data-investment-quantity="'+key+'"]');
 await expect(transferred("salesRevenue")).toHaveValue("100,000");
 await expect(transferred("profit")).toHaveValue("60,000");
 await expect(transferred("businessCostsAfter")).toHaveValue("45,000");
 await expect(transferred("removed")).toHaveValue("5,000");
 await expect(transferred("payback")).toHaveValue("4");
 await expect(transferred("roi")).toHaveValue("200");
 await inv.getByLabel("Requirement source for solutionCloses",{exact:true}).selectOption("Profit from sales");
 await expect(transferred("solutionCloses")).toHaveValue("30");
 await inv.getByLabel("Requirement source for solutionCloses",{exact:true}).selectOption("Revenue");
 await expect(transferred("solutionCloses")).toHaveValue("20");
 for(const [period,amount] of [["Daily",350000*12/365],["Weekly",350000*12/52],["Monthly",350000],["Yearly",4200000]] as const){
  await select(target,"Revenue period",period);await fill(target,"target:Revenue:target",String(amount));
  expect(await values()).toEqual(original);
 }
 await select(inv,"Investment currency","USD");
 await select(inv,"Investment currency","AED");expect(await values()).toEqual(original);
 await inv.getByRole("button",{name:"Solution results",exact:true}).click();
 await expect(inv.locator(".inv-comparison-notes")).toHaveCount(0);expect(await values()).toEqual(originalProjection);
});

test("current conversion rates and actual funnel counts use one independent solver in both directions",()=>{
 const sf={averageRevenue:5000,averageCost:3000,averageProfit:2000};
 const a=solveInvestmentCore({currentLeads:"1000",currentQualified:"400",currentBookings:"200",currentAttendance:"160",currentCloses:"50"},facts,false,true,sf);
 expect(a.errors).toEqual([]);
 for(const [key,value] of Object.entries({leadQualified:40,qualifiedBooking:50,bookingAttendance:80,attendanceClose:31.25,leadClose:5,qualifiedClose:12.5,bookingClose:25}))expect(resolved(a,key),key).toBeCloseTo(value);
 const b=solveInvestmentCore({currentCloses:"50",leadQualified:"40",qualifiedBooking:"50",bookingAttendance:"80",attendanceClose:"31.25"},facts,false,true,sf);
 expect(b.errors).toEqual([]);
 expect(resolved(b,"currentLeads")).toBeCloseTo(1000);expect(resolved(b,"leadClose")).toBeCloseTo(5);
 const c=solveInvestmentCore({currentLeads:"0",currentQualified:"0"},facts,false,true,sf);
 expect(resolved(c,"leadQualified")).toBeUndefined();
 const d=solveInvestmentCore({currentLeads:"1000",currentQualified:"400",leadQualified:"50",running:"1000"},facts,false,true,sf);
 expect(d.errors.length).toBeGreaterThan(0);expect(resolved(d,"leadQualified")).toBeUndefined();
 expect(resolved(d,"monthlyCost")).toBeCloseTo(1000);
});
test("browser: supporting comparisons calculate historical rates from the current funnel",async({page})=>{
 test.setTimeout(90000);
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers"),target=page.locator(".inv-target"),inv=page.locator(".inv-investment");
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 for(const [name,value] of [["Current leads","1000"],["Current qualified leads","400"],["Current bookings","200"],["Current attendance","160"],["Current closes","50"]])await now.getByLabel(name,{exact:true}).filter({visible:true}).first().fill(value);
 await now.getByRole("button",{name:"Current conversion rates",exact:true}).click();
 await expect(now.locator('[data-investment-quantity="now:leadClose"]')).toHaveValue("5");
 await target.getByRole("checkbox",{name:"Closes",exact:true}).check();
 await target.getByLabel("Target closes",{exact:true}).fill("70");
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await expect(inv.locator('[data-investment-quantity="method:Buyers:leads"]')).toHaveValue("400");
 await inv.getByRole("button",{name:"Solution results",exact:true}).click();
 await inv.getByLabel("Extra leads value",{exact:true}).fill("300");
 await inv.getByLabel("Extra closes value",{exact:true}).fill("25");
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await expect(inv.locator('[data-investment-quantity="solutionLeads"]').locator("xpath=ancestor::section[1]")).toHaveClass(/inv-comparison-miss/);
 await expect(inv.locator('[data-investment-quantity="solutionCloses"]').locator("xpath=ancestor::section[1]")).toHaveClass(/inv-comparison-met/);
});

test("browser: Numbers now headers are visibly editable without opening and contradictions use red only",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers");
 const labels=["Average deal size","Average profit per deal","Average delivery cost per deal","Current revenue","Current profit from sales","Total current operating costs"];
 for(const label of labels){
  const button=now.getByRole("button",{name:label,exact:true});
  const input=now.getByLabel(label+" value",{exact:true});
  await expect(button).toHaveAttribute("aria-expanded","false");
  await expect(input).toBeVisible();
  await expect(input).toBeEditable();
  await expect(input).toHaveCSS("border-top-style","solid");
  await expect(input).toHaveCSS("border-top-width","1px");
 }
 const revenue=now.getByLabel("Average deal size value",{exact:true}),profit=now.getByLabel("Average profit per deal value",{exact:true}),cost=now.getByLabel("Average delivery cost per deal value",{exact:true});
 await revenue.fill("1000");await revenue.blur();
 await profit.fill("300");await profit.blur();
 await expect(cost).toHaveValue("700");
 await profit.fill("1500");await profit.blur();
 await expect(now.locator("[data-deal-profit-panel]")).toHaveClass(/inv-red/);
 await expect(profit).toHaveValue("1,500");
 await expect(now.getByRole("alert")).toHaveCount(0);
 await expect(now.getByText(/Linked historical deal figures contradict|Contradictory entries/)).toHaveCount(0);
 await profit.fill("400");await profit.blur();
 await expect(profit).toHaveValue("400");
 await expect(revenue).toHaveValue("1,000");
 await expect(cost).toHaveValue("600");
 await expect(now.locator("[data-deal-profit-panel]")).not.toHaveClass(/inv-red/);
 await now.getByRole("button",{name:"Average profit per deal",exact:true}).click();
 await expect(now.locator("[data-deal-profit-panel]").getByLabel("Average deal size",{exact:true})).toHaveCount(0);
 await expect(now.locator("[data-deal-profit-panel]").getByRole("button",{name:"Cost per deal",exact:true})).toHaveCount(0);
 await now.getByRole("button",{name:"Average delivery cost per deal",exact:true}).click();
 const costPanel=now.locator("[data-deal-cost-panel]");
 await expect(costPanel.getByRole("button",{name:"Revenue and profit",exact:true})).toHaveCount(0);
 await expect(costPanel.getByLabel("Average deal size",{exact:true})).toHaveCount(0);
 await expect(costPanel.getByLabel("Average profit per deal",{exact:true})).toHaveCount(0);
 await expect(costPanel.getByLabel("Total direct costs of closes",{exact:true})).toBeVisible();
});

test("browser: current sales calculations remain bidirectional after removing duplicate deal inputs",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 const rev=now.locator("[data-deal-revenue-panel]"),profit=now.locator("[data-deal-profit-panel]"),cost=now.locator("[data-deal-cost-panel]");
 const funnel=now.locator('[data-investment-quantity="target:Buyers:current"]:visible').first();
 const revenue=now.getByLabel("Current revenue value",{exact:true}),currentProfit=now.getByLabel("Current profit from sales value",{exact:true});
 for(const panel of [rev,profit,cost])await expect(panel.getByLabel("Current closes",{exact:true})).toHaveCount(0);
 await expect(rev.getByLabel("Total revenue from sales",{exact:true})).toHaveCount(0);
 await expect(profit.getByLabel("Total profit from sales",{exact:true})).toHaveCount(0);
 await expect(profit.getByRole("button",{name:"Current closes",exact:true})).toHaveCount(0);
 await funnel.fill("120");
 await revenue.fill("12000");await revenue.blur();
 await currentProfit.fill("4800");await currentProfit.blur();
 await expect(rev.getByLabel("Average deal size value",{exact:true})).toHaveValue("100");
 await expect(profit.getByLabel("Average profit per deal value",{exact:true})).toHaveValue("40");
 await expect(profit.getByLabel("Profit margin",{exact:true})).toHaveValue("40");
 await expect(cost.getByLabel("Average delivery cost per deal value",{exact:true})).toHaveValue("60");
 await now.getByRole("combobox",{name:"Current sales process period",exact:true}).click();
 await now.getByRole("option",{name:"Yearly",exact:true}).click();
 await expect(funnel).toHaveValue("1440");
 await expect(revenue).toHaveValue("12,000");await expect(currentProfit).toHaveValue("4,800");
 await now.getByRole("combobox",{name:"Current profit from sales period",exact:true}).click();
 await now.getByRole("option",{name:"Yearly",exact:true}).click();
 await expect(currentProfit).toHaveValue("57,600");
 await expect(profit.getByLabel("Average profit per deal value",{exact:true})).toHaveValue("40");
 await funnel.fill("1200");
 await expect(rev.getByLabel("Average deal size value",{exact:true})).toHaveValue("120");
 await expect(profit.getByLabel("Average profit per deal value",{exact:true})).toHaveValue("48");
 await funnel.fill("");
 await expect(funnel).toHaveValue("");
 await profit.getByLabel("Average profit per deal value",{exact:true}).fill("80");await profit.getByLabel("Average profit per deal value",{exact:true}).blur();
 await expect(funnel).toHaveValue("720");
 await expect(rev.getByLabel("Average deal size value",{exact:true})).toHaveValue("200");
 await currentProfit.fill("");await currentProfit.blur();
 await expect(funnel).toHaveValue("");
});

test("browser: current revenue and profit calculate from the user's exact inputs without population confirmation",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers");
 const revenue=now.getByLabel("Current revenue value",{exact:true}),profit=now.getByLabel("Current profit from sales value",{exact:true}),avg=now.getByLabel("Average deal size value",{exact:true}),avgProfit=now.getByLabel("Average profit per deal value",{exact:true}),avgCost=now.getByLabel("Average delivery cost per deal value",{exact:true});
 const value=async(field:typeof revenue)=>Number((await field.inputValue()).replaceAll(",",""));
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 const closes=now.locator('[data-investment-quantity="target:Buyers:current"]:visible').first();
 await closes.fill("232");await avg.fill("370");await avg.blur();
 await expect.poll(()=>value(revenue)).toBeCloseTo(85840,6);
 await now.getByRole("button",{name:"Average profit per deal",exact:true}).click();
 await now.getByLabel("Profit margin",{exact:true}).fill("34");
 await expect.poll(()=>value(avgProfit)).toBeCloseTo(125.8,6);
 await expect.poll(()=>value(avgCost)).toBeCloseTo(244.2,6);
 await expect.poll(()=>value(profit)).toBeCloseTo(29185.6,6);
 await now.getByRole("button",{name:"Average delivery cost per deal",exact:true}).click();
 await expect.poll(()=>value(now.getByLabel("Total direct costs of closes",{exact:true}))).toBeCloseTo(56654.4,6);
 await now.getByRole("button",{name:"Current revenue",exact:true}).click();
 const confirmation=now.getByRole("checkbox",{name:"Each buyer represents one close in the same sales population"}).first();
 await expect(confirmation).not.toBeChecked();
 await confirmation.check();
 await now.getByRole("button",{name:"Current profit from sales",exact:true}).click();
 const revenuePanel=now.locator(".inv-result").filter({has:page.getByRole("button",{name:"Current revenue",exact:true})});
 const profitPanel=now.locator(".inv-result").filter({has:page.getByRole("button",{name:"Current profit from sales",exact:true})});
 for(const panel of [revenuePanel,profitPanel]){
  await expect(panel.getByRole("checkbox",{name:"Each buyer represents one close in the same sales population"})).toBeChecked();
  await expect(panel.getByLabel("Current closes",{exact:true})).toHaveCount(0);
  await expect(panel.getByLabel("Average deal size",{exact:true})).toHaveCount(0);
  await expect(panel.getByLabel("Average profit per deal",{exact:true})).toHaveCount(0);
 }
 await expect.poll(()=>value(revenue)).toBeCloseTo(85840,6);
 await expect.poll(()=>value(profit)).toBeCloseTo(29185.6,6);
 await revenue.fill("34");await revenue.blur();
 await expect(revenue).toHaveAttribute("aria-invalid","true");
 await expect(closes).toHaveValue("232");
 await expect(now.getByText(/Min: 0\.0919/)).toHaveCount(0);
 await revenue.fill("");await revenue.blur();
 await expect.poll(()=>value(revenue)).toBeCloseTo(85840,6);
 await expect(revenue).not.toHaveAttribute("aria-invalid","true");
 await confirmation.uncheck();
 await expect.poll(()=>value(revenue)).toBeCloseTo(85840,6);
});
test("browser: current revenue reverses into the shared close count without the historical buyer checkbox",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers");
 await now.getByLabel("Average deal size value",{exact:true}).fill("370");
 await now.getByLabel("Average deal size value",{exact:true}).blur();
 await now.getByLabel("Current revenue value",{exact:true}).fill("85840");
 await now.getByLabel("Current revenue value",{exact:true}).blur();
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 await expect(now.locator('[data-investment-quantity="target:Buyers:current"]:visible').first()).toHaveValue("232");
 await now.getByRole("button",{name:"Average delivery cost per deal",exact:true}).click();
 await expect(now.locator('[data-investment-quantity="cost-closes"]')).toHaveCount(0);
 await now.getByLabel("Total direct costs of closes",{exact:true}).fill("56654.4");
 await expect(now.getByLabel("Average delivery cost per deal value",{exact:true})).toHaveValue("244.2");
});


test("operating costs retain unknown amounts and propagate partial and reverse bounds",()=>{
 const partial=solveBusinessBaseline({staffing:"7890"});
 expect(partial.errors).toEqual([]);
 expect(resolved(partial,"currentCosts")).toBeUndefined();
 expect(partial.bounds?.currentCosts?.min).toBe(7890);
 expect(partial.bounds?.currentCosts?.max).toBeUndefined();
 const more=solveBusinessBaseline({staffing:"7890",overtime:"1000",marketing:"2000"});
 expect(more.bounds?.currentCosts?.min).toBe(10890);
 expect(resolved(more,"currentCosts")).toBeUndefined();
 const complete=solveBusinessBaseline({staffing:"7890",overtime:"1000",marketing:"2000",software:"0",outsourcing:"0",otherCosts:"0"});
 expect(resolved(complete,"currentCosts")).toBe(10890);
 const reverse=solveBusinessBaseline({currentCosts:"12000",staffing:"7890"});
 for(const key of ["overtime","marketing","software","outsourcing","otherCosts"]){
  expect(reverse.bounds?.[key]?.max).toBe(4110);
  expect(resolved(reverse,key)).toBeUndefined();
 }
 const tighter=solveBusinessBaseline({currentCosts:"12000",staffing:"7890",overtime:"1000"});
 expect(tighter.bounds?.marketing?.max).toBe(3110);
 const last=solveBusinessBaseline({currentCosts:"12000",staffing:"7890",overtime:"1000",marketing:"2000",software:"0",outsourcing:"0"});
 expect(resolved(last,"otherCosts")).toBe(1110);
});
test("browser: operating cost total displays dynamic bounds even when collapsed",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers"),panel=now.locator("[data-now-costs-panel]"),head=panel.getByRole("button",{name:"Total current operating costs",exact:true}),total=panel.getByLabel("Total current operating costs value",{exact:true}),hint=panel.locator("[data-current-costs-bounds]");
 await head.click();
 await panel.getByRole("button",{name:"Cost breakdown",exact:true}).click();
 const field=(name:string)=>panel.getByLabel(name,{exact:true});
 await field("Staffing costs").fill("7890");
 await expect(total).toHaveValue("");
 await expect(hint).toHaveText("Min: 7,890");
 await head.click();
 await expect(hint).toBeVisible();
 await head.click();
 await field("Overtime costs").fill("1000");
 await field("Paid lead costs").fill("2000");
 await expect(hint).toHaveText("Min: 10,890");
 await panel.getByRole("combobox",{name:"Current costs period",exact:true}).click();
 await panel.getByRole("option",{name:"Yearly",exact:true}).click();
 await expect(hint).toHaveText("Min: 130,680");
 await panel.getByRole("combobox",{name:"Current costs period",exact:true}).click();
 await panel.getByRole("option",{name:"Monthly",exact:true}).click();
 await expect(hint).toHaveText("Min: 10,890");
 for(const name of ["Software subscription costs","Outsourcing costs","Other costs"])await field(name).fill("0");
 await expect(total).toHaveValue("10,890");
 await expect(hint).toHaveCount(0);
 for(const name of ["Overtime costs","Paid lead costs","Software subscription costs","Outsourcing costs","Other costs"])await field(name).fill("");
 await total.fill("12000");await total.blur();
 const rowHint=(name:string)=>field(name).locator("xpath=../..").locator(".q-limits");
 for(const name of ["Overtime costs","Paid lead costs","Software subscription costs","Outsourcing costs","Other costs"])await expect(rowHint(name)).toContainText("Max: 4,110");
 await field("Overtime costs").fill("1000");
 await expect(rowHint("Paid lead costs")).toContainText("Max: 3,110");
 await total.fill("5000");await total.blur();
 await expect(total).toHaveAttribute("aria-invalid","true");
 await expect(panel.getByRole("alert")).toHaveCount(0);
 await total.fill("");await total.blur();
 await expect(hint).toHaveText("Min: 8,890");
});


test("browser: feasible losses are yellow and real contradictions show collapsed bounds",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers"),panel=now.locator("[data-deal-profit-panel]");
 const avg=now.getByLabel("Average deal size value",{exact:true}),cost=now.getByLabel("Average delivery cost per deal value",{exact:true}),profit=now.getByLabel("Average profit per deal value",{exact:true});
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 await now.getByLabel("Current closes",{exact:true}).fill("2");
 await avg.fill("3628349");await avg.blur();
 await cost.fill("4546433");await cost.blur();
 await expect(profit).toHaveValue("-918,084");
 await expect(panel).toHaveClass(/inv-yellow/);
 await expect(panel).not.toHaveClass(/inv-red/);
 await expect(profit).not.toHaveAttribute("aria-invalid","true");
 await expect(panel.getByText("The business loses 918,084 AED per deal.",{exact:true})).toBeVisible();
 await expect(panel.getByRole("button",{name:"Average profit per deal",exact:true})).toHaveAttribute("aria-expanded","false");
 await expect(now.getByLabel("Current profit from sales value",{exact:true})).toHaveValue("-1,836,168");
 await expect(now.getByText("Sales generate a loss of 1,836,168 AED over this period.",{exact:true})).toBeVisible();
 await profit.fill("4000000");await profit.blur();
 await expect(panel).toHaveClass(/inv-red/);
 await expect(panel).not.toHaveClass(/inv-yellow/);
 await expect(panel.locator(".q-limits-conflict").filter({visible:true})).toContainText("Max:");
 await expect(panel.getByText(/The business loses/)).toHaveCount(0);
 await profit.fill("");await profit.blur();
 await expect(profit).toHaveValue("-918,084");
 await expect(panel).toHaveClass(/inv-yellow/);
});


test("browser: monthly running payments stay visible and the breakdown expands downwards",async({page})=>{
 await page.goto("/quantification");
 const inv=page.locator(".inv-investment");
 await inv.getByRole("button",{name:"Expand all",exact:true}).click();
 const direct=inv.getByRole("button",{name:"Direct amount",exact:true}),breakdown=inv.getByRole("button",{name:"Cost breakdown",exact:true});
 const other=inv.getByLabel("Other monthly payments",{exact:true}),running=inv.getByLabel("Monthly running payments",{exact:true});
 const high=inv.getByRole("button",{name:"High",exact:true}),low=inv.getByRole("button",{name:"Low",exact:true});
 const minutes=inv.getByLabel("Monthly AI call minutes",{exact:true}),rate=inv.getByLabel("Cost per call minute",{exact:true}),calls=inv.getByLabel("Total call costs",{exact:true});
 const before=async(a:typeof direct,b:typeof direct)=>{const first=await a.boundingBox(),second=await b.boundingBox();expect(first).not.toBeNull();expect(second).not.toBeNull();expect(first!.y).toBeLessThan(second!.y);};
 await expect(direct).toHaveAttribute("aria-pressed","true");
 await expect(minutes).toHaveCount(0);
 await expect(high).toHaveCount(0);await expect(low).toHaveCount(0);await expect(inv.locator(".inv-estimate")).toHaveCount(0);
 await before(running,direct);await before(direct,other);
 await running.fill("1234");await expect(running).toHaveValue("1234");
 await running.fill("");
 const originalY=(await breakdown.boundingBox())!.y;
 await breakdown.click();
 await expect(breakdown).toHaveAttribute("aria-pressed","true");
 await expect(running).toBeVisible();await expect(high).toHaveCount(0);await expect(low).toHaveCount(0);
 expect(Math.abs((await breakdown.boundingBox())!.y-originalY)).toBeLessThan(1);
 await before(running,breakdown);await before(breakdown,minutes);await before(calls,other);
 await expect(inv.getByLabel("Total monthly running payments",{exact:true})).toHaveCount(0);
 const lines=inv.getByLabel("Lines and platform costs",{exact:true}),leads=inv.getByLabel("Monthly leads requiring messaging and summaries",{exact:true}),perLead=inv.getByLabel("WhatsApp and summary cost per lead",{exact:true}),messages=inv.getByLabel("WhatsApp and summary costs",{exact:true});
 await expect(rate).toHaveValue("1.4");await expect(lines).toHaveValue("2850");await expect(perLead).toHaveValue("0.15");
 await expect(minutes).toHaveValue("");await expect(leads).toHaveValue("");await expect(messages).toHaveValue("");await expect(running).toHaveValue("");
 await minutes.fill("5000");await leads.fill("500");await expect(calls).toHaveValue("7000");await expect(messages).toHaveValue("75");await expect(running).toHaveValue("9925");
 await minutes.fill("100");await rate.fill("2");await lines.fill("0");await leads.fill("0");
 await expect(calls).toHaveValue("200");await expect(running).toHaveValue("200");
 await running.fill("350");await expect(running).toHaveValue("350");
 await running.fill("");await expect(running).toHaveValue("200");
 await direct.click();await expect(direct).toHaveAttribute("aria-pressed","true");
 await expect(minutes).toHaveCount(0);await before(running,direct);await before(direct,other);
 await breakdown.click();await expect(minutes).toHaveValue("100");await expect(rate).toHaveValue("2");await expect(running).toHaveValue("200");
});

test("call volume calculates forward and backward without assuming unknown values",()=>{
 const r=solveCallVolume({inboundCalls:"400",outboundAttempts:"600",answeredOutbound:"300"});
 expect(r.errors).toEqual([]);expect(resolved(r,"totalCallVolume")).toBe(1000);expect(resolved(r,"outboundAnswerRate")).toBe(50);
 const reverse=solveCallVolume({totalCallVolume:"1000",inboundCalls:"400",outboundAnswerRate:"50"});
 expect(resolved(reverse,"outboundAttempts")).toBe(600);expect(resolved(reverse,"answeredOutbound")).toBe(300);
 expect(resolved(solveCallVolume({inboundCalls:"400"}),"totalCallVolume")).toBeUndefined();
 expect(resolved(solveCallVolume({outboundAttempts:"0"}),"outboundAnswerRate")).toBeUndefined();
 expect(solveCallVolume({outboundAttempts:"100",answeredOutbound:"101"}).errors.length).toBeGreaterThan(0);
});
test("browser: Numbers now call volume uses actual call counts and keeps the sales process separate",async({page})=>{
 await page.goto("/quantification");
 const now=page.locator(".inv-numbers");
 await now.getByRole("button",{name:"Call volume",exact:true}).click();
 const field=(name:string)=>now.getByRole("spinbutton",{name,exact:true});
 await field("Monthly inbound calls").fill("400");
 await field("Monthly outbound call attempts").fill("600");
 await field("Answered outbound calls").fill("300");
 await expect(field("Total monthly call volume")).toHaveValue("1000");
 await expect(field("Outbound answer rate")).toHaveValue("50");
 await field("Monthly outbound call attempts").fill("");
 await field("Outbound answer rate").fill("");
 await field("Total monthly call volume").fill("1000");
 await expect(field("Monthly outbound call attempts")).toHaveValue("600");
 await expect(field("Outbound answer rate")).toHaveValue("50");
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 await expect(field("Current leads")).toHaveValue("");
 await field("Answered outbound calls").fill("700");
 await expect(field("Answered outbound calls")).toHaveAttribute("aria-invalid","true");
});

 test("published running reference rates are editable and do not assume client usage",()=>{
 const defaults=solveInvestmentCore({},facts,true,true,undefined,true);
 expect(resolved(defaults,"minuteCost")).toBe(1.4);expect(resolved(defaults,"lines")).toBe(2850);expect(resolved(defaults,"whatsappPerLead")).toBe(.15);
 expect(resolved(defaults,"whatsapp")).toBeUndefined();expect(resolved(defaults,"running")).toBeUndefined();
 const priced=solveInvestmentCore({minutes:"5000",messageLeads:"500"},facts,true,true,undefined,true);
 expect(resolved(priced,"callCost")).toBeCloseTo(7000);expect(resolved(priced,"whatsapp")).toBeCloseTo(75);expect(resolved(priced,"running")).toBeCloseTo(9925);
 const edited=solveInvestmentCore({minutes:"100",messageLeads:"50",minuteCost:"2",lines:"100",whatsappPerLead:".2"},facts,true,true,undefined,true);
 expect(resolved(edited,"running")).toBeCloseTo(310);
 expect(resolved(solveInvestmentCore({running:"1000"},facts,false,true,undefined,true),"running")).toBe(1000);
 expect(resolved(solveInvestmentCore({minuteCost:"",lines:"",whatsappPerLead:""},facts,true,true,undefined,true),"minuteCost")).toBeUndefined();
 });


test("target requirements use all available historical rates independently of the selected method",()=>{
 const rates={leadQualified:40,qualifiedBooking:50,bookingAttendance:80,attendanceClose:25,leadClose:4,qualifiedClose:10,bookingClose:20};
 for(const method of ["Full sales process","Leads","Qualified leads","Bookings","Attendance"]){
  const result=solveTargetSales({}, {change:10000,average:1000,rates}, "Revenue",method);
  expect(result.errors).toEqual([]);
  for(const [key,value] of Object.entries({leads:250,qualified:100,bookings:50,attendance:40,closes:10}))expect(resolved(result,key),method+" "+key).toBeCloseTo(value);
 }
 const partial=solveTargetSales({}, {change:10000,average:1000,rates:{leadClose:5,attendanceClose:25}}, "Revenue","Full sales process");
 expect(resolved(partial,"leads")).toBeCloseTo(200);expect(resolved(partial,"attendance")).toBeCloseTo(40);expect(resolved(partial,"qualified")).toBeUndefined();
 const reverse=solveTargetSales({bookings:"50"},{change:undefined,average:1000,rates},"Revenue","Leads");
 expect(resolved(reverse,"change")).toBeCloseTo(10000);expect(resolved(reverse,"leads")).toBeCloseTo(250);
 const implied=solveTargetSales({}, {change:563234,average:undefined,current:5677908,target:6241142,currentCloses:12,rates:{leadQualified:2354/5678*100,qualifiedBooking:345/2354*100,bookingAttendance:78/345*100,attendanceClose:12/78*100}}, "Revenue","Full sales process");
 expect(implied.errors).toEqual([]);expect(resolved(implied,"average")).toBeCloseTo(473159);expect(resolved(implied,"leads")).toBeCloseTo(5678*563234/5677908);
 const combined=solveTargetSales({closes:"10"},{change:undefined,average:undefined,target:60000,currentCloses:50,rates},"Revenue","Full sales process");
 expect(combined.errors).toEqual([]);expect(resolved(combined,"average")).toBeCloseTo(1000);expect(resolved(combined,"change")).toBeCloseTo(10000);
});

test("browser: target requirements transfer immediately without changing independent solution results",async({page})=>{
 test.setTimeout(90000);
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await now.getByRole("button",{name:"Current sales process",exact:true}).click();
 for(const [name,value] of [["Current leads","1000"],["Current qualified leads","400"],["Current bookings","200"],["Current attendance","160"],["Current closes","40"]])await now.getByLabel(name,{exact:true}).filter({visible:true}).first().fill(value);
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();
 await target.getByLabel("Target revenue",{exact:true}).fill("50000");await enterRequiredChange(inv,"salesRevenue","10000");
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 const stages=[["leads","solutionLeads","250","Leads"],["qualified","solutionQualified","100","Leads"],["bookings","solutionBookings","50","Bookings"],["attendance","solutionAttendance","40","Appointments"],["closes","solutionCloses","10","Closes"]] as const;
 for(const [key,,value] of stages)await expect(inv.locator('[data-investment-quantity="method:Revenue:'+key+'"]')).toHaveValue(value);
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 for(const [,key,value] of stages)await expect(inv.locator('[data-investment-quantity="'+key+'"]')).toHaveValue(value);
 await inv.getByRole("button",{name:"Method (Revenue)",exact:true}).click();
 await inv.getByRole("combobox",{name:"Revenue method",exact:true}).click();await inv.getByRole("option",{name:"Bookings",exact:true}).click();
 await expect(inv.locator('[data-investment-quantity="solutionLeads"]')).toHaveValue("250");
 await enterRequiredChange(inv,"salesRevenue","20000");
 expect(Number(await inv.locator('[data-investment-quantity="solutionCloses"]').inputValue())).toBeCloseTo(80/3,4);
 await inv.getByRole("button",{name:"Solution results",exact:true}).click();
 await expect(inv.locator("[data-target-requirement]")).toHaveCount(0);
 for(const [,key] of stages)await expect(inv.locator('[data-investment-quantity="'+key+'"]')).toHaveValue("");
 await expect(now.getByLabel("Current revenue value",{exact:true})).toHaveValue("");
});


test("historical funnel supplies target rates even if the projected scenario contradicts itself",()=>{
 const r=solveHistoricalSalesFunnel({currentLeads:"1000",currentQualified:"400",currentBookings:"200",currentAttendance:"160",currentCloses:"40",solutionCloses:"100",afterCloses:"999"},40);
 expect(r.errors).toEqual([]);expect(resolved(r,"leadClose")).toBeCloseTo(4);expect(resolved(r,"attendanceClose")).toBeCloseTo(25);
});


test("goal equations share the solver and calculate in all directions",()=>{
 expect(solveTargetGoal("Revenue",{target:"43491006"},3456463).change).toBeCloseTo(40034543);
 expect(solveTargetGoal("Revenue",{target:"12000",rate:"20"},undefined).current).toBeCloseTo(10000);
 expect(solveTargetGoal("Revenue",{change:"2000",rate:"20"},undefined).target).toBeCloseTo(12000);
 expect(solveTargetGoal("Revenue",{target:"900"},1000).conflict).toBe(true);
 expect(solveTargetGoal("Revenue",{target:"100"},0).change).toBe(100);
 expect(solveTargetGoal("Revenue",{target:"100"},0).rate).toBeUndefined();
 expect(solveTargetGoal("Monthly costs",{target:"800"},1000).change).toBe(200);
 expect(solveTargetGoal("Monthly costs",{target:"1200"},1000).conflict).toBe(true);
 const estimated=solveDealProfit({dealTotalRevenue:"3456463",averageRevenue:"34533"});
 expect(estimated.errors).toEqual([]);expect(resolved(estimated,"dealCloses")).toBeCloseTo(3456463/34533);expect(estimated.estimated.has("dealCloses")).toBe(true);
 expect(solveDealProfit({dealCloses:"1.5"}).errors.length).toBeGreaterThan(0);
});

test("browser: target bounds update without moving fields and panels toggle once",async({page})=>{
 await page.goto("/quantification");const target=page.locator(".inv-target"),now=page.locator(".inv-numbers");
 await now.getByLabel("Current revenue value",{exact:true}).fill("3456463");await now.getByLabel("Current revenue value",{exact:true}).blur();
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();await target.getByLabel("Target revenue",{exact:true}).fill("43491006");
 await expect(target.locator(".q-limits")).toContainText(["Min: > 3,456,463","Min: > 0"]);
 const current=now.getByLabel("Current revenue value",{exact:true}).locator("xpath=ancestor::section[contains(@class,'inv-result')][1]");await expect(current).toContainText("Min: 0");await expect(current).not.toContainText("Max: < 43,491,006");
 const button=now.getByRole("button",{name:"Average deal size",exact:true});await button.click();await expect(button).toHaveAttribute("aria-expanded","true");await button.click();await expect(button).toHaveAttribute("aria-expanded","false");
});


test("target stage bounds hold without individual conversion rates and equal bounds infer the missing stage",()=>{
 const facts={change:234,average:234235,rates:{leadClose:31,qualifiedClose:32,bookingClose:35}};
 const r=solveTargetSales({},facts,"Revenue","Full sales process");
 expect(r.errors).toEqual([]);expect(resolved(r,"attendance")).toBeUndefined();
 expect(r.bounds?.attendance?.min).toBeCloseTo(234/234235,12);
 expect(r.bounds?.attendance?.max).toBeCloseTo(234/234235/.35,12);
 const exact=solveTargetSales({bookings:"10",closes:"10"},{change:undefined,average:undefined,rates:{}},"Buyers","Full sales process");
 expect(exact.errors).toEqual([]);expect(resolved(exact,"attendance")).toBe(10);
});

test("browser: comparison displays shared target quantities and bounds without altering forecast or color rules",async({page})=>{
 await page.goto("/quantification");const target=page.locator(".inv-target"),now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 await now.getByLabel("Average deal size value",{exact:true}).fill("234235");await now.getByLabel("Average deal size value",{exact:true}).blur();
 await now.getByRole("button",{name:"Current conversion rates",exact:true}).click();
 for(const [k,value] of [["leadClose","31"],["qualifiedClose","32"],["bookingClose","35"]])await now.locator('[data-investment-quantity="now:'+k+'"]').fill(value);
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();await enterRequiredChange(inv,"salesRevenue","234");
 const field=(k:string)=>inv.locator('[data-investment-quantity="'+k+'"]');
 await field("solutionCloses").fill("2");await field("solutionCloses").blur();
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 expect(Number((await field("solutionCloses").inputValue()).replaceAll(",",""))).toBeCloseTo(234/234235,10);
 await expect(field("solutionCloses").locator("xpath=ancestor::section[1]")).toHaveClass(/inv-comparison-met/);
 const attendance=field("solutionAttendance");await expect(attendance).toHaveValue("");
 await expect(attendance.locator("xpath=ancestor::section[1]")).toContainText("Min: 0.000998");
 await expect(attendance.locator("xpath=ancestor::section[1]")).toContainText("Max: 0.002854");
 await attendance.fill("0.002");await attendance.blur();await expect(inv.locator('[data-investment-quantity="method:Revenue:attendance"]')).toHaveValue("0.002");
 await inv.getByRole("button",{name:"Solution results",exact:true}).click();await expect(field("solutionCloses")).toHaveValue("2");await expect(attendance).toHaveValue("");
});


test("browser: target requirements transfer without a Compare button",async({page})=>{
 await page.goto("/quantification");const target=page.locator(".inv-target"),now=page.locator(".inv-numbers"),inv=page.locator(".inv-investment");
 const field=(key:string)=>inv.locator('[data-investment-quantity="'+key+'"]');
 await now.getByLabel("Current revenue value",{exact:true}).fill("10000");await now.getByLabel("Current revenue value",{exact:true}).blur();
 await now.getByLabel("Average deal size value",{exact:true}).fill("500");await now.getByLabel("Average deal size value",{exact:true}).blur();
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();await enterRequiredChange(inv,"salesRevenue","5000");
 await field("solutionCloses").fill("15");await field("solutionCloses").blur();
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 await expect(target.getByRole("button",{name:"Compare",exact:true})).toHaveCount(0);
 await expect(field("salesRevenue")).toHaveValue("5,000");await expect(field("solutionCloses")).toHaveValue("10");
 await expect(inv.locator(".inv-comparison-notes")).toHaveCount(0);
 await field("salesRevenue").fill("6000");await field("salesRevenue").blur();await expect(inv.locator(".inv-target-result").filter({hasText:"Increase needed (Revenue)"})).toContainText("6,000");
 await inv.getByRole("button",{name:"Solution results",exact:true}).click();await expect(field("solutionCloses")).toHaveValue("15");await expect(field("salesRevenue")).toHaveValue("7,500");
});

test("original target result boxes and complete methods appear once below the corresponding requirements",async({page})=>{
 await page.goto("/quantification");
 const target=page.locator(".inv-target"),inv=page.locator(".inv-investment");
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 for(const [key,label] of [["salesRevenue","Increase needed (Revenue)"],["profit","Increase needed (Profit from sales)"],["removed","Savings needed (Operating costs)"],["solutionCloses","Increase needed (Closes)"]]){
  const block=inv.locator(".inv-result-block").filter({has:page.locator('[data-investment-quantity="'+key+'"]')});
  await expect(block.locator(":scope > .inv-moved-target > .inv-target-result")).toContainText(label);
 }
 await expect(target.locator(".inv-target-result")).toHaveCount(0);
 for(const name of ["Revenue","Profit from sales","Closes","Operating costs"]){
  const button=inv.getByRole("button",{name:"Method ("+name+")",exact:true});
  await expect(button).toHaveCount(1);await button.click();
  await expect(inv.getByRole("combobox",{name:name==="Operating costs"?"Costs method":name+" method",exact:true})).toBeVisible();
 }
 await target.getByRole("checkbox",{name:"Revenue",exact:true}).check();
 await expect(inv.locator(".inv-moved-target .inv-target-result")).toHaveCount(1);
 await expect(inv.getByRole("button",{name:"Method (Revenue)",exact:true})).toBeVisible();
 await expect(inv.getByRole("button",{name:"Method (Closes)",exact:true})).toHaveCount(0);
});


test("cash shortage is a shared numerical constraint with forward and reverse cash calculations",()=>{
 const raw={otherUpfront:"5000",running:"16650",period:"12",removed:"20000",reserve:"10000"};
 const inputs={...facts,profit:40000};
 const forward=solveInvestmentCore({...raw,cash:"100000"},inputs,false);
 expect(forward.errors).toEqual([]);
 expect(resolved(forward,"shortage")).toBeCloseTo(5150);
 const reverse=solveInvestmentCore({...raw,shortage:"5150"},inputs,false);
 expect(reverse.errors).toEqual([]);
 expect(resolved(reverse,"cash")).toBeCloseTo(100000);
 const conflict=solveInvestmentCore({...raw,cash:"100000",shortage:"6000"},inputs,false);
 expect(conflict.errors.length).toBeGreaterThan(0);
 const unknown=solveInvestmentCore(raw,inputs,false);
 expect(resolved(unknown,"shortage")).toBeUndefined();
 const none=solveInvestmentCore({...raw,cash:"200000"},inputs,false);
 expect(resolved(none,"shortage")).toBe(0);
 const loss=solveInvestmentCore({...raw,cash:"100000","cash-gain":"-1000"},inputs,false);
 expect(resolved(loss,"shortage")).toBeCloseTo(15150);
});

test("browser: payback and maximum cash shortage chevrons expand their calculation fields",async({page})=>{
 await page.goto("/quantification");
 const inv=page.locator(".inv-investment");
 const payback=inv.getByRole("button",{name:"Payback period",exact:true});
 const shortage=inv.getByRole("button",{name:"Maximum cash shortage",exact:true});
 for(const button of [payback,shortage]){
  await button.locator(".q-arrow").click();
  await expect(button).toHaveAttribute("aria-expanded","true");
  await button.locator(".q-arrow").click();
  await expect(button).toHaveAttribute("aria-expanded","false");
 }
 await shortage.locator(".q-arrow").click();
 await expect(inv.getByLabel("Available cash",{exact:true})).toBeVisible();
 await expect(inv.getByLabel("Maximum cash shortage value",{exact:true})).toBeEditable();
 await inv.getByRole("button",{name:"Target comparison",exact:true}).click();
 const target=inv.getByRole("button",{name:"Target payback period",exact:true});
 await target.locator(".q-arrow").click();
 await expect(target).toHaveAttribute("aria-expanded","true");
 await expect(inv.getByLabel("Method: Target payback period",{exact:true})).toBeVisible();
});
