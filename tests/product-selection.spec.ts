import {test,expect} from "@playwright/test";
import {personalizedProductSolutions as resolve,solutionsForPitch,pitchVoiceAgentCount} from "../app/presentation/product-selection";
const c=(problemId:string,agentIds:string[],explicitlyScoped=false)=>({problemId,agentIds,explicitlyScoped});
test("narrower selected problems guide the broad Product branches",()=>{
 const input=[c("language",["inbound","speed","revival","guardian","support","payments","reviews"]),c("booking",["inbound","speed","revival"]),c("missed",["inbound"]),c("slow",["speed"])];
 const expected={missed:["inbound"],slow:["speed"],booking:["inbound","speed"],language:["inbound","speed"]};
 expect(resolve(input)).toEqual(expected);
 expect(resolve([...input].reverse())).toEqual(expected);
 expect(input[0].agentIds).toHaveLength(7);
});
test("standalone or non-overlapping problems retain candidates",()=>{
 expect(resolve([c("language",["inbound","speed"]),c("reviews",["reviews"])])).toEqual({language:["inbound","speed"],reviews:["reviews"]});
 expect(resolve([c("language",["inbound","speed"])]).language).toEqual(["inbound","speed"]);
});
test("explicitly chosen activities and causes stay visible",()=>{
 expect(resolve([c("missed",["inbound"]),c("language",["speed","payments"],true),c("overload",["inbound","speed","payments","reviews"])])).toEqual({missed:["inbound"],language:["speed","payments"],overload:["inbound","speed","payments"]});
});
test("equal-width alternatives do not contaminate each other",()=>{
 expect(resolve([c("a",["inbound","speed"]),c("b",["speed","revival"])] )).toEqual({a:["inbound","speed"],b:["speed","revival"]});
});

test("Investment counts only distinct voice agents in the shared pitch selection",()=>{
 const confirmed={"problem-1":true,"problem-5":true,"problem-30":true};
 expect(solutionsForPitch(confirmed)["problem-30"]).toEqual(["inbound","speed"]);
 expect(pitchVoiceAgentCount(confirmed)).toBe(2);
 expect(pitchVoiceAgentCount({...confirmed,"problem-25":true,"problem-26":true})).toBe(2);
 expect(pitchVoiceAgentCount({...confirmed,"problem-9":true})).toBe(3);
 expect(pitchVoiceAgentCount({...confirmed,"problem-12":true,"problem-9":true})).toBe(4);
 expect(pitchVoiceAgentCount({"problem-1":true,"problem-30":true})).toBe(1);
 expect(pitchVoiceAgentCount(confirmed,{"problem-30":["Payment collection"]})).toBe(3);
 expect(pitchVoiceAgentCount({})).toBe(0);
 expect(pitchVoiceAgentCount({"problem-30":true})).toBe(7);
});
