import type {Config,Field} from "./config";
export type PopulationClassification="complete"|"disjoint"|"overlapping"|"unknown"|"unverified";
// These are internal assumptions about the existing fields, not UI options.
// Incomplete classifications are not forced to exhaust their containing population.
// The booking and reminder definitions explicitly permit different counting units;
// without proof that the units match, no denominator identity is imposed.
const incomplete=new Set([5,7,10,14,18,20,21,23,26,27]);
const unknown=new Set([15]);
const unverified=new Set([3,12,22]);
export function defaultPopulationClassification(c:Config):PopulationClassification{
 const n=Number(c.id.split("-")[1]);
 return unverified.has(n)?"unverified":unknown.has(n)?"unknown":incomplete.has(n)?"disjoint":"complete";
}
// Internal auxiliary variables only. They are never displayed, registered,
// manually entered, persisted or returned in the public result.
export function internalPopulationFields(c:Config,mode:PopulationClassification):Field[]{
 if(!c.fields.Quantity.length)return [];
 const unit=c.fields.Quantity[0].unit;
 const remaining=[{key:"remaining",label:"Remaining unclassified quantity",unit},{key:"remainingPct",label:"Remaining unclassified percentage",unit:"%"}];
 if(mode==="disjoint")return remaining;
 if(mode==="overlapping")return [...remaining,{key:"overlap",label:"Overlap",unit},{key:"combined",label:"Combined unique quantity",unit},{key:"overlapPct",label:"Overlap percentage",unit:"%"},{key:"combinedPct",label:"Combined unique percentage",unit:"%"}];
 return [];
}
