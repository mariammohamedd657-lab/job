"use client";
import { useState, type ReactNode } from "react";
import "./objection-handling.css";

type Choice = [string, string];
type Node = {title:string;kind:string;script:string;options:Choice[];concern?:boolean;prompt?:string;example?:string;note?:string;beliefs?:boolean;focus?:number;groups?:{title:string;color:string;options:Choice[]}[]};
const resolved:Choice[]=[["I'm ready to move forward.","reclose"],["Another concern","revealed"],["I'm still not convinced.","unresolved"]];
const beliefs=[["Method","The method is the best way to achieve their desired outcome."],["Product","Your product is the best way to obtain or implement that method."],["Outcome","Your offer can deliver the desired outcome."],["Timing","Now is the right time to move forward."]];
const nodes:Record<string,Node>={
price:{title:"Price drop",kind:"Original script",script:"And the investment to get you to {outcome} is {price}.",options:[["I'm ready to move forward.","ready"],["[Objection]","isolate"]]},
isolate:{title:"Isolate",kind:"Original script",script:"I completely understand that. Can I ask you an honest question?\n\nLet's say money was no object. Do you feel as though {offer} is exactly what you need to achieve {outcome}?",options:[["Yes","double"],["No / I guess","scale"]]},
double:{title:"Double tie-down",kind:"Original script",script:"Got you. So aside from {concern}, there's nothing else stopping you from being 100% certain that this is exactly what you need to achieve {outcome}?",options:[["Yes","revealed"],["No","additionalConcern"]],concern:true},
additionalConcern:{title:"Additional concern",kind:"Your approved wording",script:"Got you. And what else is stopping you from being 100% certain that this is exactly what you need?",concern:true,options:[]},
scale:{title:"Establish their level of certainty",kind:"Original script",script:"Okay, cool. So I'm curious, on a scale of one to ten, one being, you know, I want to get off the phone with this dude, and ten being this is exactly what I need, where do you feel like you land exactly in terms of {offer} getting you to {outcome}?",options:[["Higher than 8","above"],["Less than 8","below"]]},
below:{title:"Certainty below 8",kind:"Original script",script:"Understood. And what specifically is stopping you from being an eight plus?",prompt:"What happens next?",options:[["Objection revealed","revealed"]],example:"Initial objection: I need to think about it.\n\nProspect: I just think this is the same as this other program that I bought, and I didn't get the result.\n\nReal objection: Previous negative experience."},
above:{title:"Certainty above 8",kind:"Original script",script:"So you're {percent}% certain that {offer} is going to get you to {outcome}, just based on your answer, right?\n\nSo can I ask you an honest question? I mean, what's stopping you from moving forward? I'm curious.",prompt:"What happens next?",options:[["Objection revealed","revealed"]],example:"Prospect gives a score of 9.\n\nProspect: I've been burnt so bad in the past from other programs. I'm just nervous that this is going to be the same.\n\nReal objection: Uncertainty about achieving the promised outcome based on past experiences."},
revealed:{title:"Real objection revealed",kind:"Classification",script:"Objection revealed",prompt:"Categorise?",options:[["Uncertainty","uncertainty"],["Financial","financial"],["Partner or spouse","partner"]]},
uncertainty:{title:"Identify uncertainty",kind:"Your approved wording",script:"Are you uncertain about the method, or the product, or the outcome, or the timing?",options:[["Method","method"],["Product","product"],["Outcome","result"],["Timing","timing"]]},
method:{title:"Address uncertainty about the method",kind:"Suggested wording",script:"Got you. So what specifically makes you feel that this method isn't the best way for you to achieve {outcome}?\n\n[Address their specific concern with relevant evidence.]\n\nDoes that clarify how this method could help you achieve {outcome}?",beliefs:true,focus:0,options:resolved},
product:{title:"Address uncertainty about the product",kind:"Suggested wording",script:"Got you. So what specifically about {offer} makes you feel that it might not be the best way for you to achieve {outcome}?\n\n[Address their specific concern with relevant evidence.]\n\nDoes that clarify how our solution is different?",beliefs:true,focus:1,options:resolved},
result:{title:"Address uncertainty about the outcome",kind:"Suggested wording",script:"Got you. So what specifically makes you uncertain that we'd be able to get you to {outcome}?\n\n[Address their specific concern with relevant evidence.]\n\nDoes that address your concern about the outcome?",beliefs:true,focus:2,options:resolved},
timing:{title:"Address uncertainty about the timing",kind:"Suggested wording",script:"Got you. So what specifically about your current situation makes you feel that now isn't the right time to move forward?\n\nWhat would need to change for it to become the right time for you?",beliefs:true,focus:3,options:resolved},
financial:{title:"Double tie-down",kind:"Original script",script:"Got you. So aside from {concern}, there's nothing else stopping you from being 100% certain that this is exactly what you need to achieve {outcome}?",concern:true,options:[["Yes","financialType"],["No","additionalConcern"]]},
financialType:{title:"Type of financial objection",kind:"Suggested wording",script:"Got you. So is it just a matter of how we'd need to structure the investment for it to work for you, or is it that you genuinely don't have sufficient funds to move forward right now?",groups:[{title:"Logistical",color:"#729ED8",options:[["I have the money but I need a different payment structure.","logistical"],["I have the money but I can't access it now.","funds"]]},{title:"Conditional",color:"#D98B80",options:[["I cannot afford to move forward now.","financialConditional"]]}],options:[]},
logistical:{title:"Logistical financial objection",kind:"Suggested wording",script:"Okay, cool. So what would the payment structure need to look like for it to work for you?",options:[["I'd need to split the investment into payments.","payment"]]},
payment:{title:"Introduce a payment plan",kind:"Illustrative script from training",script:"Okay, cool, man. Well, you know, what would you say if I can actually do a four-pay?",note:"He explicitly says that this isn't the exact language pattern he would recommend using. Payment negotiation is covered in another training. Four-pay is an example, not a required payment structure.",options:[["Yeah, that would work for me.","reclose"],["I'd need a different payment structure.","logistical"],["I still wouldn't be able to afford it.","financialConditional"],["Another concern","revealed"]]},
funds:{title:"Resolve access to funds",kind:"Suggested wording",script:"Got you. So when would you realistically be able to access those funds?",options:[["I'll be able to access them at a later date.","followup"]]},
financialConditional:{title:"Conditional financial objection",kind:"Suggested wording",script:"Understood. Is there a payment structure that would realistically make this affordable for you, or would the investment still be beyond what you're able to afford right now?",options:[["A different payment structure could make it work.","logistical"],["I cannot afford to move forward now.","conditional"]]},
partner:{title:"Identify the decision-making obstacle",kind:"Your approved wording",script:"Are you letting them know that you're moving forward, or are you asking them whether you can move forward?",options:[["I'm letting them know.","inform"],["I'm asking whether I can move forward.","approval"]]},
inform:{title:"Informing the other party",kind:"Suggested wording",script:"Got you. So you're comfortable moving forward, and it's just a matter of letting them know, right?",options:[["I'm ready to move forward.","reclose"]]},
approval:{title:"Seeking the other party's approval",kind:"Suggested wording",script:"Got you. Would you prefer to have a conversation with them yourself, or would it make sense for us to get them on a call as well so we can go through everything together and answer any questions they might have?",options:[["I'd prefer to explain everything to them myself.","explain"],["I think it would be better to have them on a call with us.","jointCall"]]},
explain:{title:"Help the prospect explain the offer",kind:"Suggested wording",script:"Okay, cool. So when you have that conversation with them, what questions or concerns do you think they're likely to have?\n\nIs there anything I can clarify for you now that would help you explain everything to them?",options:[["We've discussed it, and they're happy for me to move forward.","reclose"],["I'll speak to them and get back to you.","followup"],["Actually, I think it would be better if we all got on a call.","jointCall"]]},
reclose:{title:"Return to the close",kind:"Suggested wording",script:"Got you. So now that we've addressed that, is there anything else stopping you from moving forward?",note:"He does not provide a specific re-closing script.",options:[["I'm ready to move forward.","ready"],["Another concern","isolate"],["I'm still not ready to move forward.","unresolved"]]},
ready:{title:"Ready to move forward",kind:"Complete",script:"The prospect is ready to move forward.",options:[]},
conditional:{title:"Genuine financial limitation",kind:"Suggested wording",script:"Understood. In that case, it probably makes more sense for us to reconnect when you're in a position where the investment is financially viable for you.",options:[]},
jointCall:{title:"Arrange a joint follow-up",kind:"Suggested wording",script:"When would be a good time for us to get together with both of you on the call?",options:[]},
followup:{title:"Arrange a follow-up",kind:"Suggested wording",script:"Okay, cool. So when would be a good time for us to reconnect?",options:[]},
unresolved:{title:"Objection unresolved",kind:"Suggested wording",script:"Understood. So what specifically is still holding you back from moving forward?",options:[["Another concern","revealed"],["I'd prefer to reconnect at a later date.","followup"]]}
};
type Entry={id:string;concern:string;selected?:string};
function Icon({name,size=16,className=""}:{name:string;size?:number;className?:string}){
 const paths:Record<string,ReactNode>={
 branch:<><path d="M6 3v12m0 0a9 9 0 0 0 9-9"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/></>,
 reset:<><path d="M3 12a9 9 0 1 1 2.6 6.4M3 12V4m0 8h8"/></>,
 left:<path d="m12 19-7-7 7-7M5 12h14"/>,
 right:<path d="m12 5 7 7-7 7M19 12H5"/>,
 down:<path d="M12 5v14m-7-7 7 7 7-7"/>,
 chevron:<path d="m9 18 6-6-6-6"/>,
 settings:<><path d="M4 7h3m4 0h9M4 12h10m4 0h2M4 17h3m4 0h9"/><circle cx="9" cy="7" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="17" r="2"/></>,
 message:<path d="M7.9 20A9 9 0 1 0 4 16.1L3 21z"/>,
 copy:<><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>,
 check:<><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></>,
 help:<><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.4 1.6c-1.4.9-1.9 1.4-1.9 2.4m0 3h.01"/></>,
 wallet:<><path d="M20 8V5H5a2 2 0 0 0-2 2v12h17v-4M3 8h17"/><rect x="14" y="10" width="8" height="6" rx="2"/><path d="M17 13h.01"/></>,
 users:<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 3.2a4 4 0 0 1 0 7.6"/><circle cx="9" cy="7" r="4"/></>,
 alert:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5m0 4h.01"/></>,
 target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
 circle:<circle cx="12" cy="12" r="9"/>,
 book:<><path d="M12 7v14M3 5c3-1 6-1 9 2 3-3 6-3 9-2v14c-3-1-6-1-9 2-3-3-6-3-9-2z"/></>,
 repeat:<path d="m17 2 4 4-4 4m4-4H7a4 4 0 0 0-4 4m4 12-4-4 4-4m-4 4h14a4 4 0 0 0 4-4"/>
 };
 return <svg className={"oh-icon "+className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
export default function ObjectionHandling(){
 const [path,setPath]=useState<Entry[]>([{id:"price",concern:""}]);
 const [position,setPosition]=useState(0);
 const [offer,setOffer]=useState("");
 const [outcome,setOutcome]=useState("");
 const [price,setPrice]=useState("");
 const [percent,setPercent]=useState("");
 const [customize,setCustomize]=useState(false);
 const [examples,setExamples]=useState(false);
 const entry=path[position],current=entry.id,h=nodes[current];
 const script=h.script.replaceAll("{offer}",offer||"[offer]").replaceAll("{outcome}",outcome||"[desired outcome]").replaceAll("{price}",price||"[price]").replaceAll("{concern}",entry.concern||"[their concern]").replaceAll("{percent}",percent||"[percentage]");
 const go=(opt:Choice)=>{const next=opt[1];const repeat=opt[0]==="No"&&(current==="double"||current==="financial");setPath([...path.slice(0,position),{...entry,selected:opt[0]},{id:next,concern:repeat||next==="isolate"?"":entry.concern||""}]);setPosition(position+1);setExamples(false)};
 const back=()=>{setPosition(p=>Math.max(0,p-1));setExamples(false)};
 const forward=()=>{if(current==="additionalConcern"&&(position>=path.length-1||path[position+1].concern!==entry.concern)){go(["Next step","double"]);return}setPosition(p=>Math.min(path.length-1,p+1));setExamples(false)};
 const reset=()=>{setPath([{id:"price",concern:""}]);setPosition(0);setPercent("");setExamples(false)};
 const choice=(opt:Choice,i:number)=><button type="button" className={"oh-choice"+(entry.selected===opt[0]?" oh-choice-selected":"")} key={opt[0]} aria-pressed={entry.selected===opt[0]} onClick={()=>go(opt)}>{current==="revealed"&&<span className={"oh-category oh-category-"+i}><Icon name={["help","wallet","users"][i]} size={20}/></span>}<span className="oh-choice-label">{current==="revealed"||opt[0]==="Objection revealed"?opt[0]:<><span className="oh-prospect-quote">“</span>{opt[0]}<span className="oh-prospect-quote">”</span></>}</span><Icon name="chevron" size={18} className="oh-chevron"/></button>;
 const previous=<button type="button" className="oh-outline" disabled={position===0} onClick={back}><Icon name="left"/>Previous step</button>;
 return <main className="oh-page"><div className="oh-content"><section className="oh-card" aria-label="Objection handling">
 <header className="oh-header"><h1><Icon name="branch" size={24}/>Objection handling</h1><button type="button" className="oh-ghost" onClick={reset}><Icon name="reset"/>Reset</button></header>
 <div className="oh-toolbar">
 {h.concern?<label className="oh-inline">Their concern:<input value={entry.concern} onChange={e=>{const value=e.target.value;setPath(old=>old.map((p,i)=>i===position?{...p,concern:value}:p))}} placeholder="Enter their concern"/></label>:current==="above"?<label className="oh-inline">Percentage:<input type="number" value={percent} onChange={e=>setPercent(e.target.value)} placeholder="e.g. 90"/></label>:null}
 <button type="button" className="oh-ghost oh-settings" aria-label="Customize scripts" aria-expanded={customize} onClick={()=>setCustomize(v=>!v)}><Icon name="settings" size={18}/></button></div>
 <h2 className={"oh-step-title"+(h.kind==="Classification"?" oh-revealed":"")}>{h.kind==="Classification"&&<Icon name="check" size={22}/>}{h.title}</h2>
 {h.kind==="Complete"?<div className="oh-script oh-complete"><div className="oh-script-top oh-green"><Icon name="check"/><span>PROCESS COMPLETE</span></div><strong>{h.script}</strong></div>:h.kind!=="Classification"&&<div className="oh-script"><p><span className="oh-script-quote">“</span>{script}<span className="oh-script-quote">”</span></p></div>}
 {h.beliefs&&<div className="oh-beliefs"><strong>Establish the necessary beliefs</strong>{beliefs.map((b,i)=>h.focus===i?<div className="oh-belief" key={b[0]}><Icon name={h.focus===i?"target":"circle"} className={h.focus===i?"oh-green":"oh-muted"}/><div><strong className={h.focus===i?"oh-green":""}>{b[0]}</strong><p>{b[1]}</p></div></div>:null)}</div>}
 {h.note&&<p className="oh-note">{h.note}</p>}
 {(h.groups||h.options.length>0)&&<div className={"oh-responses"+(h.kind==="Classification"?" oh-no-rule":"")}><strong className={h.prompt&&current!=="revealed"?undefined:"oh-prospect-label"}>{h.prompt||"Prospect:"}</strong>{h.groups?h.groups.map(group=><section key={group.title} className="oh-group" style={{borderColor:group.color}}><h3 style={{color:group.color}}><Icon name={group.title==="Logistical"?"wallet":"alert"} size={18}/>{group.title}</h3>{group.options.map(choice)}</section>):h.options.map(choice)}</div>}
 {h.example&&<><button type="button" className="oh-ghost oh-example-toggle" onClick={()=>setExamples(v=>!v)} aria-expanded={examples}><Icon name="book"/>{examples?"Hide training example":"View training example"}</button>{examples&&<div className="oh-example"><small>EXAMPLE — NOT PART OF THE UNIVERSAL SCRIPT</small><p>{h.example}</p></div>}</>}
 <footer className="oh-footer">{previous}<button type="button" className="oh-outline" disabled={current!=="additionalConcern"&&position>=path.length-1} onClick={forward}>Next step<Icon name="right"/></button></footer>
 {customize&&<div className="oh-customize"><strong>Customize scripts</strong><label>Offer name<input value={offer} onChange={e=>setOffer(e.target.value)} placeholder="Enter your offer"/></label><label>Prospect's desired outcome<input value={outcome} onChange={e=>setOutcome(e.target.value)} placeholder="Enter their desired outcome"/></label><label>Investment<input value={price} onChange={e=>setPrice(e.target.value)} placeholder="Enter the investment"/></label><button type="button" className="oh-outline oh-apply" onClick={()=>setCustomize(false)}>Apply to scripts</button></div>}
 </section></div></main>;
}
