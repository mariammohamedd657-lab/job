import {test,expect} from "@playwright/test";
import {configs} from "../app/quantification/config";
import {solve,type Figures} from "../app/quantification/solver";
import {defaultPopulationClassification,eventPopulation,eventKeys} from "../app/quantification/population-classification";
import {registryFor} from "../app/quantification/quantity-registry";
import {canShare} from "../app/quantification/quantity-identity";
import {operationalPanels,operationalEquations} from "../app/quantification/operational-data";
import {logicalRestrictions} from "../app/quantification/logical-restrictions";
const config=(id:number)=>configs.find(c=>c.id==="problem-"+id)!;
const usable=(r:ReturnType<typeof solve>,key:string)=>!r.blocked.has(key)?r.values[key]:undefined;
const modes=["complete","disjoint","overlapping","unknown","unverified"] as const;
for(const c of configs)test("population classification and limits "+c.id,()=>{
 const run=(classification:string,raw:Figures)=>solve(c,{populationClassification:classification,...raw},undefined,{includeBounds:true});
 const incomplete=run("disjoint",{total:"100",affected:"30",unaffected:"50"});
 expect(incomplete.errors).toEqual([]);expect(incomplete.values.remaining).toBe(20);expect(incomplete.values.remainingPct).toBeCloseTo(20);
 expect(incomplete.values.affectedPct).toBeCloseTo(30);expect(incomplete.values.unaffectedPct).toBeCloseTo(50);
 const partial=run("disjoint",{total:"100",affected:"30"});
 expect(partial.values.unaffected).toBeUndefined();expect(partial.values.remaining).toBeUndefined();
 expect(partial.bounds?.unaffected.max).toBe(70);expect(partial.bounds?.remaining.max).toBe(70);expect(partial.bounds?.unaffectedPct.max).toBeCloseTo(70);
 const full=run("complete",{total:"100",affected:"30"});
 expect(full.values.unaffected).toBe(70);expect(full.values.unaffectedPct).toBeCloseTo(70);
 const wrong=run("complete",{total:"100",affected:"30",unaffected:"50",months:"3"});
 expect(wrong.errors.length).toBeGreaterThan(0);expect(wrong.values.affected).toBe(30);expect(wrong.values.unaffected).toBe(50);expect(wrong.values.months).toBe(3);
 const disjoint=run("disjoint",{total:"100",affected:"60",unaffected:"50"});
 expect(disjoint.errors.length).toBeGreaterThan(0);
 const unknown=run("unknown",{total:"100",affected:"60",unaffected:"50"});
 expect(unknown.errors).toEqual([]);expect(unknown.values.remaining).toBeUndefined();expect(unknown.values.affectedPct).toBeCloseTo(60);
 const overlap=run("overlapping",{total:"100",affected:"60",unaffected:"50"});
 expect(overlap.errors).toEqual([]);expect(overlap.values.overlap).toBeUndefined();expect(overlap.bounds?.overlap.min).toBe(10);expect(overlap.bounds?.overlap.max).toBe(50);
 const resolved=run("overlapping",{total:"100",affected:"60",unaffected:"50",overlap:"20"});
 expect(resolved.errors).toEqual([]);expect(resolved.values.combined).toBe(90);expect(resolved.values.remaining).toBe(10);expect(resolved.values.combinedPct).toBeCloseTo(90);
 const backwards=run("overlapping",{total:"100",affected:"60",unaffected:"50",remaining:"10"});
 expect(backwards.errors).toEqual([]);expect(backwards.values.overlap).toBe(20);
 const unmatched=run("unverified",{total:"10",affected:"30"});
 expect(unmatched.errors).toEqual([]);expect(unmatched.values.affectedPct).toBeUndefined();expect(unmatched.values.unaffected).toBeUndefined();
 for(const mode of modes.filter(x=>x!=="unverified")){
  const zero=run(mode,{total:"0"});
  expect(zero.errors).toEqual([]);expect(zero.values.affected).toBe(0);expect(zero.values.unaffected).toBe(0);expect(zero.values.affectedPct).toBeUndefined();expect(zero.values.unaffectedPct).toBeUndefined();
  if(mode==="disjoint"||mode==="overlapping"){expect(zero.values.remaining).toBe(0);expect(zero.values.remainingPct).toBeUndefined();}
  const invalid=run(mode,{total:"0",affectedPct:"40",months:"3"});
  expect(invalid.errors.length).toBeGreaterThan(0);expect(invalid.values.months).toBe(3);
 }
 const exact=solve(c,{populationClassification:"disjoint",total:"10",affectedPct:"15"},undefined,{exactInputs:new Set(["affectedPct"])});
 expect(exact.errors.length).toBeGreaterThan(0);
 const estimated=run("disjoint",{total:"10",affectedPct:"15"});
 expect(estimated.errors).toEqual([]);expect(estimated.values.affected).toBeCloseTo(1.5);expect(estimated.estimated.has("affected")).toBe(true);
});
// Independent linear-rank oracle for all subsets of a positive interior
// disjoint population. A ratio is identified if its defining linear equality
// is implied even when the absolute population size remains unknown.
function rank(input:number[][]):number{
 const a=input.map(row=>[...row]);let r=0;
 for(let col=0;col<4&&r<a.length;col++){
  const p=a.findIndex((row,i)=>i>=r&&Math.abs(row[col])>1e-9);if(p<0)continue;
  [a[r],a[p]]=[a[p],a[r]];const q=a[r][col];a[r]=a[r].map(v=>v/q);
  for(let i=0;i<a.length;i++)if(i!==r){const v=a[i][col];a[i]=a[i].map((x,j)=>x-v*a[r][j]);}
  r++;
 }return r;
}
const countKeys=["total","affected","unaffected","remaining"],rateKeys=["affectedPct","unaffectedPct","remainingPct"],keys=[...countKeys,...rateKeys];
const row=(i:number)=>Array.from({length:4},(_,j)=>i===j?1:0);
for(const c of configs)test("every incomplete population input subset "+c.id,()=>{
 test.setTimeout(60000);
 const values=[100,30,50,20,30,50,20];
 const constraints=[...countKeys.map((_,i)=>row(i)),...rateKeys.map((_,i)=>row(i+1).map((v,j)=>v-(j===0?values[i+4]/100:0)))];
 for(let mask=0;mask<1<<keys.length;mask++){
  const given:Figures={populationClassification:"disjoint"};const a=[[1,-1,-1,-1]];
  keys.forEach((key,i)=>{if(mask&(1<<i)){given[key]=String(values[i]);a.push(constraints[i]);}});
  const r=solve(c,given),base=rank(a);
  expect(r.errors,c.id+" "+JSON.stringify(given)).toEqual([]);
  keys.forEach((key,i)=>{const expected=rank([...a,constraints[i]])===base?values[i]:undefined;
   if(expected===undefined)expect(usable(r,key),c.id+" "+JSON.stringify(given)+" "+key).toBeUndefined();
   else expect(usable(r,key),c.id+" "+JSON.stringify(given)+" "+key).toBeCloseTo(expected,8);
  });
 }
});
test("distinct appointment and reminder event rates, separate scope and reversible counts",()=>{
 for(const id of [3,12,15,22]){
  const c=config(id),k=eventKeys(eventPopulation(c));
  const raw={total:"3",affected:"2",unaffected:"1",[k.total]:"6",[k.affected]:"3",[k.unaffected]:"3"};
  const r=solve(c,raw);expect(r.errors).toEqual([]);expect(r.values.affectedPct).toBeCloseTo(200/3);expect(r.values[k.affectedPct]).toBeCloseTo(50);expect(r.values[k.remaining]).toBe(0);
  const reverse=solve(c,{[k.total]:"6",[k.affectedPct]:"50",[k.remaining]:"0"});
  expect(reverse.errors).toEqual([]);expect(reverse.values[k.affected]).toBe(3);expect(reverse.values[k.unaffected]).toBe(3);expect(reverse.values.affected).toBeUndefined();
  expect(canShare(registryFor(c.id).instances.affected,registryFor(c.id).instances[k.affected])).toBe(false);
 }
});
test("recording and outcome union uses distinct calls without double counting",()=>{
 const c=config(25);const r=solve(c,{total:"100",missingRecordings:"30",missingOutcomes:"40",missingBoth:"10"});
 expect(r.errors).toEqual([]);expect(r.values.affected).toBe(60);expect(r.values.unaffected).toBe(40);expect(r.values.affectedPct).toBeCloseTo(60);
 const reverse=solve(c,{affected:"60",missingRecordings:"30",missingOutcomes:"40"});expect(reverse.values.missingBoth).toBe(10);
 const under=solve(c,{total:"100",missingRecordings:"60",missingOutcomes:"50"},undefined,{includeBounds:true});expect(under.errors).toEqual([]);expect(under.bounds?.missingBoth.min).toBe(10);
 const bad=solve(c,{missingRecordings:"10",missingBoth:"20",months:"3"});expect(bad.errors.length).toBeGreaterThan(0);expect(bad.values.months).toBe(3);
});
test("incomplete business populations default to remaining rather than inventing a complement",()=>{
 for(const id of [3,5,7,10,12,14,15,18,20,21,22,23,26,27]){
  const c=config(id);expect(defaultPopulationClassification(c)).toBe("disjoint");
  const r=solve(c,{total:"100",affected:"30"});expect(r.values.unaffected).toBeUndefined();expect(r.values.remaining).toBeUndefined();
 }
});
test("overlapping populations remain valid when operational and financial field restrictions are assembled",()=>{
 const c=config(5),panels=operationalPanels(c,["negative-operational-lost-leads"]);
 const r=solve(c,{populationClassification:"overlapping",total:"100",affected:"60",unaffected:"50",overlap:"20"},logicalRestrictions(c,operationalEquations(panels),["negative-operational-lost-leads"]));
 expect(r.errors).toEqual([]);expect(r.values.combined).toBe(90);
});
test("browser: classification changes recompute without losing manual figures or mixing problem scopes",async({page})=>{
 await page.goto("/quantification");
 const choose=async(id:number)=>{await page.locator("#q-problem").click();await page.locator('#q-problem-options [data-value="problem-'+id+'"]').click();};
 await choose(5);const q=page.locator('[data-section="Quantity"]');
 const field=(k:string)=>q.locator('input[data-quantity="'+k+'"]');
 const mode=q.getByLabel("Population classification",{exact:true});
 await expect(mode).toHaveValue("disjoint");
 await field("total").fill("100");await field("affected").fill("30");await field("unaffected").fill("50");
 await expect(field("remaining")).toHaveValue("20");await expect(field("remainingPct")).toHaveValue("20");
 await mode.selectOption("complete");await expect(page.locator(".q-errors")).toBeVisible();await expect(field("unaffected")).toHaveValue("50");
 await mode.selectOption("disjoint");await expect(page.locator(".q-errors")).toHaveCount(0);await expect(field("remaining")).toHaveValue("20");
 await choose(12);await field("total").fill("3");await field("affected").fill("2");await field("unaffected").fill("1");
 await q.getByText("Appointment reminder events",{exact:true}).click();
 await field("reminder:total").fill("6");await field("reminder:affected").fill("3");await field("reminder:unaffected").fill("3");
 await expect(field("affectedPct")).toHaveValue("66.66666667");await expect(field("reminder:affectedPct")).toHaveValue("50");
 await choose(5);await expect(field("remaining")).toHaveValue("20");
});

test("independent exact-count bounds for incomplete and overlapping populations",()=>{
 test.setTimeout(120000);
 const c=config(5);
 for(const mode of ["disjoint","overlapping"] as const){
  const fields=mode==="disjoint"?["affected","unaffected","remaining"]:["affected","unaffected","overlap","combined","remaining"];
  for(let total=0;total<=4;total++){
   const models:number[][]=[];
   for(let a=0;a<=total;a++)for(let u=0;u<=total;u++){
    if(mode==="disjoint"){
     if(a+u<=total)models.push([a,u,total-a-u]);
    }else for(let o=Math.max(0,a+u-total);o<=Math.min(a,u);o++)models.push([a,u,o,a+u-o,total-a-u+o]);
   }
   for(let mask=0;mask<1<<fields.length;mask++){
    const groups=new Map<string,number[][]>();
    for(const model of models){const key=model.filter((_,i)=>mask&(1<<i)).join(",");const rows=groups.get(key)??[];rows.push(model);groups.set(key,rows);}
    for(const rows of groups.values()){
     const raw:Figures={populationClassification:mode,total:String(total)};
     fields.forEach((k,i)=>{if(mask&(1<<i))raw[k]=String(rows[0][i]);});
     const result=solve(c,raw,undefined,{includeBounds:true});
     const label=JSON.stringify(raw);
     expect(result.errors,label).toEqual([]);
     for(const [i,key] of fields.entries()){
      const lo=Math.min(...rows.map(row=>row[i])),hi=Math.max(...rows.map(row=>row[i]));
      expect(result.bounds?.[key]?.min,label+" "+key+" minimum").toBe(lo);
      expect(result.bounds?.[key]?.max,label+" "+key+" maximum").toBe(hi);
      expect(usable(result,key),label+" "+key+" value").toBe(lo===hi?lo:undefined);
     }
    }
   }
  }
 }
});
