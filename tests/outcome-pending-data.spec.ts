import {test,expect} from "@playwright/test";
import {outcomeStatus,historicalComparisons,projectionComparisons} from "../app/presentation/outcome-data";
import type {OutcomeSnapshot} from "../app/presentation/outcome-snapshot";

test("missing quantities are pending, not unsupported",()=>{
 expect(outcomeStatus(false)).toBe("pending");
 expect(outcomeStatus(false,false)).toBe("unsupported");
 expect(outcomeStatus(true,false)).toBe("available");
 expect(outcomeStatus(true,true)).toBe("available");
});

test("historical and scenario comparisons are independent, including zero and cleared values",()=>{
 const snapshot:OutcomeSnapshot={scope:"problem-5",currency:"AED",fx:1,active:"Buyers",now:{attendanceClose:25},targets:[{name:"Buyers",period:"Monthly",values:{change:20},requirements:{leads:100,bookings:30,closes:20}}],investmentTargets:{},scenarios:{"problem-5":{solutionCloses:25}}};
 const solutions={"problem-5":["speed"]};
 expect(historicalComparisons(snapshot,{},solutions).some(x=>x.record.id==="solar-book"&&x.required===30)).toBe(true);
 expect(projectionComparisons(snapshot,solutions).some(x=>x.key==="solutionCloses"&&x.actual===25&&x.required===20)).toBe(true);
 expect(projectionComparisons({...snapshot,scenarios:{"problem-5":{solutionCloses:0}}},solutions).some(x=>x.actual===0)).toBe(true);
 expect(projectionComparisons({...snapshot,scenarios:{}},solutions)).toEqual([]);
 expect(historicalComparisons({...snapshot,targets:[]},{},solutions)).toEqual([]);
});

test("Outcome keeps missing numerical scripts active and crosses only unsupported evidence",async({page})=>{
 await page.goto("/");
 const discovery=page.locator(".discovery-page:not(.pitch-page)");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await page.getByRole("button",{name:"Outcome",exact:true}).click();
 const outcome=page.locator(".pr-outcome");
 const heading=(letter:string)=>outcome.locator('[data-outcome-section="'+letter+'"]');
 for(const letter of "ABCDEFGHIJ"){
  await expect(heading(letter)).toBeVisible();
  await expect(heading(letter)).not.toHaveClass(/pr-missing-strike/);
 }
 await page.getByRole("link",{name:"Discovery",exact:true}).click();
 await discovery.locator('[data-problem="problem-24"] .problem-confirm input').check();
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await expect(heading("G")).toHaveAttribute("data-outcome-status","unsupported");
 await expect(heading("G")).toHaveClass(/pr-missing-strike/);
 for(const letter of ["A","B","C","D","I","J"])await expect(heading(letter)).not.toHaveClass(/pr-missing-strike/);
 await page.getByRole("link",{name:"Discovery",exact:true}).click();
 await discovery.locator('[data-problem="problem-1"] .problem-confirm input').check();
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await expect(heading("G")).toHaveAttribute("data-outcome-status","available");
 await expect(heading("G")).not.toHaveClass(/pr-missing-strike/);
 await expect(outcome.locator("input:not([type=checkbox]),select")).toHaveCount(0);
});
