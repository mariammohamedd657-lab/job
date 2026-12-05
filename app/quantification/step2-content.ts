import type {Config} from "./config";
import {normalizeField} from "./quantity-identity";
import {problems} from "../discovery/data";
import {supportsDeliveryCost} from "../discovery/cost-impacts";
import {operationalPanels,operationalMethods} from "./operational-data";

// Step 2 presentation metadata only. Existing solver IDs are reused explicitly.
// New provisional IDs are problem-local and never matched by label.
export type ContentField={key:string;label:string;unit:string;shared?:"problem"|"operational"|"financial";signed?:boolean;percentage?:boolean;estimated?:boolean};
export type ContentRoute={id:string;title:string;fields:ContentField[];reference:string;condition?:string;children?:ContentRoute[]};
export type ContentOutcome={id:string;name:string;kind:"Confirmed"|"Estimated";primary:ContentField;fields:ContentField[];routes:ContentRoute[];reference:string;condition:string;applicability:"primary"|"conditional";additionalResults?:ContentField[]};
const f=(key:string,label:string,unit="$",options:Partial<ContentField>={}):ContentField=>({key:"fin:"+key,label,unit,...options});
const pct=(key:string,label:string)=>f(key,label,"%",{percentage:true});
const signed=(key:string,label:string,unit="$")=>f(key,label,unit,{signed:true});
const shared=(field:ContentField,scope:ContentField["shared"]="financial"):ContentField=>({...field,shared:scope});
const route=(id:string,title:string,fields:ContentField[],reference:string,condition?:string,children?:ContentRoute[]):ContentRoute=>({id,title,fields,reference,condition,children});
const alt=(id:string,fields:ContentField[],reference:string,condition?:string)=>route(id,"Alternative calculation methods",fields,reference,condition);
const mapping:Record<number,[number[],number[]]>={};
for(let n=1;n<=28;n++)if(n!==27)mapping[n]=[[7,8],[1,2,3,4,9]];
for(const n of [15])mapping[n]=[[4,7,8],[1,2,3,9]];
Object.assign(mapping,{23:[[5,6],[]],29:[[7,8],[1,2]],30:[[5,7,8],[1,2,6,10]],25:[[7,8],[1,2,3,4,9]],28:[[3,5,6,9,10],[1,2,4,7,8]]});
for(const n of [28])if(supportsDeliveryCost("problem-"+n))mapping[n][1].push(11);
export const financialApplicability=mapping;
export const scopeRestrictions=[
 "Do not aggregate revenue loss and contribution profit loss for the same purchases.",
 "Confirmed and estimated losses must represent non-overlapping opportunities before aggregation.",
 "Higher operating costs and wasted costs may overlap; do not count the same expenditure twice.",
 "Delayed cash collection is not permanently lost money.",
 "Alternative methods may measure the same outcome; do not add them together.",
 "Different problems may affect overlapping populations. Reuse quantities only where definitions and measurement periods match."
];
export function financialContent(config:Config):ContentOutcome[]{
 const n=Number(config.id.split("-")[1]);
 const p=problems.find(p=>p.id===(config.id==="problem-13"?"problem-12":config.id))!;
 const op=operationalPanels(config,p.operationalImpacts.map(i=>i.id));
 const source=(method:string):ContentField|undefined=>{
  const panel=op.find(x=>operationalMethods[config.id][x.id.replace("negative-operational-","")]===method);
  const field=panel?.fields.find(x=>x.primary);
  return field?{...field,shared:"operational"}:undefined;
 };
 const base=(key:string,label?:string):ContentField=>{const field=Object.values(config.fields).flat().find(x=>x.key===key)!;return {...field,label:label??field.label,shared:"problem"};};
 const outcomes:Record<number,ContentOutcome>={};
 function add(i:number,primary:ContentField,fields:ContentField[],reference:string,routes:ContentRoute[],condition:string){
  outcomes[i]={id:"F"+i,name:primary.label,kind:i<=6||i===11?"Confirmed":"Estimated",primary,fields:[...fields,primary],routes,reference,condition,applicability:mapping[n][0].includes(i)?"primary":"conditional"};
 }
 const purchases=f("confirmed-purchases","Confirmed purchases lost","Purchases"),avgPurchase=f("average-revenue-purchase","Average revenue per purchase","$/Purchase"),purchaseRevenue=f("purchase-revenue","Confirmed purchase revenue before the loss"),retained=f("retained-revenue","Retained purchase revenue"),rev=f("confirmed-revenue","Confirmed revenue loss"),avoided=f("avoided-variable","Avoided variable costs"),profit=signed("confirmed-profit","Confirmed contribution profit loss");
 const purchaseBasis=[f("purchase-total-revenue","Total revenue"),f("purchase-variable-costs","Total variable costs"),signed("purchase-total-profit","Total contribution profit")];
 const purchaseAverage=route("purchase-average","Average revenue per purchase",[f("purchase-total-revenue","Total revenue"),f("total-purchases","Total purchases","Purchases")],"Average revenue per purchase = Total revenue ÷ Total purchases.","The average must apply to the lost purchases.");
 add(1,rev,[purchases,avgPurchase,purchaseRevenue,retained],"Confirmed revenue loss = Confirmed purchases lost × Average revenue per purchase.",[alt("purchase-values",[],"Confirmed revenue loss = Confirmed purchase revenue before the loss − Retained purchase revenue. Direct entry of established revenue is also supported.","Use the same established purchase population and period."),purchaseAverage],"A confirmed lost purchase requires separate evidence. If an average is used, the monetary amount is estimated even when the purchase loss is confirmed.");
 add(2,profit,[shared(rev),avoided],"Confirmed contribution profit loss = Confirmed revenue loss − Avoided variable costs.",[
 route("margin","Contribution profit margin",[signed("confirmed-margin","Contribution profit margin","%")],"Confirmed contribution profit loss = Confirmed revenue loss × Contribution profit margin ÷ 100.","Use the margin applicable to the lost purchases.",[route("margin-basis","Calculate contribution profit margin",purchaseBasis,"Contribution profit margin = Total contribution profit ÷ Total revenue × 100; Total contribution profit = Total revenue − Total variable costs.","Purchase population, reporting period and variable costs must match.")]),
 route("profit-purchase","Contribution profit per purchase",[shared(purchases),signed("average-profit-purchase","Average contribution profit per purchase","$/Purchase")],"Confirmed contribution profit loss = Confirmed purchases lost × Average contribution profit per purchase.",undefined,[route("profit-average","Calculate contribution profit per purchase",[purchaseBasis[2],f("total-purchases","Total purchases","Purchases")],"Average contribution profit per purchase = Total contribution profit ÷ Total purchases.","Use the applicable historical purchase population.")]),
 route("avoided-purchase","Avoided variable costs",[shared(purchases),f("average-avoided-purchase","Average avoided variable cost per purchase","$/Purchase")],"Avoided variable costs = Confirmed purchases lost × Average avoided variable cost per purchase.")],"Use only confirmed purchase losses; profit and margin can be negative.");
 const avgPaid=f("average-paid-lead","Average cost per paid lead","$/Lead"),avgAdditionalHour=f("average-additional-hour","Average cost per additional staff hour","$/hr"),avgResource=f("average-additional-resource","Average cost per additional resource","$/Unit"),avgCollection=f("average-collection-hour","Average cost per collection staff hour","$/hr");
 for(const estimated of [false,true]){
  const prefix=estimated?"estimated-higher:":"higher:";
  const label=(s:string)=>estimated?"Estimated "+s[0].toLowerCase()+s.slice(1):s;
  const q=(id:string,name:string,unit="$")=>f(prefix+id,label(name),unit,{estimated});
  const marketing=q("marketing","Higher marketing costs"),staff=q("staff","Higher staffing costs"),collection=q("collection","Higher collection costs"),financing=q("financing","Higher financing costs"),other=q("other","Higher other operating costs");
  const paid=q("paid-leads","Additional paid leads","Leads"),hours=q("paid-hours","Additional paid staff hours","hrs"),employees=q("employees","Additional employees","Employees");
  const staffCosts=q("collection-staff","Additional collection staff costs"),collectionFees=q("collection-fees","Additional collection fees"),interest=q("interest","Additional interest"),fees=q("financing-fees","Additional financing fees");
  const difference=(id:string,title:string)=>alt(id,[q("actual-"+id,"Actual "+title),q("comparable-"+id,"Comparable "+title)],"Use the positive attributable difference between actual and comparable costs.");
  const categories=[
   route("marketing",marketing.label,[paid,shared(avgPaid),marketing],marketing.label+" = "+paid.label+" × Average cost per paid lead.",undefined,[difference("marketing","marketing costs")]),
   route("staff",staff.label,[hours,shared(avgAdditionalHour),staff],staff.label+" = "+hours.label+" × Average cost per additional staff hour.","Additional paid time must be established; avoidable time or staff shortfall is not automatically paid time.",[
    route("employees","Additional employees",[employees,f(prefix+"employee-cost","Cost per additional employee","$/Employee")],staff.label+" = Additional employees × Cost per additional employee."),difference("staff","staffing costs")]),
   route("collection",collection.label,[staffCosts,collectionFees,collection],collection.label+" = Additional collection staff costs + Additional collection fees.","Exclude staffing costs already counted.",[route("hours","Collection staff costs",[q("collection-hours","Additional collection staff hours","hrs"),shared(avgCollection)],"Additional collection staff costs = Additional collection staff hours × Average cost per collection staff hour.")]),
   route("financing",financing.label,[interest,fees,financing],financing.label+" = Additional interest + Additional financing fees.",undefined,[route("interest","Additional interest",[q("borrowed","Additional borrowed amount"),f(prefix+"interest-rate","Annual interest rate","%"),f(prefix+"borrowing-period","Borrowing period","Days")],"Additional interest = Additional borrowed amount × Annual interest rate ÷ 100 × Borrowing period ÷ 365.","Only for simple interest on a 365-day convention.")]),
   route("other",other.label,[q("resources","Additional resources used","Units"),shared(avgResource),other],other.label+" = Additional resources used × Average cost per additional resource.",undefined,[difference("other","other operating costs")])
  ];
  add(estimated?9:3,q("result","Higher operating costs"),[f(prefix+"actual",estimated?"Estimated costs with the problem":"Actual costs"),f(prefix+"comparable",estimated?"Estimated comparable costs without the problem":"Comparable costs without the problem")],"Positive attributable difference between costs with and without the problem.",[route("overall-difference","Alternative calculation methods",[signed(prefix+"difference",estimated?"Estimated cost difference":"Cost difference")],"Signed cost difference = Costs with the problem − Comparable costs without the problem.","Higher operating costs measures only the positive attributable increase; a negative difference is not a negative higher cost."),route("breakdown","Cost breakdown",[marketing,staff,collection,financing,other],"Sum the applicable non-overlapping cost categories.","Do not add alternative calculations of the same cost.",categories)],estimated?"Estimated additional expenditure; not necessarily incurred.":"Actual additional expenditure attributable to the problem.");
 }
 const wasted=f("wasted","Wasted costs"),wm=f("wasted-marketing","Wasted lead acquisition costs"),ws=f("wasted-staff","Wasted staffing costs"),wo=f("wasted-other","Wasted other operating costs"),paidLost=f("paid-lost","Paid lost leads","Leads"),wastedHours=f("wasted-hours","Wasted paid staff hours","hrs"),avgStaff=f("average-staff-hour","Average staffing cost per hour","$/hr");
 const lost=source("calls")??source("leads")??source("direct-leads")??source("qualified");
 const slots=source("slots")??(n===16?base("affected","Unused appointment slots"):undefined);
 const time=source("time");
 const marketingRoutes=[...(lost?[route("paid-lost","Paid lost leads",[lost,pct("paid-share","Percentage of lost leads acquired through paid marketing")],"Paid lost leads = "+lost.label+" × Percentage of lost leads acquired through paid marketing ÷ 100.","Use the matching paid lost lead population.")]:[]),route("paid-average","Average cost per paid lead",[f("marketing-spend","Marketing spend for paid leads"),f("paid-acquired","Paid leads acquired","Leads")],"Average cost per paid lead = Marketing spend for paid leads ÷ Paid leads acquired.")];
 const staffRoutes=[...(time?[route("avoidable","Avoidable paid time",[time,pct("avoidable-paid-share","Percentage of avoidable time that was paid and wasted")],"Wasted paid staff hours = Avoidable time × Percentage of avoidable time that was paid and wasted ÷ 100.")]:[]),...(slots?[route("slots","Unused appointment slots",[slots,f("wasted-hours-slot","Wasted paid staff hours per unused slot","hrs/Slot")],"Wasted paid staff hours = Unused appointment slots × Wasted paid staff hours per unused slot.","Only if unused slots caused wasted paid time.")]:[]),route("staff-average","Average staffing cost per hour",[f("relevant-staff-costs","Relevant staffing costs"),f("corresponding-hours","Corresponding paid staff hours","hrs")],"Average staffing cost per hour = Relevant staffing costs ÷ Corresponding paid staff hours.")];
 add(4,wasted,[],"Wasted costs = Wasted lead acquisition costs + Wasted staffing costs + Wasted other operating costs.",[route("breakdown","Cost breakdown",[wm,ws,wo],"Sum non-overlapping wasted costs.",undefined,[
 route("marketing","Wasted lead acquisition costs",[paidLost,shared(avgPaid),wm],"Wasted lead acquisition costs = Paid lost leads × Average cost per paid lead.",undefined,marketingRoutes),
 route("staff","Wasted staffing costs",[wastedHours,avgStaff,ws],"Wasted staffing costs = Wasted paid staff hours × Average staffing cost per hour.",undefined,staffRoutes),
 route("other","Wasted other operating costs",[f("wasted-resources","Wasted resources","Units"),f("average-wasted-resource","Average cost per wasted resource","$/Unit"),wo],"Wasted other operating costs = Wasted resources × Average cost per wasted resource.")
 ])],"Wasted costs are not automatically additional costs.");
 // Preserve the old wasted-cost calculation as optional context, not a second
 // selected financial impact or an amount automatically added to higher costs.
 if(p.financialImpacts.some(i=>i.id==="negative-financial-wasted-marketing-spend"||i.id==="negative-financial-wasted-staffing-costs")){
  outcomes[3].routes.push(route("wasted-cost-context","Wasted costs (optional)",[wasted],outcomes[4].reference,"Wasted expenditure is not automatically additional expenditure. Do not add it to higher operating costs or treat it as guaranteed savings.",outcomes[4].routes));
 }
 const invoiceSource=source("invoices")??source("direct-invoices");
 const invoiceContext=invoiceSource?[route("affected-invoice-context","Additional unpaid invoices",[invoiceSource],"The operational count provides context. An applicable unpaid monetary balance or average is separately required.","Additional unpaid invoices are not automatically confirmed unrecoverable invoices.")]:[];
 const due=f("payments-due","Cash due"),timely=f("timely-payments","Cash collected on time"),delayed=f("delayed","Cash collected late or lost");
 const original=f("original-unpaid","Original unpaid amount"),recovered=f("recovered-unpaid","Cash received late"),pending=f("pending-unpaid","Outstanding cash"),unpaid=f("unpaid-loss","Cash lost"),late=f("cash-collected-late","Cash collected late");
 const timingFields=[f("late-invoices","Invoices not paid on time","Invoices"),f("average-late-invoice","Average amount not paid on time per invoice","$/Invoice")];
 const lossFields=[f("unrecoverable-invoices","Confirmed unrecoverable invoices","Invoices"),f("average-unrecoverable","Average unrecoverable amount per invoice","$/Invoice")];
 add(5,late,[due,timely,unpaid],"Cash collected late = Cash due − Cash collected on time − Cash lost; Cash collected late or lost = Cash collected late + Cash lost.",[...invoiceContext,route("invoice-methods","Alternative calculation methods",[delayed,recovered,pending],"Cash collected late = Cash received late + Outstanding cash. Cash collected late or lost = Cash collected late + Cash lost.","Use the same affected invoice population and reporting cutoff. Outstanding cash is not yet received or guaranteed recoverable.",[
  route("invoice-timing","Invoices not paid on time",timingFields,"Cash collected late or lost = Invoices not paid on time × Average amount not paid on time per invoice."),
  route("invoice-loss","Confirmed unrecoverable invoices",lossFields,"Cash lost = Confirmed unrecoverable invoices × Average unrecoverable amount per invoice.")
 ])],"Use the same affected invoice population and reporting cutoff. Cash collected late includes cash received late and still-outstanding cash; exclude confirmed permanent loss.");
 outcomes[5].additionalResults=[unpaid,delayed];
 // Retain the legacy F6 solver/registry identity and inputs for compatibility.
 // Discovery now routes either invoice impact to the consolidated F5 card.
 add(6,unpaid,[original,recovered,pending],"Cash lost = Original unpaid amount − Cash received late − Outstanding cash.",[...invoiceContext,alt("invoice-loss",lossFields,"Cash lost = Confirmed unrecoverable invoices × Average unrecoverable amount per invoice. Directly established unrecoverable amount is also supported.")],"Fully classify the original balance. Unexplained or pending amounts are not confirmed unrecoverable.");
 const buyers=f("potential-buyers","Lost potential buyers","Buyers",{estimated:true}),avgBuyer=f("average-revenue-buyer","Average revenue per buyer","$/Buyer"),potential=f("potential-revenue","Lost revenue","$",{estimated:true});
 const conversions:ContentRoute[]=[];
 const historical:Record<string,[string,string,string]>={leads:["Eligible leads","Leads becoming buyers","Leads"],qualified:["Eligible qualified leads","Qualified leads becoming buyers","Leads"],reactivation:["Eligible reactivated leads","Reactivated leads becoming buyers","Leads"],booking:["Eligible bookings","Bookings resulting in purchases","Bookings"],attendance:["Eligible attended appointments","Attended appointments resulting in purchases","Appointments"]};
 for(const [method,id,rateName] of [["calls","leads","Lead-to-buyer conversion rate"],["leads","leads","Lead-to-buyer conversion rate"],["direct-leads","leads","Lead-to-buyer conversion rate"],["qualified","qualified","Qualified lead-to-buyer conversion rate"],["reactivation","reactivation","Reactivation-to-buyer conversion rate"],["booking","booking","Booking-to-buyer conversion rate"],["attendance","attendance","Attendance-to-buyer conversion rate"],["unserved","unserved","Attributable purchase loss rate"]]){
  const directMethod:Record<string,string>={leads:"direct-sales-leads",qualified:"direct-sales-qualified",reactivation:"direct-reactivation",booking:"direct-sales-booking",attendance:"direct-sales-attendance"};const src=source(method)??([25,26,28].includes(n)&&directMethod[method]?source(directMethod[method]):n===30&&method==="attendance"?source("direct-sales-attendance"):undefined),basis=historical[id];if(src)conversions.push(route(id,src.label,[src,pct("conversion:"+id,rateName)],"Lost potential buyers = "+src.label+" × "+rateName+" ÷ 100.","The starting population and rate must match; alternatives are not additive.",basis?[route("historical-rate","Calculate "+rateName,[f("historical:"+id+":eligible",basis[0],basis[2]),f("historical:"+id+":converted",basis[1],basis[2])],rateName+" = "+basis[1]+" ÷ "+basis[0]+" × 100.","Use a compatible historical conversion population, not the lost population.")]:undefined));
 }
 if(slots)conversions.push(route("slots","Unused appointment slots",[slots,f("buyers-per-slot","Potential buyers per unused slot","Buyers/Slot")],"Lost potential buyers = Unused appointment slots × Potential buyers per unused slot."));
 if([25,26,28,29,30].includes(n)){const closes=source("direct-sales-closes");if(closes)conversions.push(route("direct-closes","Lost closes",[closes,avgPurchase],"Lost revenue = Lost closes × Average revenue per purchase.","Use revenue for the same close population and do not add to another route for the same losses."));}
 const newBuyers=source("new-buyers");if(newBuyers)conversions.push(route("new-buyers","Potential new buyers lost",[newBuyers],"Reuse only if the financial population consists exclusively of those same new buyers.","Do not automatically equate the populations."));
 const existing=source("existing-buyers");if(existing)conversions.push(route("existing","Lost existing buyers",[existing,f("future-revenue-existing","Expected future revenue per lost existing buyer","$/Buyer"),f("future-period","Relevant future measurement period","months")],"Use expected future lost revenue over the defined period.","Do not assume unrestricted lifetime revenue or new-buyer value."));
 const buyerRoutes=[...(conversions.length?[route("conversions","Alternative calculation methods",[],"Alternative conversions estimate the same outcome where applicable.","Do not add overlapping opportunities.",conversions)]:[]),route("average-buyer","Average revenue per buyer",[f("buyer-scope-revenue","Total revenue"),f("total-buyers","Total buyers","Buyers")],"Average revenue per buyer = Total revenue ÷ Total buyers.","Buyer and purchase averages are separate.")];
 add(7,potential,[buyers,avgBuyer],"Lost revenue = Lost potential buyers × Average revenue per buyer.",buyerRoutes,"Use attributable potential purchase opportunities, not confirmed losses.");
 const buyerBasis=[f("buyer-scope-revenue","Total revenue"),f("buyer-variable-costs","Total variable costs"),signed("buyer-total-profit","Total contribution profit")];
 const estimatedAvoided=f("estimated-avoided","Estimated avoided variable costs"),potentialProfit=signed("potential-profit","Lost potential contribution profit");
 add(8,potentialProfit,[shared(potential),estimatedAvoided],"Lost potential contribution profit = Lost revenue − Estimated avoided variable costs.",[
 route("margin","Contribution profit margin",[signed("potential-margin","Contribution profit margin","%")],"Lost potential contribution profit = Lost revenue × Contribution profit margin ÷ 100.","Applicable buyer and revenue population must match.",[route("margin-basis","Calculate contribution profit margin",buyerBasis,"Contribution profit margin = Total contribution profit ÷ Total revenue × 100; Total contribution profit = Total revenue − Total variable costs.","Buyer population, reporting period and variable costs must match.")]),
 route("profit-buyer","Contribution profit per buyer",[shared(buyers),signed("average-profit-buyer","Average contribution profit per buyer","$/Buyer")],"Lost potential contribution profit = Lost potential buyers × Average contribution profit per buyer.",undefined,[route("profit-average","Calculate contribution profit per buyer",[buyerBasis[2],f("total-buyers","Total buyers","Buyers")],"Average contribution profit per buyer = Total contribution profit ÷ Total buyers.","Use the applicable historical buyer population.")]),
 route("avoided-buyer","Estimated avoided variable costs",[shared(buyers),f("average-avoided-buyer","Average avoided variable cost per buyer","$/Buyer")],"Estimated avoided variable costs = Lost potential buyers × Average avoided variable cost per buyer."),
 route("revenue","Lost revenue",[shared(buyers),shared(avgBuyer)],"Supporting quantities for the shared lost revenue.",undefined,buyerRoutes)
 ],"Use the relevant estimated costs and margins; contribution profit can be negative.");
 const expected=f("estimated-invoice-loss","Estimated money lost from unpaid invoices","$",{estimated:true});
 add(10,expected,[shared(pending),pct("expected-unrecoverable","Expected unrecoverable percentage")],"Estimated money lost from unpaid invoices = Pending unpaid amount × Expected unrecoverable percentage ÷ 100.",[...invoiceContext,
 route("invoice-rate","Expected invoice loss rate",[f("pending-invoices","Pending invoices","Invoices"),pct("expected-invoice-rate","Expected invoice loss rate"),f("average-expected-unrecoverable","Average expected unrecoverable amount per lost invoice","$/Invoice")],"Estimated money lost = Pending invoices × Expected invoice loss rate ÷ 100 × Average expected unrecoverable amount per lost invoice."),
 route("recoverable","Expected recoverable amount",[f("expected-recoverable","Expected recoverable amount")],"Estimated money lost = Pending unpaid amount − Expected recoverable amount.")
 ],"Exclude confirmed unrecoverable balances from pending unpaid amounts.");
 const deliveryActual=f("delivery-actual-per-close","Actual delivery cost per close","$/Close"),deliveryComparable=f("delivery-comparable-per-close","Comparable delivery cost per close without the problem","$/Close"),deliveryHigher=f("delivery-higher-per-close","Higher delivery costs per close","$/Close");
 add(11,deliveryHigher,[deliveryActual,deliveryComparable],"Higher delivery costs per close = max(0, Actual delivery cost per close − Comparable delivery cost per close without the problem).",[
  alt("delivery-difference",[signed("delivery-difference-per-close","Delivery cost difference per close","$/Close")],"Signed delivery cost difference = actual delivery cost per close − comparable delivery cost per close.")
 ],"Compare the same delivery scope, close population, currency and period. Exclude lead acquisition and operating costs counted elsewhere. A reduction in operating expense alone does not establish a change in delivery cost per close.");
 return [...mapping[n][0],...mapping[n][1]].filter(i=>!config.allowedFinancialIds||config.allowedFinancialIds.includes("F"+i)).sort((a,b)=>a-b).map(i=>{const outcome=outcomes[i];return {...outcome,primary:normalizeField(config.id,outcome.primary),fields:outcome.fields.map(f=>normalizeField(config.id,f)),routes:normalizeRoutes(config.id,outcome.routes),additionalResults:outcome.additionalResults?.map(f=>normalizeField(config.id,f))};});
}

// Supplemental operational routes are presentation-only; no additional equations
// enter the working solver until the canonical identities and engine are approved.
export function operationalAlternatives(config:Config,impactId:string):ContentRoute[]{return normalizeRoutes(config.id,rawOperationalAlternatives(config,impactId));}
function rawOperationalAlternatives(config:Config,impactId:string):ContentRoute[]{
 const method=operationalMethods[config.id]?.[impactId.replace("negative-operational-","")];
 const p=(suffix:string,label:string,unit:string,percentage=false):ContentField=>({key:"step2:"+impactId+":"+suffix,label,unit,percentage});
 const n=Number(config.id.split("-")[1]);
 switch(method){
 case "reactivation":return [alt("historical-reactivation",[{key:"step3:historical:reactivation:eligible",label:"Eligible old leads",unit:"Leads"},{key:"step3:historical:reactivation:converted",label:"Reactivated leads",unit:"Leads"}],"Reactivation rate = Reactivated leads ÷ Eligible old leads × 100.","Use a compatible historical measurement population rather than automatically using affected old leads.")];
 case "reviews":return [alt("historical-reviews",[{key:"step3:historical:reviews:eligible",label:"Eligible buyers",unit:"Buyers"},{key:"step3:historical:reviews:converted",label:"Additional attributable reviews",unit:"Reviews"}],"Additional review rate = Additional attributable reviews ÷ Eligible buyers × 100.","This is incremental attributable review behaviour. Confirm compatible counting units; use a ratio when multiple reviews per buyer are possible.")];
 case "attendance":return n===12||n===15?[alt("appointment-population",[p("unique-appointments","Affected appointments","Appointments")],"Lost attendance = Affected appointments × Attendance loss rate ÷ 100.","Use the unique appointment population where affected reminder or rescheduling events are not identical. The existing legacy calculation requires a matching population; the new population is provisional.")]:[];
 case "slots":return [alt("slots",[p("available","Available affected slots","Slots"),p("filled","Filled affected slots","Slots")],"Unused appointment slots = Available affected slots − Filled affected slots.","Use matching populations and periods.")];
 case "unserved":return [alt("buyers",[p("affected","Affected buyers","Buyers"),p("served","Buyers subsequently served","Buyers")],"Unserved buyers = Affected buyers − Buyers subsequently served.","Only when every remaining affected buyer is classified as unserved.")];
 case "existing-buyers":return [alt("rate",[p("affected","Affected existing buyers","Buyers"),p("rate","Attributable existing buyer loss rate","%",true)],"Lost existing buyers = Affected existing buyers × Attributable existing buyer loss rate ÷ 100.","Distinguish confirmed losses from estimates.")];
 case "tasks":return [alt("tasks",[n===28?{key:"affected",label:"Affected tasks",unit:"Units",shared:"problem"}:p("affected","Affected tasks","Tasks"),p("completed","Completed affected tasks","Tasks")],"Incomplete tasks = Affected tasks − Completed affected tasks.","The populations and classification must match.")];
 case "new-buyers":return [alt("reviews",[p("exposed","Potential buyers exposed to the review-related problem","Buyers"),p("rate","Attributable buyer loss rate","%",true)],"Potential new buyers lost = Potential buyers exposed to the review-related problem × Attributable buyer loss rate ÷ 100.","Do not equate reviews and buyers.")];
 default:return [];
 }
}
export const shortfallField:ContentField={key:"step2:staff-shortfall",label:"Staff hour shortfall",unit:"hrs"};
export const shortfallRoute:ContentRoute=route("shortfall","Staff hour shortfall",[{key:"hours",label:"Required staff hours",unit:"hrs",shared:"problem"},{key:"target",label:"Available staff hours",unit:"hrs",shared:"problem"},shortfallField],"Staff hour shortfall = Maximum of zero and Required staff hours − Available staff hours.","A shortfall does not establish additional paid staff hours.");

export function baseSupplementalRoutes(config:Config,section:string):ContentRoute[]{
 if(config.id==="problem-22"&&section==="Money")return [alt("payment-population",[{key:"step2:payments-without-reminders",label:"Payments without reminders",unit:"Payments"}],"Total amount of payments without reminders = Payments without reminders × Average payment amount.","The canonical payment population is distinct from reminder events. Activate the relationship only when the monetary amount and payment population match.")];
 return [];
}

// Existing equations remain intact. Record differences from the new specification
// explicitly, rather than silently changing a previously working population.
export const baseScopeNotes:Record<string,string>={
 "problem-29":"Use distinct conversations in the selected activity scope. Count lost opportunities at their directly affected stage; do not add overlapping losses.",
 "problem-30":"Use distinct conversations across the selected activities, not a sum of overlapping contacts. Confirm the required language is supported. Count attributable losses separately and do not double count.",
 "problem-1":"Missed calls do not equal unique affected leads.",
 "problem-2":"Calls outside working hours are not necessarily unanswered.",
 "problem-3":"Use compatible call and booking units; one call may involve multiple bookings.",
 "problem-4":"Failed call transfers are call events, not necessarily distinct lost leads or lost closes. Count losses at their directly affected stage without counting the same opportunity twice.",
 "problem-5":"Recorded-duration units are not necessarily affected leads.",
 "problem-7":"Not every late qualification would have become a qualified lead.",
 "problem-12":"Reminder events may differ from unique affected appointments. The existing attendance route requires matching populations.",
 "problem-15":"Rescheduling events and affected appointments must refer to compatible populations.",
 "problem-18":"Count delayed and unanswered questions once each. Recorded response durations cover only questions with a measured answer time; unanswered questions do not have a completed response duration.",
 "problem-21":"Count delayed or unhandled requests once each. Multiple requests may belong to one buyer.",
 "problem-22":"Reminder events, payments and invoices are separate populations. Existing monetary calculations require matching payment populations.",
 "problem-23":"Reuse affected invoices only for the matching invoice population.",
 "problem-24":"Forgone reviews do not establish lost buyers.",
 "problem-25":"Do not double-count missing recordings and outcomes for the same call.",
 "problem-26":"Missing CRM updates do not automatically establish lost leads.",
 "problem-28":"Use the same employee population and observation period for total working hours, wasted hours and non-wasted hours. Count distinct waste occurrences without duplicating overlapping activities. Wasted time is not automatically paid time saved."
};
export function routeFields(routes:ContentRoute[]):ContentField[]{return routes.flatMap(r=>[...r.fields,...routeFields(r.children??[])]);}

export function normalizeRoutes(problemId:string,routes:ContentRoute[]):ContentRoute[]{return routes.map(route=>({...route,fields:route.fields.map(field=>normalizeField(problemId,field)),children:route.children?normalizeRoutes(problemId,route.children):undefined}));}
