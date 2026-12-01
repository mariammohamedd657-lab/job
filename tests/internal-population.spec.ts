import {test,expect} from "@playwright/test";
import {configs} from "../app/quantification/config";
import {solve,type Figures} from "../app/quantification/solver";
import {defaultPopulationClassification} from "../app/quantification/population-classification";
import {logicalRestrictions} from "../app/quantification/logical-restrictions";

for(const c of configs)test("internal population relationships "+c.id,()=>{
 const mode=defaultPopulationClassification(c);
 const run=(raw:Figures)=>solve(c,raw,undefined,{includeBounds:true});
 const complete=solve(c,{total:"100",affected:"30"},undefined,{populationClassification:"complete"});
 expect(complete.errors).toEqual([]);expect(complete.values.unaffected).toBe(70);
 expect(complete.values.unaffectedPct).toBe(70);
 const p=run({total:"100",affected:"30"});
 expect(p.errors).toEqual([]);
 if(mode==="complete"){expect(p.values.unaffected).toBe(70);expect(p.values.unaffectedPct).toBe(70);}
 else {
  expect(p.values.unaffected).toBeUndefined();expect(p.values.unaffectedPct).toBeUndefined();
  if(mode==="disjoint")expect(p.bounds?.unaffected.max).toBe(70);
  if(mode==="unknown")expect(p.bounds?.unaffected.max).toBe(100);
  if(mode==="unverified")expect(p.bounds?.unaffected.max).toBeUndefined();
 }
 expect(p.values.affectedPct).toBe(mode==="unverified"?undefined:30);
 const all=run({total:"100",affected:"30",unaffected:"50"});
 if(mode==="complete")expect(all.errors.length).toBeGreaterThan(0);
 else {expect(all.errors).toEqual([]);expect(all.values.unaffected).toBe(50);}
 for(const k of ["remaining","remainingPct","overlap","combined","combinedPct","overlapPct"]){
  expect(p.values[k]).toBeUndefined();expect(p.calculated[k]).toBeUndefined();expect(p.bounds?.[k]).toBeUndefined();
 }
 const zero=run({total:"0"});
 if(mode!=="unverified"){expect(zero.errors).toEqual([]);expect(zero.values.affected).toBe(0);expect(zero.values.unaffected).toBe(0);expect(zero.values.affectedPct).toBeUndefined();expect(zero.values.unaffectedPct).toBeUndefined();}
 const bad=run({total:"100",affected:"60",unaffected:"50",months:"3"});
 if(mode==="complete"||mode==="disjoint")expect(bad.errors.length).toBeGreaterThan(0);else expect(bad.errors).toEqual([]);
 expect(bad.values.months).toBe(3);
 const actual=run({total:"100",affectedPct:"30"});
 if(mode!=="unverified"){expect(actual.values.affected).toBe(30);expect(actual.estimated.has("affected")).toBe(true);}
 const rev=run({affected:"30",affectedPct:"30"});
 if(mode!=="unverified")expect(rev.values.total).toBe(100);
 const e=logicalRestrictions(c,{fields:[],relations:[]},[]);
 const integrated=solve(c,{total:"100",affected:"60",unaffected:"50"},e,{includeBounds:true});
 if(mode==="unknown"||mode==="unverified")expect(integrated.errors).toEqual([]);
});
test("internal incomplete populations do not accept hidden manual assertions",()=>{
 const c=configs.find(c=>c.id==="problem-5")!;
 const r=solve(c,{total:"100",affected:"30",remaining:"0",remainingPct:"0"},undefined,{includeBounds:true});
 expect(r.errors).toEqual([]);expect(r.values.unaffected).toBeUndefined();expect(r.bounds?.unaffected.max).toBe(70);
 const reverse=solve(c,{affected:"30",unaffected:"50",affectedPct:"30"});
 expect(reverse.errors).toEqual([]);expect(reverse.values.total).toBe(100);expect(reverse.values.unaffectedPct).toBeCloseTo(50);
 const b=solve(c,{total:"100",affectedPct:"40",unaffectedPct:"60"});
 expect(b.errors).toEqual([]);expect(b.values.affected).toBe(40);expect(b.values.unaffected).toBe(60);
 const unknown=solve(c,{affectedPct:"40"});
 expect(unknown.values.unaffectedPct).toBeUndefined();
 const overlap=solve(c,{total:"3",affected:"0",unaffected:"1"},undefined,{populationClassification:"overlapping",includeBounds:true});
 expect(overlap.errors).toEqual([]);expect(overlap.values.unaffectedPct).toBeCloseTo(100/3);
});
test("browser: locked existing population fields calculate without additional interface controls",async({page})=>{
 await page.goto("/quantification");
 await page.locator("#q-problem").click();await page.locator('#q-problem-options [data-value="problem-5"]').click();
 const q=page.locator('[data-section="Quantity"]');
 const field=(k:string)=>q.locator('input[data-quantity="'+k+'"]');
 await expect(q.locator("input[data-quantity]")).toHaveCount(5);
 await field("total").fill("100");await field("affected").fill("30");
 await expect(field("affectedPct")).toHaveValue("30");
 await expect(field("unaffected")).toHaveValue("");
 await field("unaffected").fill("50");await expect(field("unaffectedPct")).toHaveValue("50");
 await expect(page.locator(".q-errors")).toHaveCount(0);
 await expect(q.locator("select")).toHaveCount(0);
});
