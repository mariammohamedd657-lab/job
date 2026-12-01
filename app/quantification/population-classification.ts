import type {Config,Field} from "./config";
export type PopulationClassification="complete"|"disjoint"|"overlapping"|"unknown"|"unverified";
export const populationOptions:readonly {value:PopulationClassification;label:string}[]=[
 {value:"complete",label:"Complete, mutually exclusive"},
 {value:"disjoint",label:"Incomplete, mutually exclusive"},
 {value:"overlapping",label:"Overlapping populations"},
 {value:"unknown",label:"Completeness or overlap unknown"},
 {value:"unverified",label:"Matching population not established"}
];
// The original binary classifications remain available when the business
// confirms matching units, reporting cutoff and exhaustive classification.
// Problems with known pending, incomplete or unclassified states default
// to the non-exhaustive model in the UI.
const incomplete=new Set([3,5,7,10,12,14,15,18,20,21,22,23,26,27]);
export const defaultPopulationClassification=(c:Config):PopulationClassification=>incomplete.has(Number(c.id.split("-")[1]))?"disjoint":"complete";
export function populationClassification(c:Config,raw:Record<string,string>):PopulationClassification{
 const chosen=populationOptions.find(x=>x.value===raw.populationClassification);
 return chosen?.value??defaultPopulationClassification(c);
}
// Each additional group has its own counting unit, denominator and rates.
// Secondary populations never alias the distinct entity counts.
export type EventPopulation={prefix:string;label:string;unit:string;total:string;affected:string;unaffected:string};
const eventPopulations:Record<string,EventPopulation>={
 "problem-3":{prefix:"booking",label:"Individual booking opportunities",unit:"Bookings",total:"Total intended individual bookings",affected:"Missed individual bookings",unaffected:"Completed individual bookings"},
 "problem-12":{prefix:"reminder",label:"Appointment reminder events",unit:"Reminder events",total:"Required appointment reminder events",affected:"Missed appointment reminder events",unaffected:"Sent appointment reminder events"},
 "problem-15":{prefix:"reschedule",label:"Rescheduling events",unit:"Rescheduling events",total:"Relevant rescheduling events",affected:"Time-consuming rescheduling events",unaffected:"Other completed rescheduling events"},
 "problem-22":{prefix:"paymentReminder",label:"Payment reminder events",unit:"Reminder events",total:"Required payment reminder events",affected:"Missed payment reminder events",unaffected:"Sent payment reminder events"}
};
export const eventPopulation=(c:Config)=>eventPopulations[c.id];
export const eventKeys=(p:EventPopulation)=>Object.fromEntries(["total","affected","unaffected","remaining","affectedPct","unaffectedPct","remainingPct"].map(k=>[k,p.prefix+":"+k])) as Record<"total"|"affected"|"unaffected"|"remaining"|"affectedPct"|"unaffectedPct"|"remainingPct",string>;
export function separatePopulationFields(c:Config):Field[]{
 const p=eventPopulation(c),fields:Field[]=[];
 if(p){
  const k=eventKeys(p);
  fields.push({key:k.total,label:p.total,unit:p.unit},{key:k.affected,label:p.affected,unit:p.unit},{key:k.unaffected,label:p.unaffected,unit:p.unit},{key:k.remaining,label:"Remaining unclassified "+p.unit.toLowerCase(),unit:p.unit},{key:k.affectedPct,label:p.affected+" percentage",unit:"%"},{key:k.unaffectedPct,label:p.unaffected+" percentage",unit:"%"},{key:k.remainingPct,label:"Remaining unclassified event percentage",unit:"%"});
 }
 if(c.id==="problem-25")fields.push({key:"missingRecordings",label:"Calls with missing recordings",unit:"Calls"},{key:"missingOutcomes",label:"Calls with missing outcomes",unit:"Calls"},{key:"missingBoth",label:"Calls with both recording and outcome missing",unit:"Calls"});
 return fields;
}
export function populationFields(c:Config):Field[]{
 if(!c.fields.Quantity.length)return [];
 const unit=c.fields.Quantity[0].unit;
 return [{key:"remaining",label:"Remaining unclassified "+unit.toLowerCase(),unit},{key:"remainingPct",label:"Remaining unclassified percentage",unit:"%"},{key:"overlap",label:"Quantity counted in both populations",unit},{key:"combined",label:"Total unique combined quantity",unit},{key:"overlapPct",label:"Overlap percentage",unit:"%"},{key:"combinedPct",label:"Combined unique percentage",unit:"%"},...separatePopulationFields(c)];
}
export function activePopulationFields(c:Config,classification:PopulationClassification):Field[]{
 const separate=new Set(separatePopulationFields(c).map(f=>f.key));
 return populationFields(c).filter(f=>separate.has(f.key)||classification==="overlapping"||classification==="disjoint"&&["remaining","remainingPct"].includes(f.key));
}
