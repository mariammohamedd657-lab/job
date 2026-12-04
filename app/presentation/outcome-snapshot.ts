// Read-only handoff from the existing Quantification graphs.
import type {Result} from "../quantification/solver";
import type {TargetName,TargetPeriod} from "../quantification/investment-model";
export type Numbers=Record<string,number|undefined>;
export type OutcomeTarget={name:TargetName;period:TargetPeriod;values:Numbers;requirements:Numbers;costRoute?:string};
export type OutcomeSnapshot={scope:string;currency:"AED"|"USD";fx:number;active?:TargetName;now:Numbers;targets:OutcomeTarget[];investmentTargets:Numbers;investmentRequirements?:Record<string,Numbers>;scenarios:Record<string,Numbers>};
export type ProblemNumbers={name:string;fields:{label:string;unit:string;value:number;key:string;estimated?:boolean}[];values:Numbers};
export type ProblemBank=Record<string,ProblemNumbers>;
export function safeValues(r:Result):Numbers{return Object.fromEntries(Object.entries(r.values).filter(([k,v])=>Number.isFinite(v)&&!r.blocked.has(k)));}
export function known(n:unknown):n is number{return typeof n==="number"&&Number.isFinite(n);}
