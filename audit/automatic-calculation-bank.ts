import {calculationConfigs,discoveryProblemId,sectionOrder,type Config} from "../app/quantification/config";
import {problems} from "../app/discovery/data";
import {registryFor} from "../app/quantification/quantity-registry";
import {operationalPanels,operationalEquations} from "../app/quantification/operational-data";
import {financialEquations} from "../app/quantification/financial-equations";
import {operationalAlternatives,baseSupplementalRoutes,shortfallRoute} from "../app/quantification/step2-content";
import {baselineCostRoutes,solutionStages,baselineRates} from "../app/quantification/investment-equations";
import type {Relation} from "../app/quantification/solver";

export type Term={coefficient:number;keys:string[]};
export type State="registered"|"display-only"|"conditional"|"derived"|"comparison-only"|"model";
export type Equation={id:string;label:string;keys:string[];terms?:Term[];state:State;condition:string;forwardOnly?:boolean;output?:string;readOnlyInputs?:string[]};
export type Quantity={key:string;label:string;unit:string;visible:boolean;panel:string;canonicalId?:string;occurrences?:string[]};
export type Bank={id:string;quantities:Quantity[];equations:Equation[];notes:string[]};
const term=(coefficient:number,...keys:string[]):Term=>({coefficient,keys});
const sharedCondition="Same population, counting unit, reporting period, currency and evidence; alternative routes are not additive.";
const equation=(id:string,label:string,terms:Term[],state:State="registered",condition=sharedCondition):Equation=>({id,label,terms,keys:[...new Set(terms.flatMap(t=>t.keys))],state,condition});
const linear=(id:string,label:string,coeff:Record<string,number>,state:State="registered",condition=sharedCondition)=>equation(id,label,Object.entries(coeff).map(([k,v])=>term(v,k)),state,condition);
const product=(id:string,label:string,out:string,factors:string[],factor=1,state:State="registered",condition=sharedCondition)=>equation(id,label,[term(1,out),term(-factor,...factors)],state,condition);
const rule=(id:string,label:string,out:string,inputs:string[],condition:string,state:State="model"):Equation=>({id,label,keys:[out,...inputs],output:out,forwardOnly:true,state,condition});
function fromRelation(id:string,r:Relation):Equation{
 if(r.terms)return equation(id,r.label,r.terms);
 // The operational complement is a polynomial identity even where legacy
 // registration omits terms. Preserve it for simultaneous elimination.
 if(r.complement){const {population,components,rate}=r.complement;return equation(id,r.label,[...components.map(k=>term(1,k)),term(-1,population),term(.01,population,rate)]);}
 return {id,label:r.label,keys:r.keys,state:"registered",condition:sharedCondition};
}
export function problemBank(c:Config):Bank{
 const registry=registryFor(c.id);
 const quantities:Quantity[]=Object.entries(registry.instances).map(([key,ref])=>{const entries=registry.fields.filter(f=>f.reference.legacyKey===key);const original=Object.values(c.fields).flat().find(f=>f.key===key);
 return {key,label:original?.label??ref.label,unit:original?.unit??ref.unit,visible:true,panel:entries[0]?.panel??"problem",canonicalId:ref.canonicalId,occurrences:entries.map(e=>e.path)};});
 const equations:Equation[]=[];
 const add=(...e:Equation[])=>equations.push(...e);
 const scope="Only when affected and unaffected are mutually exclusive, exhaustive classifications of the same containing population. The existing engine assumes this; problem-specific scope notes may invalidate it.";
 if(c.fields.Quantity.length){
  add(linear("base:population","Total = affected + unaffected",{total:1,affected:-1,unaffected:-1},"registered",scope),
   product("base:affected-rate","Affected = total × affected percentage ÷ 100","affected",["total","affectedPct"],.01,"registered","Matching denominator and counting unit; rates undefined at zero total."),
   product("base:unaffected-rate","Unaffected = total × unaffected percentage ÷ 100","unaffected",["total","unaffectedPct"],.01,"registered","Matching denominator and counting unit; rates undefined at zero total."),
   equation("base:complement","Affected percentage + unaffected percentage = 100",[term(1,"affectedPct"),term(1,"unaffectedPct"),term(-100)],"registered",scope));
  // The alternative partial-population identity is documented, not enabled.
  add(linear("base:partial","Total = affected + unaffected + unclassified",{total:1,affected:-1,unaffected:-1,"@unclassified":-1},"conditional","Use instead of the binary identity when the classifications are disjoint but incomplete. Never assume unclassified is zero."),
   product("base:partial-rate","Unclassified = total × unclassified percentage ÷ 100","@unclassified",["total","@unclassifiedPct"],.01,"derived","Only in the incomplete-population model."),
   equation("base:partial-rates","Affected + unaffected + unclassified percentages = 100",[term(1,"affectedPct"),term(1,"unaffectedPct"),term(1,"@unclassifiedPct"),term(-100)],"derived","Only in the incomplete-population model."));
 }
 if(c.timePopulation)add(product("base:time","Hours = recorded or affected quantity × average minutes ÷ 60","hours",[c.timePopulation,"averageMinutes"],1/60));
 if(c.fields.Frequency.length)add(product("base:frequency","Affected = measurement days × affected quantity per day","affected",["days","daily"]));
 if(c.actualKey)add(linear("base:difference","Actual = target + difference",{[c.actualKey]:1,target:-1,difference:-1}),product("base:target-rate","Actual = target × percentage of target ÷ 100",c.actualKey,["target","targetPct"],.01),equation("base:combined-target","Difference = target × (percentage of target ÷ 100 − 1)",[term(1,"difference"),term(1,"target"),term(-.01,"target","targetPct")]));
 if(c.moneyPopulation)add(product("base:money","Total amount = applicable affected quantity × average amount","moneyTotal",[c.moneyPopulation,"moneyAverage"],1,"registered",c.id==="problem-22"?"Legacy route requires one matching distinct payment per affected unit; reminder events alone do not establish payment counts.":sharedCondition));
 const p=problems.find(p=>p.id===discoveryProblemId(c.id))!;
 const ops=operationalPanels(c,p.operationalImpacts.map(i=>i.id));
 const op=operationalEquations(ops);
 op.relations.forEach((r,i)=>add(fromRelation("op:"+i,r)));
 const fin=financialEquations(c,op);
 fin.relations.slice(op.relations.length).forEach((r,i)=>add(fromRelation("fin:"+i,r)));
 // These are real existing alternative-route fields, not proposed UI fields.
 for(const panel of ops)for(const a of operationalAlternatives(c,panel.id)){
  const [x,y]=a.fields.map(f=>f.key);
  const rate=panel.fields.find(f=>f.unit==="%")?.key;
  const id="alternative:"+panel.id+":"+a.id,cond=a.condition??sharedCondition;
  switch(a.id){
   case "historical-reactivation":case "historical-reviews":if(rate)add(product(id,a.reference,y,[x,rate],.01,"display-only",cond));break;
   case "appointment-population":if(rate)add(product(id,a.reference,panel.primaryKey,[x,rate],.01,"conditional",cond+" Replace the incompatible legacy denominator, do not impose both as equal."));break;
   case "slots":case "buyers":case "tasks":add(linear(id,a.reference,{[x]:1,[y]:-1,[panel.primaryKey]:-1},"display-only",cond));break;
   case "rate":case "reviews":add(product(id,a.reference,panel.primaryKey,[x,y],.01,"display-only",cond));break;
  }
 }
 if(c.id==="problem-28")add(rule("alternative:shortfall",shortfallRoute.reference,"step2:staff-shortfall",["hours","target"],shortfallRoute.condition??sharedCondition,"display-only"));
 for(const a of baseSupplementalRoutes(c,"Money"))if(a.id==="payment-population")add(product("alternative:payment",a.reference,"moneyTotal",[a.fields[0].key,"moneyAverage"],1,"conditional",(a.condition??sharedCondition)+" Replace incompatible reminder-event denominator."));
 // Two conditional identities must not be silently inferred from names.
 for(const [i,x] of registry.conditionalIdentities.entries()){
  add(linear("conditional:identity:"+i,"Conditional identity",{[x.left.slice(c.id.length+1)]:1,[x.right.slice(c.id.length+1)]:-1},"conditional",x.condition));
 }
 for(const f of fin.fields)if(!quantities.some(q=>q.key===f.key))quantities.push({key:f.key,label:f.label,unit:f.unit,visible:false,panel:"financial/internal"});
 for(const e of equations)for(const key of e.keys)if(!quantities.some(q=>q.key===key))quantities.push({key,label:key==="@unclassified"?"Unclassified remainder":key==="@unclassifiedPct"?"Unclassified percentage":key,unit:key.endsWith("Pct")?"%":"internal",visible:false,panel:"internal"});
 return {id:c.id,quantities,equations,notes:["Existing months duration is independent of measurement days.","Unknowns are not zero. Do not conflate opportunity, payment, invoice, buyer and event populations.","All applicable registered equations are included; conditional and display-only routes are not active by default."]};
}

export function investmentBank():Bank{
 const quantities:Quantity[]=[],equations:Equation[]=[];
 const q=(key:string,label:string,unit:string,panel:string,visible=true)=>{if(!quantities.some(x=>x.key===key))quantities.push({key,label,unit,panel,visible});};
 const put=(...e:Equation[])=>equations.push(...e);
 const n=(key:string,label:string,unit="AED")=>q(key,label,unit,"Numbers now");
 const i=(key:string,label:string,unit="AED",visible=true)=>q(key,label,unit,"Investment and solution",visible);
 const p=(id:string,out:string,a:string,b:string,f=1,state:State="registered",condition=sharedCondition)=>put(product(id,out+" = "+a+" × "+b,out,[a,b],f,state,condition));
 for(const [key,label,unit] of [["averageRevenue","Average deal size","AED/deal"],["averageProfit","Average profit per deal","AED/deal"],["dealCost","Average delivery cost per deal","AED/deal"],["dealMargin","Profit margin","%"],["dealCloses","Total closes","Closes"],["dealTotalRevenue","Total revenue from sales","AED"],["dealTotalProfit","Total profit from sales","AED"],["dealTotalCost","Total direct costs of closes","AED"],["dealLow","Lowest deal size","AED"],["dealHigh","Highest deal size","AED"],["currentRevenue","Current revenue","AED/month"],["currentProfit","Current profit from sales","AED/month"],["currentCosts","Total current operating costs","AED/month"]])n(key,label,unit);
 p("deal:margin","averageProfit","averageRevenue","dealMargin",.01);
 put(linear("deal:profit","Average deal size = Average profit per deal + Average delivery cost per deal",{averageRevenue:1,averageProfit:-1,dealCost:-1}));
 for(const [out,avg] of [["dealTotalRevenue","averageRevenue"],["dealTotalProfit","averageProfit"],["dealTotalCost","dealCost"]])p("deal:"+out,out,avg,"dealCloses");
 put(linear("deal:total-cost","Total revenue from sales = Total profit from sales + Total delivery costs",{dealTotalRevenue:1,dealTotalProfit:-1,dealTotalCost:-1},"derived","Same deal population; this eliminates the unknown number of closes."));
 put(rule("deal:midpoint","Estimated average deal size = (lowest + highest) ÷ 2","averageRevenue",["dealLow","dealHigh"],"Fallback estimate only; actual average takes priority. Do not reverse a midpoint into extrema."));
 const labels=["Lead-to-qualified-lead rate","Qualified-lead-to-booking rate","Booking-to-attendance rate","Attendance-to-close rate","Lead-to-close rate","Qualified-lead-to-close rate","Booking-to-close rate"];
 baselineRates.forEach((k,j)=>n(k,labels[j],"%"));
 solutionStages.forEach((s,j)=>{
  n(s.current,"Current "+s.label,s.unit);i(s.key,"Extra "+s.label,s.unit);i(s.after,s.label+" after solution",s.unit);
  put(linear("solution:"+s.key,"After solution = current + extra",{[s.after]:1,[s.current]:-1,[s.key]:-1}));
  if("rate" in s){i(s.rate,"New conversion rate to "+s.label,"%");p("solution:"+s.rate,s.after,solutionStages[j-1].after,s.rate,.01);}
 });
 for(const [out,a,r] of [["currentQualified","currentLeads","leadQualified"],["currentBookings","currentQualified","qualifiedBooking"],["currentAttendance","currentBookings","bookingAttendance"],["currentCloses","currentAttendance","attendanceClose"],["currentCloses","currentLeads","leadClose"],["currentCloses","currentQualified","qualifiedClose"],["currentCloses","currentBookings","bookingClose"]])p("now:"+r,out,a,r,.01);
 for(const [out,a,b] of [["bookingClose","bookingAttendance","attendanceClose"],["qualifiedClose","qualifiedBooking","bookingClose"],["leadClose","leadQualified","qualifiedClose"]])p("now:combined:"+out,out,a,b,.01);
 for(const [out,avg] of [["currentRevenue","averageRevenue"],["currentProfit","averageProfit"]])p("now:"+out,out,"currentCloses",avg,1,"conditional","Existing confirmation: each buyer represents one close in the same sales population.");
 q("@currentDelivery","Current delivery costs","AED/month","internal",false);
 p("now:delivery","@currentDelivery","currentCloses","dealCost",1,"derived","Matching current sales population.");
 put(linear("now:profit","Current revenue = Current profit from sales + Current delivery costs",{currentRevenue:1,currentProfit:-1,"@currentDelivery":-1},"derived","Matching current sales population."));
 const cats:Record<string,string>={staffing:"Staffing costs",overtime:"Overtime costs",marketing:"Paid lead costs",software:"Software subscription costs",outsourcing:"Outsourcing costs",otherCosts:"Other costs"};
 const avgLabels=["Average cost per paid working hour","Average cost per employee","Average cost per overtime hour","Average cost per paid lead","Average cost per subscription","Average cost per outsourced task"];
 Object.entries(cats).forEach(([k,l])=>n(k,l,"AED/month"));baselineCostRoutes.forEach((x,j)=>{n(x.quantity,x.name,"corresponding units");n(x.average,avgLabels[j],"AED/unit");p("cost:"+x.quantity,x.category,x.quantity,x.average);});
 put(linear("cost:total","Total current operating costs = complete cost breakdown",{currentCosts:1,...Object.fromEntries(Object.keys(cats).map(k=>[k,-1]))},"registered","Categories exhaustive and non-overlapping; employee and hours methods are alternatives."));
 for(const [key,label,unit,visible] of [
 ["packageFee","Package payments","AED",true],["subscription","Subscription payments","AED/month",true],["otherUpfront","Other upfront payments","AED",true],["otherMonthly","Other monthly payments","AED/month",true],["upfront","Total upfront payment","AED",true],["running","Monthly running payments","AED/month",true],["monthlyCost","Total monthly payments","AED/month",true],["period","Payment period","Months",true],["launch","Time until launch","Months",true],["after","Months after launch","Months",true],["ongoing","Total ongoing payments","AED",false],["durationDifference","Signed post-launch duration","Months",false],["totalPayments","Total payments","AED",true],["minutes","Monthly AI call minutes","Minutes/month",true],["minuteCost","Cost per call minute","AED/minute",true],["callCost","Total call costs","AED/month",true],["lines","Lines and platform costs","AED/month",true],["whatsapp","WhatsApp and summary costs","AED/month",true],["removed","Operating costs removed","AED/month",true],["businessCostsAfter","Total new operating costs","AED/month",true],["saved","Money saved after payments","AED/month",false],["costsAfter","Operating costs and payments after launch","AED/month",false],["salesRevenue","Extra monthly revenue from closes only","AED/month",true],["salesCosts","Extra monthly delivery costs","AED/month",true],["profit","Extra monthly profit from closes only","AED/month",true],["invoices","Money saved from otherwise unpaid invoices","AED/month",true],["otherLost","Other money lost","AED/month",true],["extras","Other net gains","AED/month",false],["gross","Extra monthly profit from closes and operating costs saved","AED/month",true],["gain","Final extra monthly profit","AED/month",true],["accumNet","Accumulated profit after monthly payments","AED",false],["accumGross","Accumulated profit before payments","AED",false],["net","Final extra profit","AED",true],["roi","Return on investment (ROI)","%",true],["payback","Payback period","Months",true],["paybackAfter","Recovery duration after launch","Months",false],["cash","Available cash","AED",true],["reserve","Minimum cash reserve","AED",true],["cashDifference","Signed cash shortfall","AED",false],["extraCash","Extra cash needed upfront","AED",true],["cashGain","Monthly cash gained after payments","AED/month",true],["shortage","Maximum cash shortage","AED",true],["upBudget","Upfront payment budget (optional)","AED",true],["monthlyBudget","Monthly payment budget (optional)","AED",true],["totalBudget","Total payment budget (optional)","AED",true]
 ] as [string,string,string,boolean][])i(key,label,unit,visible);
 const l=(id:string,label:string,c:Record<string,number>,state:State="registered",condition=sharedCondition)=>put(linear(id,label,c,state,condition));
 for(const [key,label,unit] of [["agents","Number of agents","Agents"],["tuning","Tuning included through month","Months"],["term","Minimum subscription term","Months"],["firstYear","First-year subscription package fees","AED"],["enterpriseConversion","Optional ownership conversion fee after month 12","AED"],["roadmap","Standard roadmap duration","Months"],["setup","Setup payment","AED"],["ownership","Price","AED"]])i(key,label,unit);
 put(rule("package:agents","Count distinct selected agents","agents",[],"Discovery selections are required configuration, not a numerical input; do not infer count from price."));
 put(equation("package:first-year","First-year subscription package fees = setup + 12 × subscription",[term(1,"firstYear"),term(-1,"setup"),term(-12,"subscription")],"model","Selected subscription package; not the independent solution payment horizon."));

 l("pay:upfront","Total upfront payment = Package payments + Other upfront payments",{upfront:1,packageFee:-1,otherUpfront:-1});
 l("pay:monthly","Total monthly payments = Subscription + Running + Other monthly payments",{monthlyCost:1,subscription:-1,running:-1,otherMonthly:-1});
 l("pay:duration","Payment period = Time until launch + signed duration",{period:1,launch:-1,durationDifference:-1});
 put(rule("pay:after","Months after launch = max(0, signed duration)","after",["durationDifference"],"Reverse determines signed duration only for positive result."));
 p("pay:ongoing","ongoing","monthlyCost","after");
 l("pay:total","Total payments = upfront + ongoing",{totalPayments:1,upfront:-1,ongoing:-1});
 p("pay:calls","callCost","minutes","minuteCost",1,"conditional","Existing cost breakdown mode.");
 l("pay:running","Monthly running payments = call costs + lines and platform + WhatsApp and summary",{running:1,callCost:-1,lines:-1,whatsapp:-1},"conditional","Existing cost breakdown mode; complete breakdown.");
 l("solution:costs","Operating costs removed = Total current operating costs − Total new operating costs",{removed:1,currentCosts:-1,businessCostsAfter:1});
 l("solution:saved","Money saved = Operating costs removed − Total monthly payments",{saved:1,removed:-1,monthlyCost:1});
 l("solution:costs-after","Costs and payments after launch = current costs − money saved",{costsAfter:1,currentCosts:-1,saved:1});
 p("solution:revenue","salesRevenue","solutionCloses","averageRevenue");
 p("solution:delivery","salesCosts","solutionCloses","dealCost");
 p("solution:profit","profit","solutionCloses","averageProfit");
 l("solution:profit-difference","Extra monthly profit from closes only = extra revenue − extra delivery costs",{profit:1,salesRevenue:-1,salesCosts:1});
 l("solution:extras","Other net gains = recovered invoice money − other money lost",{extras:1,invoices:-1,otherLost:1});
 l("solution:gain","Final extra monthly profit = Extra sales profit + money saved + other gains",{gain:1,profit:-1,saved:-1,extras:-1});
 l("solution:gross","Combined profit = Final extra monthly profit + Total monthly payments",{gross:1,gain:-1,monthlyCost:-1});
 l("solution:gross-direct","Combined profit = Extra sales profit + Operating costs removed + Other net gains",{gross:1,profit:-1,removed:-1,extras:-1},"derived");
 p("solution:accum-net","accumNet","gain","after");p("solution:accum-gross","accumGross","gross","after");
 l("solution:net","Final extra profit = accumulated net gain − upfront payment",{net:1,accumNet:-1,upfront:1});
 l("solution:net-alt","Final extra profit = accumulated gross gain − total payments",{net:1,accumGross:-1,totalPayments:1},"derived");
 p("solution:roi","net","totalPayments","roi",.01,"conditional","Total payments positive; zero denominator undefined. Existing engine registers ROI conditionally.");
 l("solution:payback-time","Payback = launch + recovery duration",{payback:1,launch:-1,paybackAfter:-1},"conditional","Positive upfront and positive final monthly gain; zero upfront separate case.");
 p("solution:payback","upfront","gain","paybackAfter",1,"conditional","Positive upfront and positive final monthly gain.");
 l("cash:difference","Cash shortfall before launch = upfront + minimum reserve − available cash",{cashDifference:1,upfront:-1,reserve:-1,cash:1});
 put(rule("cash:extra","Extra cash needed upfront = max(0, signed shortage)","extraCash",["cashDifference"],"Positive result reversible; zero gives inequality."));
 put(rule("cash:default","Cash gain defaults to final extra monthly profit","cashGain",["gain"],"Only when no independently entered cash-gain figure exists."),rule("cash:peak","Maximum cash shortage from peak timed cash requirements","shortage",["upfront","monthlyCost","after","cashGain","cash","reserve"],"Use paymentFinance timing convention; no general unique reverse."));
 for(const [key,cur,sign] of [["Revenue","currentRevenue",1],["Profit from sales","currentProfit",1],["Operating costs","currentCosts",-1],["Closes","currentCloses",1]] as const){
  const prefix="target:"+key+":",target=prefix+"target",change=prefix+"change",rate=prefix+"rate",deadline=prefix+"deadline",baseline=prefix+"current";
  q(baseline,"Current "+key.toLowerCase(),"matching unit","Target",false);q(target,"Target "+key.toLowerCase(),"matching unit","Target");q(change,sign<0?"Savings needed":"Increase needed","matching unit","Target");q(rate,sign<0?"Savings rate needed":"Increase rate needed","%","Target");q(deadline,"Deadline to reach the target","Months","Target");
  put(rule(prefix+"baseline","Independent current fact → target current value",baseline,[cur],"One-way: target-derived current values must not overwrite actuals."));
  l(prefix+"difference","Target = current ± change",{[target]:1,[baseline]:-1,[change]:-sign});
  p(prefix+"rate",change,baseline,rate,.01);
  put(equation(prefix+"combined","Target = current × (1 ± rate/100)",[term(1,target),term(-1,baseline),term(-sign*.01,baseline,rate)],"derived"));
  if(sign>0){
   const k=(x:string)=>prefix+"method:"+x;
   for(const stage of ["leads","qualified","bookings","attendance","closes"])q(k(stage),"Extra "+stage+" needed","count","Target");
   if(key==="Closes")l(prefix+"closes","Increase needed = Extra closes needed",{[change]:1,[k("closes")]:-1});
   else p(prefix+"closes",change,k("closes"),key==="Revenue"?"averageRevenue":"averageProfit",1,"conditional","Applicable average; positive target and positive average for required positive closes.");
   for(const [out,a,r] of [["qualified","leads","leadQualified"],["bookings","qualified","qualifiedBooking"],["attendance","bookings","bookingAttendance"],["closes","attendance","attendanceClose"],["closes","leads","leadClose"],["closes","qualified","qualifiedClose"],["closes","bookings","bookingClose"]])p(prefix+"method:"+r,k(out),k(a),r,.01,"conditional","Select applicable existing target method; use current rates, do not infer new solution rates.");
  }else for(const route of baselineCostRoutes){const decrease=prefix+"method:"+route.quantity;q(decrease,route.name+" decrease needed","matching units","Target");p(prefix+"method:"+route.quantity,change,decrease,route.average,1,"conditional","Selected alternative cost-reduction method, not additive.");}
  const actual=key==="Revenue"?["currentRevenue","salesRevenue"]:key==="Profit from sales"?["currentProfit","profit"]:key==="Closes"?["afterCloses"]:["businessCostsAfter"];
  q(prefix+"comparison","Target comparison difference","matching unit","Target comparison",false);
  put(rule(prefix+"compare","Read-only primary target comparison",prefix+"comparison",[target,...actual],"Normalize period and currency; lower costs are better. Never feed comparison into solution.","comparison-only"));
 }
 for(const kind of ["payback","roi"]){const prefix="target:"+kind+":",k=(x:string)=>prefix+x;
  for(const [key,label,unit] of [["goal",kind==="payback"?"Target payback period":"Target return on investment",kind==="payback"?"Months":"%"],["after","Months available","Months"],["netMonthly","Final extra monthly profit needed","AED/month"],["gross","Extra monthly profit from closes and operating costs saved needed","AED/month"],["salesProfit","Extra monthly profit from closes only needed","AED/month"],["costReduction","Operating costs removed needed","AED/month"],["closes","Extra closes needed","Closes"],["totalProfit","Final extra profit needed","AED"],["accumulated","Accumulated profit needed","AED"]])q(k(key),label,unit,"Target",kind==="roi"||!["totalProfit","accumulated"].includes(key));
  l(prefix+"gross","Required combined profit = required final monthly profit + monthly payments",{[k("gross")]:1,[k("netMonthly")]:-1,monthlyCost:-1},"conditional","Target method reads solution payment facts; no target values flow back.");
  l(prefix+"split","Required combined profit = required sales profit + required cost reduction + other net gains",{[k("gross")]:1,[k("salesProfit")]:-1,[k("costReduction")]:-1,extras:-1},"conditional","Other gains must be applicable and independent.");
  p(prefix+"sales",k("salesProfit"),k("closes"),"averageProfit",1,"conditional","Target method only.");
  if(kind==="payback"){l(prefix+"time","Target payback = launch + months available",{[k("goal")]:1,launch:-1,[k("after")]:-1},"conditional","Positive recovery duration.");p(prefix+"required","upfront",k("after"),k("netMonthly"),1,"conditional","Read-only upfront fact; target method only.");}
  else{p(prefix+"roi",k("totalProfit"),"totalPayments",k("goal"),.01,"conditional","Same investment horizon and positive payments.");p(prefix+"accumulated",k("accumulated"),k("netMonthly"),"after",1,"conditional","Target method only.");l(prefix+"net","Required total profit = accumulated − upfront",{[k("totalProfit")]:1,[k("accumulated")]:-1,upfront:1},"conditional","Target method only.");}
  q(k("comparison"),"Target comparison difference","matching unit","Target comparison",false);
  put(rule(prefix+"compare","Read-only comparison",k("comparison"),[k("goal"),kind==="payback"?"payback":"roi"],"Lower payback and higher ROI are better.","comparison-only"));
 }
 for(const e of equations)if(e.id.startsWith("target:"))e.readOnlyInputs=e.keys.filter(k=>!k.startsWith("target:"));
 return {id:"investment",quantities,equations,notes:["Canonical recurring period monthly: daily ×365/12, weekly ×52/12, yearly ÷12. AED/USD conversion uses 3.6725.","Package fees and launch roadmap are configuration facts, not general algebra. Optional charges explicitly excluded may be zero.","Target equations are independent projections, never facts about the solution. Do not allow reverse routes to write into independent current/payment inputs."]};
}

// All elementary reversible routes, plus explicit combined equations above.
// Conditions must be selected before using a route. Zero denominators and
// non-unique piecewise inverses are checked at evaluation time.
export type Route={id:string;output:string;inputs:string[];condition:string};
export function routes(bank:Bank,states:ReadonlySet<State>=new Set(["registered","derived"])):Route[]{
 const result:Route[]=[];
 for(const e of bank.equations){
  if(!states.has(e.state))continue;
  if(e.forwardOnly&&e.output){result.push({id:e.id,output:e.output,inputs:e.keys.filter(k=>k!==e.output),condition:e.condition});continue;}
  if(!e.terms)continue;
  for(const key of e.keys){
   if(e.readOnlyInputs?.includes(key))continue;
   if(e.terms.some(t=>t.keys.filter(k=>k===key).length>1))continue;
   // Every term is affine in the isolated variable. Reverse is valid only
   // when its combined coefficient is nonzero.
   result.push({id:e.id,output:key,inputs:e.keys.filter(k=>k!==key),condition:e.condition+"; nonzero coefficient of isolated quantity"});
  }
 }
 return result;
}
export function closure(inputs:Iterable<string>,rs:Route[]):Set<string>{
 const known=new Set(inputs);let changed=true;
 while(changed){changed=false;for(const r of rs)if(!known.has(r.output)&&r.inputs.every(k=>known.has(k))){known.add(r.output);changed=true;}}
 return known;
}
// Exhaustive enumeration over a supplied candidate domain. Ascending cardinality
// and superset pruning return every inclusion-minimal sufficient input set for
// the declared route graph, not just one preferred route. For large components
// call with a selected output and relevant candidate pool, rather than pretending
// a global exponential enumeration has been run.
export function* minimumInputSets(rs:Route[],candidates:string[],outputs:string[],fixed:string[]=[],maxSize=candidates.length):Generator<string[]>{
 const pool=[...new Set(candidates)].filter(k=>!fixed.includes(k)),accepted:string[][]=[];
 const required=outputs.filter(k=>!fixed.includes(k));
 const covered=(xs:string[])=>{const known=closure([...fixed,...xs],rs);return required.every(k=>known.has(k));};
 function* visit(start:number,remaining:number,chosen:string[]):Generator<string[]>{
  if(accepted.some(a=>a.every(k=>chosen.includes(k))))return;
  if(remaining===0){if(covered(chosen)){const x=[...chosen];accepted.push(x);yield x;}return;}
  for(let j=start;j<=pool.length-remaining;j++)yield* visit(j+1,remaining-1,[...chosen,pool[j]]);
 }
 for(let size=0;size<=Math.min(maxSize,pool.length);size++)yield* visit(0,size,[]);
}
export function allBanks(){return [...calculationConfigs.map(problemBank),investmentBank()];}

export function isolate(e:Equation,key:string,known:Record<string,number>):number|undefined{
 if(!e.terms||e.readOnlyInputs?.includes(key)||!e.keys.includes(key)||e.terms.some(t=>t.keys.filter(k=>k===key).length>1))return undefined;
 let a=0,b=0;
 for(const t of e.terms){let value=t.coefficient;for(const k of t.keys)if(k!==key){if(!Number.isFinite(known[k]))return undefined;value*=known[k];}if(t.keys.includes(key))a+=value;else b+=value;}
 if(a===0||!Number.isFinite(a)||!Number.isFinite(b))return undefined;
 const v=-b/a;return Number.isFinite(v)?v===0?0:v:undefined;
}

/** A single problem's full scoped graph, including explicit cross-panel facts.
 * Do not merge separate problem scopes simply because labels match. */
export function connectedBank(c:Config):Bank{
 const problem=problemBank(c),inv=investmentBank(),prefix=c.id+"/",scope=(k:string)=>prefix+k;
 const quantities=[...problem.quantities.map(q=>({...q,key:scope(q.key)})),...inv.quantities];
 const equations=[...problem.equations.map(e=>({...e,id:prefix+e.id,keys:e.keys.map(scope),terms:e.terms?.map(t=>({...t,keys:t.keys.map(scope)})),output:e.output?scope(e.output):undefined,readOnlyInputs:e.readOnlyInputs?.map(scope)})),...inv.equations];
 const has=(k:string)=>quantities.some(q=>q.key===k);
 const add=(e:Equation)=>{if(e.keys.every(has))equations.push(e);};
 const history:Record<string,string>={averageProfit:"fin:average-profit-buyer",averageRevenue:"fin:average-revenue-buyer",dealMargin:"fin:potential-margin",dealCost:"fin:average-avoided-buyer",dealTotalProfit:"fin:buyer-total-profit",dealCloses:"fin:total-buyers",dealTotalRevenue:"fin:buyer-scope-revenue"};
 for(const [a,b] of Object.entries(history)){
  add(linear("transfer:history:"+a,"Historical field shared with deal calculation",{[a]:1,[scope(b)]:-1},"conditional","Existing historical alias when the problem registry contains the field; verify buyer/deal populations and currency match. Actual alias edits share storage."));
 }
 for(const [a,b] of [["currentRevenue","fin:buyer-scope-revenue"],["currentProfit","fin:buyer-total-profit"],["currentCloses","fin:total-buyers"]]){
  add({...product("transfer:monthly:"+a,"Historical total = current monthly figure × relevant months",scope(b),[a,scope("months")],1,"conditional","Existing one-way historical monthly normalization uses problem duration in months. Valid only if historical total covers that exact measurement period; buyer/close definitions must match."),readOnlyInputs:[scope(b),scope("months")]});
 }
 for(const [a,b] of [["leadClose","leads"],["qualifiedClose","qualified"],["bookingClose","booking"],["attendanceClose","attendance"]]){
  add(linear("transfer:conversion:"+a,"Applicable historical conversion rate = current funnel rate",{[a]:1,[scope("fin:conversion:"+b)]:-1},"conditional","Not automatically linked on current main. Use only a matching historical cohort, period, and buyer/close definition."));
 }
 for(const [a,b] of [["leadCost","fin:average-paid-lead"],["hourCost","fin:average-staff-hour"],["employeeCost","fin:higher:employee-cost"],["employeeCost","fin:estimated-higher:employee-cost"]]){
  add(linear("transfer:cost:"+b,"Matching unit cost",{[a]:1,[scope(b)]:-1},"conditional","Same actual resource, cost definition, currency, arrangement and period; no label-based transfer."));
 }
 return {id:c.id+"+investment",quantities,equations,notes:[...problem.notes,...inv.notes,"Only confirmed compatible historical links may be active. No transfer of estimated losses into expected solution performance. No cross-problem summation of overlapping losses."]};
}

/** Independent numerical oracle: after substituting known figures, solve
 * simultaneous linear equations by row reduction. This is not the app solver.
 * An isolated value is returned only if its row has no free-variable terms.
 * Nonlinear equations are revisited as intermediate values become known.
 * This covers combined linear deductions that elementary route closure misses,
 * but is intentionally not a general polynomial root/uniqueness solver. */
export function numericClosure(bank:Bank,inputs:Record<string,number>,active:(e:Equation)=>boolean=e=>e.state==="registered"||e.state==="derived"){
 const values={...inputs},equations=bank.equations.filter(e=>active(e)&&e.terms&&!e.forwardOnly);
 const eligible=(e:Equation,k:string)=>!e.readOnlyInputs?.includes(k);
 const close=(a:number,b:number)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
 let contradiction=false,changed=true;
 const put=(k:string,v:number)=>{if(!Number.isFinite(v))return;if(k in values){if(!close(values[k],v))contradiction=true;}else{values[k]=v===0?0:v;changed=true;}};
 while(changed&&!contradiction){
  changed=false;
  for(const e of equations){
   const unknown=e.keys.filter(k=>!(k in values));
   if(unknown.length===1&&eligible(e,unknown[0])){const v=isolate(e,unknown[0],values);if(v!==undefined)put(unknown[0],v);}
   if(unknown.length===0){const parts=e.terms!.map(t=>t.keys.reduce((x,k)=>x*values[k],t.coefficient));if(Math.abs(parts.reduce((a,b)=>a+b,0))>1e-8*Math.max(1,...parts.map(Math.abs)))contradiction=true;}
  }
  // Keep independent and target-projection equations in separate linear systems:
  // target rows may solve target variables but must never infer actuals.
  for(const group of ["actual","target"]){
   const rows:{coeff:Record<string,number>;constant:number}[]=[];
   for(const e of equations){
    if((e.id.startsWith("target:")?"target":"actual")!==group)continue;
    const coeff:Record<string,number>={};let constant=0,linear=true;
    for(const t of e.terms!){
     let v=t.coefficient;const unknown:string[]=[];
     for(const k of t.keys){if(k in values)v*=values[k];else unknown.push(k);}
     if(v===0)continue;
     if(unknown.length>1||unknown.some(k=>!eligible(e,k))){linear=false;break;}
     if(unknown.length===0)constant+=v;else coeff[unknown[0]]=(coeff[unknown[0]]??0)+v;
    }
    if(linear)rows.push({coeff,constant});
   }
   const keys=[...new Set(rows.flatMap(r=>Object.keys(r.coeff)))],a=rows.map(r=>[...keys.map(k=>r.coeff[k]??0),-r.constant]);
   for(const row of a){const scale=Math.max(...row.slice(0,keys.length).map(Math.abs),0);if(scale>0)for(let j=0;j<row.length;j++)row[j]/=scale;}
   let pivot=0;
   for(let col=0;col<keys.length&&pivot<a.length;col++){
    let p=pivot;for(let j=pivot+1;j<a.length;j++)if(Math.abs(a[j][col])>Math.abs(a[p][col]))p=j;
    if(Math.abs(a[p][col])<=1e-10)continue;
    [a[pivot],a[p]]=[a[p],a[pivot]];const d=a[pivot][col];a[pivot]=a[pivot].map(v=>v/d);
    for(let j=0;j<a.length;j++)if(j!==pivot){const f=a[j][col];a[j]=a[j].map((v,k)=>v-f*a[pivot][k]);}
    pivot++;
   }
   for(const row of a){const nonzero=keys.map((_,i)=>i).filter(i=>Math.abs(row[i])>1e-9);if(nonzero.length===1)put(keys[nonzero[0]],row[keys.length]/row[nonzero[0]]);else if(nonzero.length===0&&!close(row[keys.length],0))contradiction=true;}
  }
 }
 return {values,contradiction};
}
