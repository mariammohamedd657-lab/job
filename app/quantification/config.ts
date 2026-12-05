import { problems, problemCategories } from "../discovery/data";
import {normalizeField} from "./quantity-identity";

export const sectionOrder = ["Quantity", "Time", "Frequency", "Comparison", "Money"] as const;
export type Section = typeof sectionOrder[number];
export type Field = { key: string; label: string; unit: string; general?: boolean };
export type Config = { id: string; name: string; category: string; fields: Record<Section, Field[]>; timePopulation?: string; actualKey?: string; moneyPopulation?: string; example: Record<string,string>; reference: "screenshot" | "prior-discussion" | "reconstructed"; allowedOperationalIds?:readonly string[]; allowedFinancialIds?:readonly string[] };
type Spec = { total: string; affected: string; unaffected: string; rate: string; sections?: Section[]; time?: "affected" | "recorded" | "staff"; actual?: string; actualKey?: string; compareUnit?: string; target?: string; money?: [string,string]; reference?: Config["reference"]; unit?: string };
// Labels and applicability not visible in the recovered reference are provisional reconstructions.
// Time includes the observation duration in months; Frequency uses its derived day equivalent.
const specs: Record<string, Spec> = {
  "problem-29": {total:"Conversations involving objections",affected:"Conversations with unhandled objections",unaffected:"Conversations with handled objections",rate:"Unhandled objection rate",unit:"Conversations"},
  "problem-30": {total:"Conversations in selected activities",affected:"Conversations affected by language barriers",unaffected:"Conversations without language barriers",rate:"Language barrier rate",unit:"Conversations"},
  "problem-1": {total:"Total incoming calls",affected:"Missed calls",unaffected:"Answered calls",rate:"Missed call rate",reference:"prior-discussion"},
  "problem-2": {total:"Calls outside working hours",affected:"Unanswered calls outside working hours",unaffected:"Answered calls outside working hours",rate:"Unanswered call rate"},
  "problem-3": {total:"Calls requiring appointments",affected:"Missed bookings during calls",unaffected:"Bookings completed during calls",rate:"Missed booking rate"},
  "problem-4": {total:"Urgent calls",affected:"Urgent calls not reaching employees",unaffected:"Urgent calls reaching employees",rate:"Unrouted urgent call rate"},
  "problem-5": {total:"New leads requiring a response",affected:"New leads with slow responses",unaffected:"New leads with timely responses",rate:"Slow response rate",sections:["Quantity","Time","Comparison"],time:"recorded",actual:"Average response time",actualKey:"averageMinutes",compareUnit:"min",reference:"prior-discussion"},
  "problem-6": {total:"New leads requiring calls",affected:"New leads never called",unaffected:"New leads called",rate:"Uncalled lead rate",reference:"screenshot"},
  "problem-7": {total:"Leads requiring qualification",affected:"Late lead qualifications",unaffected:"Timely lead qualifications",rate:"Late qualification rate",time:"recorded",actual:"Average qualification time",actualKey:"averageMinutes",compareUnit:"min"},
  "problem-8": {total:"New leads requiring follow-up",affected:"New leads not followed up with",unaffected:"New leads followed up with",rate:"No follow-up rate"},
  "problem-9": {total:"Old leads requiring calls",affected:"Old leads not called",unaffected:"Old leads called",rate:"Uncalled old lead rate"},
  "problem-11": {total:"Warm old leads requiring further contact",affected:"Warm old leads not contacted again",unaffected:"Warm old leads contacted again",rate:"Uncontacted warm old lead rate"},
  "problem-12": {total:"Appointments requiring reminders",affected:"Missed appointment reminders",unaffected:"Appointment reminders sent",rate:"Missed reminder rate"},
  "problem-13": {total:"Appointments requiring confirmation",affected:"Unconfirmed appointments",unaffected:"Confirmed appointments",rate:"Unconfirmed appointment rate"},
  "problem-15": {total:"Appointments requiring rescheduling",affected:"Inefficient appointment rescheduling",unaffected:"Appointments rescheduled promptly",rate:"Inefficient rescheduling rate",time:"affected",actual:"Average time per unit",actualKey:"averageMinutes",compareUnit:"min"},
  "problem-18": {total:"Questions received",affected:"Slow or unanswered questions",unaffected:"Questions answered promptly",rate:"Slow or unanswered question rate",time:"recorded",actual:"Average response time",actualKey:"averageMinutes",compareUnit:"min"},
  "problem-19": {total:"Questions answered by employees",affected:"Repeated questions answered by employees",unaffected:"Other questions answered by employees",rate:"Repeated question rate",time:"affected",actual:"Total employee time",actualKey:"hours",compareUnit:"hrs"},
  "problem-21": {total:"Requests received",affected:"Slow or unhandled requests",unaffected:"Requests handled promptly",rate:"Slow or unhandled request rate"},
  "problem-24": {total:"Buyers eligible for review requests",affected:"Buyers not asked for reviews",unaffected:"Buyers asked for reviews",rate:"Missed review request rate"},
  "problem-25": {total:"Calls requiring recordings and outcomes",affected:"Calls with missing recordings or outcomes",unaffected:"Calls with recordings and outcomes",rate:"Missing record rate"},
  "problem-26": {total:"Lead records requiring CRM updates",affected:"Lead details not updated in CRM",unaffected:"Lead details updated in CRM",rate:"Missing update rate"},
  "problem-23": {total:"Invoices requiring follow-up",affected:"Invoices not followed up regularly",unaffected:"Invoices followed up regularly",rate:"Irregular invoice follow-up rate",unit:"Invoices"},
  "problem-28": {total:"Total tasks",affected:"Tasks affected by employee overload",unaffected:"Tasks not affected by employee overload",rate:"Affected task rate",time:"staff",actual:"Required staff hours",actualKey:"hours",compareUnit:"hrs",target:"Available staff hours"},
};
const unaffectedRates=["Answered call rate","Answered call rate","Completed booking rate","Routed urgent call rate","Timely response rate","Called lead rate","Timely qualification rate","Follow-up rate","Called old lead rate","Regular follow-up rate","Contacted warm old lead rate","Sent reminder rate","Confirmed appointment rate","Attendance rate","Prompt rescheduling rate","Filled slot rate","Other question rate","Prompt answer rate","Other question rate","Non-manual task rate","Prompt request handling rate","Sent payment reminder rate","Regular invoice follow-up rate","Review request rate","Complete record rate","Completed update rate","Visible activity rate","Unaffected task rate","Handled objection rate","No language barrier rate"];
const field=(key:string,label:string,unit:string,general=false):Field=>({key,label,unit,general});
// One Discovery problem can retain multiple independent historical measurement scopes.
export const discoveryProblemId=(id:string)=>id==="problem-13"?"problem-12":id;
export const calculationConfigs: Config[] = problemCategories.flatMap(category => category.problemIds.flatMap(id=>id==="problem-12"?[id,"problem-13"]:[id]).map(id=>{
  const problem=problems.find(p=>p.id===discoveryProblemId(id))!;
  if(id==="problem-28"){
    const fields:Record<Section,Field[]>={Quantity:[],Time:[field("months","Duration of the problem","months",true),field("workHours","Total employee working hours","hrs",true),field("wasteHours","Wasted employee time","hrs"),field("nonWasteHours","Non-wasted employee time","hrs"),field("wasteAverage","Average time wasted per occurrence","min")],Frequency:[field("wasteOccurrences","Occurrences of wasted employee time","Occurrences"),field("days","Measurement period","Days"),field("wasteDaily","Average occurrences of wasted employee time","/day")],Comparison:[field("wastePct","Percentage of employee time wasted","%"),field("nonWastePct","Percentage of employee time not wasted","%")],Money:[]};
    for(const section of sectionOrder)fields[section]=fields[section].map(f=>normalizeField(id,f));
    return {id,name:problem.name,category:category.title,fields,example:{months:String(30*12/365),workHours:"400",wasteHours:"120",wasteDaily:"8"},reference:"prior-discussion" as const};
  }
  const s=specs[id]; if(!s)throw new Error("Missing quantification config: "+id);
  const unit=s.unit??"Units";
  const available=new Set<Section>(s.sections??["Quantity","Time","Frequency","Comparison",...(s.money?["Money" as const]:[])]);
  available.add("Time");
  const fields:Record<Section,Field[]>={Quantity:[],Time:[],Frequency:[],Comparison:[],Money:[]};
  if(available.has("Quantity")) fields.Quantity=[field("total",s.total,unit,true),field("affected",s.affected,unit),field("unaffected",s.unaffected,unit),field("affectedPct",s.rate,"%"),field("unaffectedPct",unaffectedRates[Number(id.split("-")[1])-1],"%")];
  fields.Time=[field("months","How long has this been happening for?","months",true)];
  const timePopulation=s.time==="recorded"?"recordedUnits":s.time?"affected":undefined;
  if(s.time==="recorded") fields.Time.push(field("recordedUnits","Units with recorded duration",unit,true),field("hours","Total recorded duration","hrs",true),field("averageMinutes",s.actual??"Average time per unit","min"));
  if(s.time==="affected") fields.Time.push(field("hours","Total time for affected quantity","hrs",true),field("averageMinutes",({"problem-15":"Average rescheduling time","problem-19":"Average time per repeated question"} as Record<string,string>)[id]??"Average time per unit","min"));
  if(s.time==="staff") fields.Time.push(field("hours","Required staff hours","hrs",true),field("averageMinutes","Average time per unit","min"),field("target","Available staff hours","hrs"));
  if(available.has("Frequency")) fields.Frequency=[field("affected",s.affected,unit,true),field("days","Measurement period","Days"),field("daily","Affected quantity per day","/day")];
  const actualKey=available.has("Comparison")?(s.actualKey??"affected"):undefined;
  const compUnit=s.compareUnit??unit;
  if(actualKey) fields.Comparison=[field(actualKey,s.actual??s.affected,compUnit,true),field("target",s.target??({"problem-5":"Target response time","problem-7":"Target qualification time","problem-18":"Target response time"} as Record<string,string>)[id]??"Target value",compUnit),field("difference","Difference",compUnit),field("targetPct","Percentage of target","%")];
  if(available.has("Money")&&s.money) fields.Money=[field("moneyTotal",s.money[0],"Currency",true),field("moneyAverage",s.money[1],"Currency/unit")];
  for(const section of sectionOrder) fields[section]=fields[section].map(f=>normalizeField(id,f));
  const example:Record<string,string>={total:"100",affected:"20",months:"3"};
  // The frequency measurement period is derived from the example duration.
  if(timePopulation){if(timePopulation==="recordedUnits")example.recordedUnits="10";example.averageMinutes="15";}
  if(actualKey)example.target=actualKey==="hours"?"8":actualKey==="averageMinutes"?"10":"10";
  if(fields.Money.length)example.moneyAverage="50";
  return {id,name:id==="problem-13"?"Unconfirmed appointments":problem.name,category:category.title,fields,timePopulation,actualKey,moneyPopulation:fields.Money.length?"affected":undefined,example,reference:s.reference??"reconstructed"};
}));

// Only Discovery problems appear in the main problem selector.
export const configs=calculationConfigs.filter(c=>c.id!=="problem-13");
