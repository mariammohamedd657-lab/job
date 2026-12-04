import {test,expect} from "@playwright/test";

test("financial classification skips the repeated double tie-down",async({page})=>{
 await page.goto("/objection-handling");
 const panel=page.locator(".oh-card");
 const choose=(name:string)=>panel.locator(".oh-choice").filter({hasText:name}).click();
 const title=panel.locator(".oh-step-title");
 await choose("[Objection]");
 await choose("Yes");
 await expect(title).toHaveText("Double tie-down");
 await panel.getByPlaceholder("Enter their concern").fill("Payment structure");
 await choose("Yes");
 await expect(title).toHaveText("Real objection revealed");
 await choose("Financial");
 await expect(title).toHaveText("Type of financial objection");
 await expect(panel.locator(".oh-group")).toHaveCount(2);
 await panel.getByRole("button",{name:"Previous step",exact:true}).click();
 await expect(title).toHaveText("Real objection revealed");
 await panel.getByRole("button",{name:"Next step",exact:true}).click();
 await expect(title).toHaveText("Type of financial objection");
});

test("financial classification after certainty assessment also goes directly to financial type",async({page})=>{
 await page.goto("/objection-handling");
 const panel=page.locator(".oh-card");
 const choose=(name:string)=>panel.locator(".oh-choice").filter({hasText:name}).click();
 await choose("[Objection]");
 await choose("No / I guess");
 await choose("Higher than 8");
 await choose("Objection revealed");
 await choose("Financial");
 await expect(panel.locator(".oh-step-title")).toHaveText("Type of financial objection");
 await expect(panel.locator(".oh-group")).toHaveCount(2);
});
