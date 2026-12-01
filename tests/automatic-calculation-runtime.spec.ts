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
