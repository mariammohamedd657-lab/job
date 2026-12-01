import type {Config,Field} from "./config";
export type PopulationClassification="complete"|"disjoint"|"overlapping"|"unknown";
export const populationOptions:readonly {value:PopulationClassification;label:string}[]=[
 {value:"complete",label:"Complete, mutually exclusive"},
 {value:"disjoint",label:"Incomplete, mutually exclusive"},
 {value:"overlapping",label:"Overlapping populations"},
 {value:"unknown",label:"Completeness or overlap unknown"}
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
export function populationFields(c:Config):Field[]{
 if(!c.fields.Quantity.length)return [];
 const unit=c.fields.Quantity[0].unit;
 return [{key:"remaining",label:"Remaining unclassified "+unit.toLowerCase(),unit},{key:"remainingPct",label:"Remaining unclassified percentage",unit:"%"},{key:"overlap",label:"Quantity counted in both populations",unit},{key:"combined",label:"Total unique combined quantity",unit}];
}
export function activePopulationFields(c:Config,classification:PopulationClassification):Field[]{
 return populationFields(c).filter(f=>classification==="overlapping"||classification==="disjoint"&&["remaining","remainingPct"].includes(f.key));
}
