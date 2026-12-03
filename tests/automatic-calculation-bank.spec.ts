import {test,expect} from "@playwright/test";
import {allBanks,problemBank,investmentBank,connectedBank,routes,minimumInputSets,closure,isolate,numericClosure,type Equation} from "../audit/automatic-calculation-bank";
import {calculationConfigs as configs,discoveryProblemId} from "../app/quantification/config";
import {registryFor} from "../app/quantification/quantity-registry";
import {solve} from "../app/quantification/solver";
import {operationalEquations,operationalPanels} from "../app/quantification/operational-data";
import {financialEquations} from "../app/quantification/financial-equations";
import {problems} from "../app/discovery/data";
test("every existing problem registry occurrence and every registered equation is represented",()=>{
 const banks=allBanks();expect(banks.length).toBe(configs.length+1);
 let quantities=0,equations=0,reverseRoutes=0,missing=0;
 for(const b of banks){
  const keys=new Set(b.quantities.map(q=>q.key));expect(keys.size,b.id).toBe(b.quantities.length);
  for(const e of b.equations)for(const key of e.keys)expect(keys.has(key),b.id+" "+e.id+" "+key).toBe(true);
  quantities+=b.quantities.length;equations+=b.equations.length;reverseRoutes+=routes(b,new Set(["registered","display-only","conditional","derived","model","comparison-only"])).length;
  missing+=b.equations.filter(e=>e.state==="display-only").length;
  if(b.id==="investment")continue;
  const r=registryFor(b.id);
  for(const [key,ref] of Object.entries(r.instances)){const q=b.quantities.find(q=>q.key===key);expect(q?.canonicalId).toBe(ref.canonicalId);expect(q?.visible).toBe(true);expect(q?.occurrences?.length).toBe(r.fields.filter(x=>x.reference.legacyKey===key).length);}
 }
 console.log("BANK_COUNTS "+JSON.stringify({problems:20,measurementScopes:configs.length,banks:banks.length,quantities,equations,reverseRoutes,displayOnly:missing}));
});
test("all nine minimal bases of a complete binary population, all measurement scopes",()=>{
 const keys=["total","affected","unaffected","affectedPct","unaffectedPct"],expected={total:100,affected:30,unaffected:70,affectedPct:30,unaffectedPct:70};
 for(const c of configs){
  const b=problemBank(c),rs=routes({...b,equations:b.equations.filter(e=>e.id.startsWith("base:")&&e.keys.every(k=>keys.includes(k)))});
  const sets=[...minimumInputSets(rs,keys,keys)];expect(sets.length,c.id).toBe(9);expect(sets.every(x=>x.length===2)).toBe(true);
  for(const xs of sets){const r=solve(c,Object.fromEntries(xs.map(k=>[k,String(expected[k as keyof typeof expected])])));expect(r.errors,c.id+xs.join(",")).toEqual([]);for(const k of keys)expect(r.values[k],c.id+" "+k).toBeCloseTo(expected[k as keyof typeof expected]);}
 }
});
test("combined base routes give four independent inputs plus unrelated duration",()=>{
 const b=problemBank(configs.find(c=>c.id==="problem-1")!),rs=routes({...b,equations:b.equations.filter(e=>e.id.startsWith("base:")&&e.state==="registered")});
 const k=["total","affected","unaffected","affectedPct","unaffectedPct","days","daily","target","difference","targetPct","months"];
 const sets=[...minimumInputSets(rs,k,k)];expect(sets.length).toBeGreaterThan(0);expect(sets.every(x=>x.length>=5)).toBe(true);expect(sets.some(x=>x.length===5)).toBe(true);
 expect(sets.every(x=>x.includes("months"))).toBe(true);
 for(const xs of sets)for(const x of xs)expect(k.every(y=>closure(xs.filter(k=>k!==x),rs).has(y))).toBe(false);
 console.log("MISSED_CALLS_BASES "+JSON.stringify({count:sets.length,minimum:Math.min(...sets.map(x=>x.length))}));
});
test("each affine-in-one-variable registered financial and operational equation can be isolated independently",()=>{
 let tested=0,skipped=0;
 for(const c of configs){
  const p=problems.find(p=>p.id===discoveryProblemId(c.id))!;
  const op=operationalEquations(operationalPanels(c,p.operationalImpacts.map(i=>i.id)));
  const rels=financialEquations(c,op).relations,b=problemBank(c);
  const equations=b.equations.filter(e=>/^op:\d+$|^fin:\d+$/.test(e.id));
  expect(equations.length).toBe(rels.length);
  for(let j=0;j<rels.length;j++){
   const e=equations[j],rel=rels[j];
   if(!e.terms){skipped++;continue;}
   for(const key of e.keys){
    // Independent polynomial evaluation, not a runtime solve result.
    // Use finite interior values to avoid zero-denominator cases.
    const facts=Object.fromEntries(e.keys.filter(k=>k!==key).map((k,i)=>[k,2+i]));
    const value=isolate(e,key,facts);if(value===undefined){skipped++;continue;}
    const actual=rel.derive(facts,key);
    expect(actual,c.id+" "+e.id+" "+key).toBeDefined();
    expect(actual!,c.id+" "+e.id+" "+key).toBeCloseTo(value,7);tested++;
   }
  }
 }
 console.log("ELEMENTARY_REVERSE_CHECKS "+JSON.stringify({tested,skipped}));
});
test("hidden delivery and profit routes and directional target isolation",()=>{
 const b=investmentBank(),r=routes(b,new Set(["registered","derived","conditional","model","comparison-only"]));
 const have=closure(["averageRevenue","averageProfit","currentCloses","solutionCloses"],r);
 for(const k of ["dealCost","salesRevenue","salesCosts","profit","@currentDelivery"])expect(have.has(k),k).toBe(true);
 const targetOnly=closure(["target:Revenue:target","target:Revenue:change"],r);
 expect(targetOnly.has("target:Revenue:current")).toBe(true);expect(targetOnly.has("currentRevenue")).toBe(false);expect(targetOnly.has("salesRevenue")).toBe(false);
 expect(r.filter(x=>x.id.startsWith("target:")).every(x=>x.output.startsWith("target:"))).toBe(true);
});

test("cross-panel bank preserves scoped identities and can generate loss estimates from existing inputs",()=>{
 const c=configs.find(c=>c.id==="problem-6")!,b=connectedBank(c),pre=c.id+"/";
 const rs=routes(b,new Set(["registered","conditional","model","derived"]));
 const inputs=[pre+"total",pre+"affectedPct",pre+"op:lost-leads:recovered",pre+"op:lost-leads:pending","leadClose","averageRevenue","averageProfit"];
 const known=closure(inputs,rs);
 for(const k of ["fin:potential-buyers","fin:potential-revenue","fin:potential-profit","fin:estimated-avoided"])expect(known.has(pre+k),k).toBe(true);
 expect(known.has("solutionCloses")).toBe(false);
 for(const c of configs){
  const b=connectedBank(c),keys=new Set(b.quantities.map(q=>q.key));
  for(const e of b.equations)for(const k of e.keys)expect(keys.has(k),e.id+" "+k).toBe(true);
 }
});

test("independent oracle solves simultaneous linear equations after substituting known rates",()=>{
 const c=configs.find(c=>c.id==="problem-6")!,b=problemBank(c),rs=b.equations.filter(e=>e.state==="registered"&&e.id.startsWith("base:"));
 const result=numericClosure({...b,equations:rs},{unaffected:80,affectedPct:20});
 expect(result.contradiction).toBe(false);expect(result.values.total).toBeCloseTo(100);expect(result.values.affected).toBeCloseTo(20);
 const synthetic={id:"simultaneous",quantities:[],notes:[],equations:[
 {id:"sum",label:"A+B=100",state:"registered" as const,condition:"",keys:["a","b"],terms:[{coefficient:1,keys:["a"]},{coefficient:1,keys:["b"]},{coefficient:-100,keys:[]}]},
 {id:"ratio",label:"A=4B",state:"registered" as const,condition:"",keys:["a","b"],terms:[{coefficient:1,keys:["a"]},{coefficient:-4,keys:["b"]}]}
 ]};
 const r=numericClosure(synthetic,{});expect(r.contradiction).toBe(false);expect(r.values.a).toBeCloseTo(80);expect(r.values.b).toBeCloseTo(20);
});
