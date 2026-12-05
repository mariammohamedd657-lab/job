"use client";
import {useState,type ReactNode} from "react";
import type {OperationalPanel} from "./operational-data";
import {calculationConfigs} from "./config";
import {ContentRoutes,ContentResult,ContentRow} from "./FinancialImpacts";
import {operationalAlternatives,shortfallField,shortfallRoute,routeFields} from "./step2-content";
import {type Figures,type Result} from "./solver";
import NumericalInput, {resolveQuantity} from "./NumericalInput";
import { QuantityLimits } from "./QuantityLimits";
import "./operational.css";

function Icon({kind}:{kind:"check"|"link"|"calculator"|"chevron"}){
 const paths:Record<string,ReactNode>={check:<><circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="m8 12 3 3 5-6" stroke="#181818"/></>,link:<><path d="m10 13 4-4M8 15l-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0M13 9l1-1a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0"/></>,calculator:<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1m6 0h1M8 15h1m6 0h1M8 18h1m6 0h1"/></>,chevron:<path d="m6 9 6 6 6-6"/>};
 return <svg className="q-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}
type Props={shortfall:boolean;setShortfall:(value:boolean)=>void;problemId:string;panels:OperationalPanel[];raw:Figures;result:Result;show:boolean;setShow:(value:boolean)=>void;update:(key:string,value:string)=>void;setRaw:(next:Figures)=>void};
export default function OperationalImpacts({problemId,panels,raw,result,show,setShow,update,setRaw,shortfall,setShortfall}:Props){
 const [collapsed,setCollapsed]=useState<Record<string,boolean>>({});
 const [shortfallOpen,setShortfallOpen]=useState(true);
 const config=calculationConfigs.find(c=>c.id===problemId)!;
 if(!panels.length&&!(problemId==="problem-28"&&config.actualKey))return <div className="op-empty">No confirmed operational impacts.</div>;
 const resolved=(key:string)=>resolveQuantity(key,raw,result);
 const example=Object.assign({},...panels.map(p=>p.example??{})) as Figures;
 const reset=()=>{const next={...raw};for(const panel of panels)for(const field of [...panel.fields,...routeFields(operationalAlternatives(config,panel.id))])if(!("shared" in field)||!field.shared||panel.fields.some(f=>f.key===field.key))delete next[field.key];if(problemId==="problem-28")delete next[shortfallField.key];setRaw(next);};
 return <div className="op-impact-content">
  {problemId==="problem-28"&&config.actualKey&&<label className="step2-op-option"><input type="checkbox" className="step2-check" checked={shortfall} onChange={e=>setShortfall(e.target.checked)}/>Staff hour shortfall</label>}
  <div className="op-impact-panels">{panels.map(panel=>{
    const id=problemId+":"+panel.id,open=!collapsed[id],primary=panel.fields.find(f=>f.primary)!;
    const summary=resolved(panel.primaryKey);
    const supporting=panel.fields.filter(field=>field.key!==panel.primaryKey);
    const alternatives=operationalAlternatives(config,panel.id);
    const hasDetails=supporting.length>0||alternatives.length>0||!panel.verified;
    const resultBox=<div className="op-result op-editable-result"><label className="op-result-row"><span>{primary.label}</span><NumericalInput step="any" min={0} max={primary.unit==="%"?100:undefined} aria-label={primary.label} data-quantity={panel.primaryKey} value={summary.value} placeholder="—" className={"op-result-input"+(result.blocked.has(panel.primaryKey)?" q-invalid":summary.computed?" q-calculated":"")} onValueChange={value=>update(panel.primaryKey,value)}/><span>{primary.unit}</span></label><QuantityLimits quantity={panel.primaryKey} unit={primary.unit} result={result} value={summary.value} show={show}/>{show&&summary.computed&&<div className="q-formula">{result.calculated[panel.primaryKey]}</div>}</div>;
    if(!hasDetails)return <section className="op-direct-card" key={id} data-impact={panel.id}>{resultBox}</section>;
    return <section className="op-impact-card" key={id} data-impact={panel.id}>
      <button type="button" className="op-impact-toggle" aria-expanded={open} onClick={()=>setCollapsed(old=>({...old,[id]:open}))}><span className="op-result-tick"><Icon kind="check"/></span><span>{panel.name}</span><span className={"q-arrow "+(open?"q-open":"")}><Icon kind="chevron"/></span></button>
      <div className="op-impact-body" hidden={!open}>
        {supporting.length>0&&<div className="op-impact-fields">{supporting.map(field=>{
          const v=resolved(field.key);
          return <div className="q-field" key={field.key}>
            <label className={field.primary?"op-primary":field.shared?"q-general":""}><span>{field.shared&&<span className="op-linked-icon"><Icon kind="link"/></span>}{field.label}</span><NumericalInput step="any" min={/^(op:missed-payment-reminders|op:inconsistent-invoice-follow-ups):difference$/.test(field.key)?undefined:0} max={field.unit==="%"&&!/^(op:missed-payment-reminders|op:inconsistent-invoice-follow-ups):target-rate$/.test(field.key)?100:undefined} aria-label={field.label} data-quantity={field.key} value={v.value} placeholder="—" className={result.blocked.has(field.key)?"q-invalid":""} onValueChange={value=>update(field.key,value)}/><span className="q-unit">{field.unit}</span></label>
            <QuantityLimits quantity={field.key} unit={field.unit} result={result} value={v.value} show={show}/>
            {show&&v.computed&&<div className="q-formula">{result.calculated[field.key]}</div>}
          </div>;
        })}</div>}
        {!panel.verified&&<p className="op-pending">Supporting quantities and calculations pending approved configuration.</p>}
        <div className={supporting.length?"op-result-wrap":"op-result-wrap op-result-wrap-plain"}>{resultBox}</div>
        <ContentRoutes routes={alternatives} exclude={panel.fields.map(f=>f.key)} {...{raw,result,show,update}}/>
      </div>
    </section>;
  })}</div>
  {problemId==="problem-28"&&config.actualKey&&shortfall&&<section className="op-impact-card step2-shortfall" data-step2-impact="shortfall"><button type="button" className="op-impact-toggle" aria-expanded={shortfallOpen} onClick={()=>setShortfallOpen(!shortfallOpen)}><span className="op-result-tick"><Icon kind="check"/></span>Staff hour shortfall<span className={"q-arrow "+(shortfallOpen?"q-open":"")}><Icon kind="chevron"/></span></button>{shortfallOpen&&<div className="op-impact-body"><div className="step2-fields">{shortfallRoute.fields.map(field=><ContentRow key={field.key} field={field} primary={field.key===shortfallField.key} {...{raw,result,show,update}}/>)}</div>{show&&<div className="q-formula">{shortfallRoute.reference}<div>{shortfallRoute.condition}</div></div>}<ContentResult field={shortfallField} name="Staff hour shortfall" kind="operational" {...{raw,result}}/></div>}</section>}
  {result.errors.length>0&&<div className="q-errors" role="alert">{result.errors.map(e=><div key={e}>{e}</div>)}</div>}
  <div className="q-controls"><label><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/>Show calculations</label><div><button type="button" onClick={reset}>Reset</button><button type="button" disabled={!Object.keys(example).length} onClick={()=>setRaw({...raw,...example})}>Load example</button></div></div>
 </div>;
}
