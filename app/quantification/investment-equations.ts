import type {Config} from "./config";
import {solve,product,type AdditionalEquations,type Relation,type Figures,type Result} from "./solver";
import {postLaunchCashPeak,type Num,type Values} from "./investment-model";

// The same solver used by Problem quantification. Use a separate scenario
// scope: hypothetical results must not write into historical problem data.
const config:Config={id:"investment",name:"Investment and solution",category:"Investment",fields:{Quantity:[],Time:[],Frequency:[],Comparison:[],Money:[]},example:{},reference:"prior-discussion"};
const close=(a:number,b:number)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
export const resolved=(r:Result,key:string):Num=>!r.blocked.has(key)&&Number.isFinite(r.values[key])?r.values[key]:undefined;
const linear=(label:string,coefficients:Record<string,number>):Relation=>{
 const keys=Object.keys(coefficients);
 return {keys,label,terms:keys.map(key=>({coefficient:coefficients[key],keys:[key]})),
  derive:(v,key)=>-keys.filter(k=>k!==key).reduce((sum,k)=>sum+coefficients[k]*v[k],0)/coefficients[key],
  valid:v=>{const terms=keys.map(k=>coefficients[k]*v[k]);return Math.abs(terms.reduce((sum,n)=>sum+n,0))<=1e-8*Math.max(1,...terms.map(Math.abs));}};
};
const positive=(result:string,difference:string,label:string):Relation=>({keys:[result,difference],label,
 derive:(v,key)=>key===result?Math.max(0,v[difference]):v[result]>0?v[result]:undefined,
 valid:v=>close(v[result],Math.max(0,v[difference]))});
const p=(a:string,b:string,c:string,f=1)=>product(a,b,c,f,a+" = "+b+" × "+c+(f===.01?" ÷ 100":""));
type GraphOptions={estimatedKeys?:string[];labels?:Record<string,string>;actualIntegerKeys?:string[];signed?:string[];rates?:string[];unboundedRates?:string[];positiveParts?:{result:string;difference:string}[];denominators?:{rate:string;denominator:string}[];subsets?:{population:string;member:string;label:string}[];extraFields?:string[];bounds?:boolean};
function graph(raw:Values,facts:Record<string,Num>,relations:Relation[],options:GraphOptions={}):Result{
 const keys=new Set([...relations.flatMap(r=>r.keys),...Object.keys(facts),...(options.extraFields??[])]);
 const figures:Figures={};
 for(const key of keys){if(raw[key]?.trim())figures[key]=raw[key];if(facts[key]!==undefined)figures[key]=String(facts[key]);}
 const additional:AdditionalEquations={
  fields:[...keys].map(key=>({key,label:options.labels?.[key]??key,unit:options.rates?.includes(key)||options.unboundedRates?.includes(key)?"%":"Units"})),
  relations,estimatedKeys:options.estimatedKeys,signedKeys:options.signed,unboundedRateKeys:options.unboundedRates,integerKeys:options.actualIntegerKeys,actualIntegerKeys:options.actualIntegerKeys,
  positiveParts:options.positiveParts,undefinedRates:options.denominators,
  populationLinks:options.subsets?.map(x=>({...x,kind:"subset" as const})),
  inferZeros:v=>relations.flatMap(r=>{
   if(r.terms?.length!==2)return [];
   const output=r.terms.find(t=>t.keys.length===1&&t.coefficient===1);
   const factors=r.terms.find(t=>t.keys.length===2&&t.coefficient<0);
   const zero=factors?.keys.find(k=>v[k]===0);
   return output&&zero?[{target:output.keys[0],dependencies:[zero],label:"A known product factor is zero"}]:[];
  })
 };
 return solve(config,figures,additional,{includeBounds:options.bounds??Object.keys(figures).length>0});
}

// The profit and revenue panels use one graph and one set of inputs.
export function solveDealProfit(raw:Values,facts:Record<string,Num>={},normalizedCount=false):Result{
 const relations=[
  product("averageProfit","averageRevenue","dealMargin",.01,"Average profit per deal = average revenue per deal × profit margin ÷ 100"),
  linear("Average profit per deal = average revenue per deal − average direct cost per deal",{averageProfit:1,averageRevenue:-1,dealCost:1}),
  product("dealTotalProfit","averageProfit","dealCloses",1,"Total profit from sales = average profit per deal × current closes"),
  product("dealTotalRevenue","averageRevenue","dealCloses",1,"Total revenue from sales = average revenue per deal × current closes"),
  product("dealTotalCost","dealCost","dealCloses",1,"Total direct costs of closes = average direct cost per deal × current closes"),
  linear("Total revenue from sales = total contribution profit + total direct costs",{dealTotalRevenue:1,dealTotalProfit:-1,dealTotalCost:-1}),
  p("dealTotalProfit","dealTotalRevenue","dealMargin",.01)
 ];
 const opts:GraphOptions={
  labels:{averageProfit:"Average profit per deal",averageRevenue:"Average revenue per deal",dealMargin:"Profit margin",dealCost:"Average direct cost per deal",dealTotalProfit:"Total profit from sales",dealCloses:"Current closes",dealTotalRevenue:"Total revenue from sales",dealTotalCost:"Total direct costs of closes",dealLow:"Lowest deal size",dealHigh:"Highest deal size"},
  signed:["averageProfit","dealMargin","dealTotalProfit"],rates:["dealMargin"],
  actualIntegerKeys:!normalizedCount&&raw.dealCloses?.trim()?["dealCloses"]:[],denominators:[{rate:"dealMargin",denominator:"averageRevenue"}],
  extraFields:["dealLow","dealHigh","dealTotalRevenue","dealTotalProfit","dealTotalCost","dealCloses"],
  subsets:[{population:"dealHigh",member:"dealLow",label:"Lowest deal size cannot exceed highest deal size"},{population:"averageRevenue",member:"dealLow",label:"Average revenue cannot be below the lowest deal size"},{population:"dealHigh",member:"averageRevenue",label:"Average revenue cannot exceed the highest deal size"}]
 };
 const actual=graph(raw,facts,relations,opts);
 const inferredCloses=resolved(actual,"dealCloses");
 if(inferredCloses!==undefined&&!Number.isInteger(inferredCloses))actual.estimated.add("dealCloses");
 // The midpoint is a fallback estimate, not an identity between real deal
 // extrema and the actual average. Never force actual historical counts to
 // match an approximate average. The real historical route takes priority.
 const low=resolved(actual,"dealLow"),high=resolved(actual,"dealHigh");
 if(actual.errors.length||resolved(actual,"averageRevenue")!==undefined||low===undefined||high===undefined)return actual;
 const noCount=resolved(actual,"dealCloses")===undefined;
 const estimateRelations=noCount&&(resolved(actual,"dealTotalRevenue")!==undefined||resolved(actual,"dealTotalProfit")!==undefined||resolved(actual,"dealTotalCost")!==undefined)?relations.filter(r=>!r.keys.includes("dealCloses")):relations;
 return graph(raw,facts,[...estimateRelations,linear("Estimated average revenue per deal = midpoint of deal size range",{averageRevenue:2,dealLow:-1,dealHigh:-1})],{...opts,estimatedKeys:["averageRevenue"]});
}

export function solveInvestmentExpected(raw:Values,pool:Num,conversion:Num,averageProfit:Num){
 const input:Values={expectedRate:raw.expectedRate??"",expectedRecovered:raw.expectedRecovered??"",expectedBuyers:raw.expectedBuyers??"",expectedProfit:raw.expectedProfit??""};
 const r=graph(input,{pool,conversion,averageProfit},[
  p("expectedRecovered","pool","expectedRate",.01),p("expectedBuyers","expectedRecovered","conversion",.01),p("expectedProfit","expectedBuyers","averageProfit")
 ],{signed:["averageProfit","expectedProfit"],rates:["expectedRate","conversion"],subsets:[{population:"pool",member:"expectedRecovered",label:"Recovered opportunities cannot exceed lost opportunities"}]});
 return {pool:resolved(r,"pool"),conversion:resolved(r,"conversion"),averageProfit:resolved(r,"averageProfit"),rate:resolved(r,"expectedRate"),recovered:resolved(r,"expectedRecovered"),buyers:resolved(r,"expectedBuyers"),profit:resolved(r,"expectedProfit"),errors:r.errors,result:r};
}

export function solveInvestmentPayback(raw:Values,facts:{upfront:Num;monthlyCost:Num;launch:Num;deadline:Num}){
 const r=graph(raw,facts,[
  linear("Target payback period = launch delay + recovery duration",{deadline:1,launch:-1,recoveryDuration:-1}),
  p("upfront","recoveryDuration","requiredNet"),
  linear("Required gain before payments = required gain after payments + monthly payments",{requiredGross:1,requiredNet:-1,monthlyCost:-1})
 ]);
 return {deadline:resolved(r,"deadline"),after:resolved(r,"recoveryDuration"),netNeeded:resolved(r,"requiredNet"),gainNeeded:resolved(r,"requiredGross"),conflict:r.errors.length>0,result:r};
}

type CoreFacts={packageFee:Num;subscription:Num;launch:Num;period:Num;profit:Num;currentCosts:Num;invoices:Num;otherLost:Num};
export const solutionStages=[
 {key:"solutionLeads",current:"currentLeads",after:"afterLeads",label:"leads",unit:"Leads"},
 {key:"solutionQualified",current:"currentQualified",after:"afterQualified",label:"qualified leads",unit:"Leads",rate:"solutionLeadQualified"},
 {key:"solutionBookings",current:"currentBookings",after:"afterBookings",label:"bookings",unit:"Bookings",rate:"solutionQualifiedBooking"},
 {key:"solutionAttendance",current:"currentAttendance",after:"afterAttendance",label:"attendance",unit:"Appointments",rate:"solutionBookingAttendance"},
 {key:"solutionCloses",current:"currentCloses",after:"afterCloses",label:"closes",unit:"Closes",rate:"solutionAttendanceClose"}
] as const;
// Rates and counts refer to the same monthly sales funnel. These are
// independent of targets and use the same solver as the solution quantities.
const currentRateEdges=[
 ["currentQualified","currentLeads","leadQualified"],
 ["currentBookings","currentQualified","qualifiedBooking"],
 ["currentAttendance","currentBookings","bookingAttendance"],
 ["currentCloses","currentAttendance","attendanceClose"],
 ["currentCloses","currentLeads","leadClose"],
 ["currentCloses","currentQualified","qualifiedClose"],
 ["currentCloses","currentBookings","bookingClose"]
] as const;
// Historical conversion rates are solved independently of projections.
// A contradictory projected scenario must not erase valid target inputs.
export function solveHistoricalSalesFunnel(raw:Values,currentCloses:Num){
 const relations=currentRateEdges.map(([downstream,upstream,rate])=>p(downstream,upstream,rate,.01));
 relations.push(p("bookingClose","bookingAttendance","attendanceClose",.01),p("qualifiedClose","qualifiedBooking","bookingClose",.01),p("leadClose","leadQualified","qualifiedClose",.01));
 const result=graph(raw,{currentCloses},relations,{rates:currentRateEdges.map(edge=>edge[2]),denominators:currentRateEdges.map(([,denominator,rate])=>({denominator,rate})),subsets:solutionStages.slice(1).map((stage,i)=>({population:solutionStages[i].current,member:stage.current,label:"Current "+stage.label+" cannot exceed current "+solutionStages[i].label})),bounds:true});
 for(const stage of solutionStages){const value=resolved(result,stage.current);if(value!==undefined&&!Number.isInteger(value))result.estimated.add(stage.current);}
 return result;
}
export type SolutionFacts={averageRevenue:Num;averageCost:Num;averageProfit:Num;currentCloses?:Num};
export const runningReferenceRates={minuteCost:"1.40",lines:"2850",whatsappPerLead:"0.15"} as const;
export function solveInvestmentCore(raw:Values,facts:CoreFacts,breakdown:boolean,withBounds=true,solution?:SolutionFacts,useReferenceRates=false){
 const equations:Relation[]=[
  linear("Total upfront payment = package payments + other upfront payments",{upfront:1,packageFee:-1,otherUpfront:-1}),
  linear("Total monthly payments = subscription + running + other payments",{monthlyCost:1,subscription:-1,running:-1,otherMonthly:-1}),
  linear("Payment period = launch delay + signed post-launch duration",{period:1,launch:-1,durationDifference:-1}),
  positive("after","durationDifference","Time after launch = max(0, payment period − launch delay)"),
  p("ongoing","monthlyCost","after"),
  linear("Total payments = upfront + ongoing payments",{totalPayments:1,upfront:-1,ongoing:-1}),
  linear("Money saved = costs removed − monthly payments",{saved:1,removed:-1,monthlyCost:1}),
  linear("Costs and payments after launch = current costs − money saved",{costsAfter:1,currentCosts:-1,saved:1}),
  linear("Other gains = recovered invoice money − other money lost",{extras:1,invoices:-1,otherLost:1}),
  linear("Gain after payments = extra sales profit + money saved + other gains",{gain:1,profit:-1,saved:-1,extras:-1}),
  linear("Gain before payments = gain after payments + monthly payments",{gross:1,gain:-1,monthlyCost:-1}),
  p("accumNet","gain","after"),p("accumGross","gross","after"),
  linear("Total gain after payments = accumulated net gain − upfront payments",{net:1,accumNet:-1,upfront:1}),
  linear("Cash shortfall before launch = upfront + minimum reserve − available cash",{cashDifference:1,upfront:-1,reserve:-1,cash:1}),
  positive("extraCash","cashDifference","Extra cash needed upfront = positive cash shortfall"),
  linear("Peak cash requirement = upfront payment + post-launch peak",{cashPeak:1,upfront:-1,postLaunchPeak:-1}),
  linear("Cash shortage before applying zero floor = peak requirement + reserve − cash available",{shortageDifference:1,cashPeak:-1,reserve:-1,cash:1}),
  positive("shortage","shortageDifference","Maximum cash shortage = positive peak cash shortfall"),
  {keys:["postLaunchPeak","monthlyCost","after","cash-gain"],label:"Post-launch cash peak under start-of-month payments and end-of-month gains",derive:(v,key)=>key==="postLaunchPeak"?postLaunchCashPeak(v.monthlyCost,v.after,v["cash-gain"]):undefined,valid:v=>{const peak=postLaunchCashPeak(v.monthlyCost,v.after,v["cash-gain"]);return peak!==undefined&&close(v.postLaunchPeak,peak);}}
 ];
 if(solution){
  equations.push(
   linear("Current monthly costs removed = total current costs − monthly costs after solution",{removed:1,currentCosts:-1,businessCostsAfter:1}),
   p("salesRevenue","solutionCloses","averageRevenue"),
   p("salesCosts","solutionCloses","averageCost"),
   linear("Extra monthly profit from extra closes = extra monthly revenue − extra monthly costs of extra closes",{profit:1,salesRevenue:-1,salesCosts:1}),
   p("profit","solutionCloses","averageProfit")
  );
  for(const stage of solutionStages)equations.push(linear("Extra "+stage.label+" = "+stage.label+" after solution − current "+stage.label,{[stage.key]:1,[stage.after]:-1,[stage.current]:1}));
  solutionStages.forEach((stage,i)=>{if("rate" in stage)equations.push(product(stage.after,solutionStages[i-1].after,stage.rate,.01,stage.label+" after solution = "+solutionStages[i-1].label+" after solution × new conversion rate ÷ 100"));});
  for(const [downstream,upstream,rate] of currentRateEdges)equations.push(p(downstream,upstream,rate,.01));
  // Direct rates can also be calculated from the intervening conversion rates
  // without requiring any absolute sales counts.
  equations.push(p("bookingClose","bookingAttendance","attendanceClose",.01),
    p("qualifiedClose","qualifiedBooking","bookingClose",.01),
    p("leadClose","leadQualified","qualifiedClose",.01));
 }
 if(breakdown)equations.push(p("callCost","minutes","minuteCost"),
  linear("Running payments = call costs + lines and platform + WhatsApp and summary",{running:1,callCost:-1,lines:-1,whatsapp:-1}));
 if(breakdown&&useReferenceRates)equations.push(p("whatsapp","messageLeads","whatsappPerLead"));
 const opts:GraphOptions={signed:["profit","saved","gain","gross","extras","net","accumNet","accumGross","roi","durationDifference","cashDifference","shortageDifference","cash-gain"],unboundedRates:["roi"],positiveParts:[{result:"after",difference:"durationDifference"},{result:"extraCash",difference:"cashDifference"},{result:"shortage",difference:"shortageDifference"}],denominators:[{rate:"roi",denominator:"totalPayments"}],subsets:[{population:"currentCosts",member:"removed",label:"Costs removed cannot exceed current costs"}],bounds:withBounds};
 if(solution){
  opts.signed=[...(opts.signed??[]),"averageProfit","removed","salesRevenue","salesCosts",...solutionStages.map(x=>x.key)];
  opts.rates=[...solutionStages.flatMap(x=>"rate" in x?[x.rate]:[]),...currentRateEdges.map(x=>x[2])];
  opts.denominators=[...(opts.denominators??[]),...solutionStages.flatMap((x,i)=>"rate" in x?[{rate:x.rate,denominator:solutionStages[i-1].after}]:[]),...currentRateEdges.map(([_,denominator,rate])=>({denominator,rate}))];
  opts.extraFields=opts.rates;
  opts.labels=Object.fromEntries(solutionStages.flatMap(x=>[[x.key,"Extra "+x.label],[x.current,"Current "+x.label],[x.after,x.label+" after solution"],...("rate" in x?[[x.rate,"New conversion rate to "+x.label]]:[])]));
 }
 const solverFacts:Record<string,Num>={...facts,...(solution?{averageRevenue:solution.averageRevenue,averageCost:solution.averageCost,averageProfit:solution.averageProfit,currentCloses:solution.currentCloses}:{})};
 const input={...raw};
 if(breakdown&&useReferenceRates)for(const [key,value] of Object.entries(runningReferenceRates))if(input[key]===undefined)input[key]=value;
 // Optional additions default to zero, but when a direct result or reverse
 // constraint determines them, that determination takes precedence.
 const defaults=["otherUpfront","otherMonthly",...(breakdown&&!useReferenceRates?["lines","whatsapp"]:[])];
 let r=graph(input,solverFacts,equations,{...opts,bounds:false});
 for(const key of defaults)if(!input[key]?.trim()&&resolved(r,key)===undefined&&!r.blocked.has(key))input[key]="0";
 r=graph(input,solverFacts,equations,{...opts,bounds:false});
 const gain=resolved(r,"gain"),upfront=resolved(r,"upfront"),totalPayments=resolved(r,"totalPayments");
 // ROI is undefined if payments are zero; do not impose net = 0 then.
 if(totalPayments!==0&&(input.roi?.trim()||totalPayments!==undefined))equations.push(p("net","totalPayments","roi",.01));
 if(upfront!==0&&(input.payback?.trim()||gain!==undefined&&gain>0)){
  equations.push(linear("Payback period = launch delay + recovery duration",{payback:1,launch:-1,paybackAfter:-1}),p("upfront","gain","paybackAfter"));
 }
 if(upfront===0)equations.push(linear("No upfront investment means zero payback period",{payback:1}));
 // Resolve reverse constraints before applying the default cash-gain assumption.
 r=graph(input,solverFacts,equations,{...opts,bounds:false});
 if(resolved(r,"after")===0)equations.push(linear("No post-launch months means no additional cash requirement",{postLaunchPeak:1}));
 if(!input["cash-gain"]?.trim()&&resolved(r,"cash-gain")===undefined&&!r.blocked.has("cash-gain")&&resolved(r,"gain")!==undefined)input["cash-gain"]=String(resolved(r,"gain"));
 const final=graph(input,solverFacts,equations,opts);
 if(resolved(final,"totalPayments")===0&&input.roi?.trim()){final.errors.push("ROI is undefined when total payments are zero.");final.blocked.add("roi");}
 return final;
}

/** Business-wide baseline inputs; no solution performance is written here. */
export const baselineRates=["leadQualified","qualifiedBooking","bookingAttendance","attendanceClose","leadClose","qualifiedClose","bookingClose"] as const;
export const baselineCostRoutes=[
 {name:"Paid working hours",quantity:"paidHours",average:"hourCost",category:"staffing"},
 {name:"Employees",quantity:"employees",average:"employeeCost",category:"staffing"},
 {name:"Paid overtime hours",quantity:"overtimeHours",average:"overtimeCost",category:"overtime"},
 {name:"Paid leads",quantity:"paidLeads",average:"leadCost",category:"marketing"},
 {name:"Software subscriptions",quantity:"subscriptions",average:"subscriptionCost",category:"software"},
 {name:"Outsourced tasks",quantity:"outsourcedTasks",average:"taskCost",category:"outsourcing"}
] as const;
export function solveBusinessBaseline(raw:Values){
 const relations=baselineCostRoutes.map(x=>p(x.category,x.quantity,x.average));
 relations.push(linear("Total current costs = staffing + overtime + paid leads + software + outsourcing + other costs",{currentCosts:1,staffing:-1,overtime:-1,marketing:-1,software:-1,outsourcing:-1,otherCosts:-1}));
 return graph(raw,{},relations,{rates:[...baselineRates],extraFields:[...baselineRates],actualIntegerKeys:[],bounds:true});
}
// Actual monthly call events, not unique leads or expected AI usage.
export function solveCallVolume(raw:Values):Result{
 const labels={inboundCalls:"Monthly inbound calls",outboundAttempts:"Monthly outbound call attempts",answeredOutbound:"Answered outbound calls",outboundAnswerRate:"Outbound answer rate",totalCallVolume:"Total monthly call volume"};
 return graph(raw,{},[
  linear("Total monthly call volume = inbound calls + outbound call attempts",{totalCallVolume:1,inboundCalls:-1,outboundAttempts:-1}),
  product("answeredOutbound","outboundAttempts","outboundAnswerRate",.01,"Answered outbound calls = outbound call attempts × outbound answer rate ÷ 100")
 ],{labels,rates:["outboundAnswerRate"],actualIntegerKeys:["inboundCalls","outboundAttempts","answeredOutbound","totalCallVolume"],denominators:[{rate:"outboundAnswerRate",denominator:"outboundAttempts"}],subsets:[{population:"outboundAttempts",member:"answeredOutbound",label:"Answered outbound calls cannot exceed outbound call attempts"}],bounds:true});
}
export const targetSalesRoutes=["Full sales process","Leads","Qualified leads","Bookings","Attendance"] as const;
// Every sales method reads the same requirement graph. A dropdown only
// changes the visible fields, not the equations or identity of the quantities.
export const targetStageKeys=["leads","qualified","bookings","attendance","closes"] as const;
export type TargetSalesFacts={change:Num;average:Num;rates:Record<string,Num>;current?:Num;target?:Num;currentCloses?:Num};
export function solveTargetSales(raw:Values,facts:TargetSalesFacts,name:string,_route:string){
 const edges=[["qualified","leads","leadQualified"],["bookings","qualified","qualifiedBooking"],["attendance","bookings","bookingAttendance"],["closes","attendance","attendanceClose"],["closes","leads","leadClose"],["closes","qualified","qualifiedClose"],["closes","bookings","bookingClose"]].filter(([, ,rate])=>facts.rates[rate]!==undefined);
 // Do not invent a historical conversion rate from goal requirements.
 const relations=edges.map(([a,b,c])=>p(a,b,c,.01));
 const fixed:Record<string,Num>={change:facts.change,baselineAmount:facts.current,targetAmount:facts.target};
 relations.push(linear("Target amount = current amount + increase",{targetAmount:1,baselineAmount:-1,change:-1}));
 if(name==="Buyers"){
  relations.push(linear("Required extra closes = required increase in closes",{change:1,closes:-1}));
 }else{
  fixed.average=facts.average;
  relations.push(p("change","closes","average"));
  // The goal can imply a baseline average when actual closes are known.
  // These values remain in the target graph, never written as historical
  // figures or projected solution results.
  if(facts.currentCloses!==undefined&&facts.currentCloses>0){
   fixed.currentCloses=facts.currentCloses;
   relations.push(p("baselineAmount","currentCloses","average"),
    linear("Target closes = current closes + required extra closes",{targetCloses:1,currentCloses:-1,closes:-1}),
    p("targetAmount","targetCloses","average"));
  }
 }
 for(const [, ,rate] of edges)fixed[rate]=facts.rates[rate];
 return graph(raw,fixed,relations,{rates:edges.map(e=>e[2]),extraFields:[...targetStageKeys],subsets:targetStageKeys.slice(1).map((member,i)=>({population:targetStageKeys[i],member,label:"Required extra "+member+" cannot exceed required extra "+targetStageKeys[i]})),signed:["change",...(name==="Profit from sales"?["average","baselineAmount","targetAmount"]:[])],bounds:true});
}
// Goal quantities use the same solver, including inverse relationships and
// numerical bounds. The baseline inferred inside a goal is not an actual input.
export function solveTargetGoal(name:string,raw:Values,linked:Num){
 const saving=name==="Monthly costs",sign=saving?-1:1;
 const facts={current:linked};
 const relations=[linear("Target = current amount "+(saving?"− savings":"+ increase"),{target:1,current:-1,change:-sign})];
 const options:GraphOptions={extraFields:["rate"],signed:name==="Profit from sales"?["current","target","rate"]:[],unboundedRates:saving?[]:["rate"],bounds:true};
 if(saving)options.rates=["rate"];
 const base=graph(raw,facts,relations,options);
 const current=resolved(base,"current");
 // A percentage of zero is undefined, not a zero increase.
 const r=current===0&&readNumber(raw.rate)===undefined?base:graph(raw,facts,[...relations,p("change","current","rate",.01)],{...options,denominators:[{rate:"rate",denominator:"current"}]});
 const value=(key:string)=>key==="current"&&linked!==undefined?linked:readNumber(raw[key])??resolved(r,key);
 const result={current:value("current"),target:value("target"),change:value("change"),rate:value("rate"),deadline:readNumber(raw.deadline),conflict:r.errors.length>0,bounds:r.bounds,blocked:r.blocked};
 if(result.current!==undefined&&result.target!==undefined&&(saving?result.target>=result.current:result.target<=result.current))result.conflict=true;
 if(result.change!==undefined&&result.change<=0)result.conflict=true;
 if(current===0&&readNumber(raw.rate)!==undefined)result.conflict=true;
 return result;
}
const readNumber=(v:string|undefined):Num=>v!==undefined&&v.trim()!==""&&Number.isFinite(Number(v))?Number(v):undefined;
export function solveTargetCosts(raw:Values,change:Num,average:Num){
 return graph(raw,{change,average},[p("change","decrease","average")],{signed:["change"],bounds:true});
}
export function solveTargetInvestment(raw:Values,facts:Record<string,Num>,roi:boolean){
 const equations=[
  linear("Required profit before payments = required profit after monthly payments + monthly payments",{gross:1,netMonthly:-1,monthlyCost:-1}),
  linear("Required profit before payments = required sales profit + required cost reduction + other net gains",{gross:1,salesProfit:-1,costReduction:-1,otherNetGains:-1}),
  p("salesProfit","closes","averageProfit")
 ];
 if(roi)equations.push(p("totalProfit","totalPayments","roi",.01),p("accumulated","netMonthly","after"),linear("Required total profit = accumulated monthly profit − upfront payment",{totalProfit:1,accumulated:-1,upfront:1}));
 else equations.push(linear("Payback deadline = launch delay + months available",{deadline:1,launch:-1,after:-1}),p("upfront","after","netMonthly"));
 return graph(raw,{otherNetGains:0,...facts},equations,{signed:["gross","netMonthly","salesProfit","costReduction","otherNetGains","totalProfit","accumulated","averageProfit","roi"],unboundedRates:["roi"],denominators:roi?[{rate:"roi",denominator:"totalPayments"}]:undefined,bounds:true});
}

/** Only link buyer totals to per-close figures after confirming their populations match. */
export function solveCurrentSales(raw:Values,facts:Record<string,Num>,samePopulation:boolean,normalizedCount=false){
 const result=graph(raw,facts,samePopulation?[p("revenue","buyers","averageRevenue"),p("profit","buyers","averageProfit"),p("deliveryCosts","buyers","averageCost"),linear("Current revenue = current contribution profit + current delivery costs",{revenue:1,profit:-1,deliveryCosts:-1}),linear("Average revenue = average contribution profit + average delivery cost",{averageRevenue:1,averageProfit:-1,averageCost:-1}),p("profit","revenue","dealMargin",.01),p("averageProfit","averageRevenue","dealMargin",.01)]:[],{signed:["profit","averageProfit","dealMargin"],rates:["dealMargin"],extraFields:["revenue","profit","buyers"],actualIntegerKeys:!normalizedCount&&raw.buyers?.trim()?["buyers"]:[],bounds:samePopulation});
 const buyers=resolved(result,"buyers");if(buyers!==undefined&&!Number.isInteger(buyers))result.estimated.add("buyers");return result;
}
