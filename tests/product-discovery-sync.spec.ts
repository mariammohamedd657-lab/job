import {test,expect} from "@playwright/test";
import {agents} from "../app/discovery/data";
import {confirmations} from "../app/presentation/product-data";

test("Product uses the confirmed Discovery solution list and existing Quantification goal",async({page})=>{
 await page.goto("/");
 const discovery=page.locator(".discovery-page:not(.pitch-page)");
 const card=(id:string)=>discovery.locator('[data-problem="'+id+'"]');
 for(const id of ["problem-1","problem-5","problem-28"]){
  await card(id).locator(".problem-confirm input").check();
  await card(id).locator(".problem-toggle").click();
 }
 await card("problem-28").getByRole("button",{name:"Employees overloaded / inefficient causes"}).click();
 await card("problem-28").getByRole("button",{name:"Manual payment follow-ups",exact:true}).click();
 await page.keyboard.press("Escape");
 const actual:string[]=[];
 for(const id of ["problem-1","problem-5","problem-28"]){
  const ids=await card(id).locator(".solution-entry").evaluateAll(els=>els.map(el=>el.getAttribute("data-solution")!));
  for(const agentId of ids)if(!actual.includes(agentId))actual.push(agentId);
 }
 expect(actual).toEqual(["inbound","speed","payments"]);
 await page.getByRole("link",{name:"Quantification",exact:true}).click();
 const targetPanel=page.locator(".inv-target");
 await targetPanel.getByRole("checkbox",{name:"Closes",exact:true}).check();
 await targetPanel.locator('[data-investment-quantity="target:Buyers:target"]').fill("50");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 const method=page.locator(".pr-method");
 await expect(method.getByRole("button",{name:"Prospect's desired outcome",exact:true})).toHaveCount(0);
 await expect(method.getByText("50 closes a month",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Product — Technical vehicle",exact:true}).click();
 const product=page.locator(".pr-product");
 const found:string[]=[];
 for(let i=0;i<actual.length;i++){
  const active=product.locator("[data-product-agent]");
  await expect(active).toContainText(agents[actual[i]].name);
  found.push(actual[i]);
  if(i<actual.length-1)await product.getByRole("button",{name:"Next problem",exact:false}).click();
 }
 expect(found).toEqual(actual);
 await expect(product.getByRole("button",{name:"Next problem",exact:false})).toBeDisabled();
 await expect(product.getByRole("button",{name:"Prospect's desired outcome",exact:true})).toHaveCount(0);
 await expect(product.getByText("50 closes a month",{exact:true})).toBeVisible();
 await expect(product.getByRole("button",{name:"Confirmation question",exact:true})).toHaveCount(0);
 await expect(product.getByText(confirmations[0],{exact:false})).toBeVisible();
 // Revisit Discovery: changes must immediately flow to the same Product panel.
 await page.getByRole("link",{name:"Discovery",exact:true}).click();
 await card("problem-5").locator(".problem-confirm input").uncheck();
 await card("problem-28").getByRole("button",{name:"Employees overloaded / inefficient causes"}).click();
 await card("problem-28").getByRole("button",{name:"Manual payment follow-ups",exact:true}).click();
 await card("problem-28").getByRole("button",{name:"Manual appointment management",exact:true}).click();
 await page.keyboard.press("Escape");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 // The current problem stays selected when its relevant agent changes.
 await expect(product.locator("[data-product-agent]")).toContainText("Appointment Guardian Agent");
 await product.getByRole("button",{name:"Previous problem",exact:false}).click();
 await expect(product.locator("[data-product-agent]")).toContainText("Inbound Agent");
 await product.getByRole("button",{name:"Next problem",exact:false}).click();
 await expect(product.getByRole("button",{name:"Next problem",exact:false})).toBeDisabled();
 await expect(product.getByText("50 closes a month",{exact:true})).toBeVisible();
});

test("Product narrows broad problems to common agents without changing Discovery",async({page})=>{
 await page.goto("/");
 const discovery=page.locator(".discovery-page:not(.pitch-page)");
 const card=(id:string)=>discovery.locator('[data-problem="'+id+'"]');
 const check=(id:string)=>card(id).locator(".problem-confirm input");
 // First confirm a problem with three possible solutions and no narrower context.
 await check("problem-3").check();
 await card("problem-3").locator(".problem-toggle").click();
 const ids=await card("problem-3").locator(".solution-entry").evaluateAll(els=>els.map(el=>el.getAttribute("data-solution")));
 expect(ids).toEqual(["inbound","speed","revival"]);
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await page.getByRole("button",{name:"Product — Technical vehicle",exact:true}).click();
 const product=page.locator(".pr-product");
 const shown=()=>product.locator("[data-product-agent]").evaluateAll(els=>els.map(el=>el.getAttribute("data-product-agent")));
 expect(await shown()).toEqual(ids);
 await page.getByRole("link",{name:"Discovery",exact:true}).click();
 await check("problem-1").check();
 await check("problem-5").check();
 await check("problem-30").check();
 await card("problem-30").locator(".problem-toggle").click();
 await expect(card("problem-30").locator(".solution-entry")).toHaveCount(7);
 await expect(card("problem-3").locator(".solution-entry")).toHaveCount(3);
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 // Language barriers is first in Discovery order.
 await expect(product.locator(".pr-problem")).toContainText("Language barriers");
 expect(await shown()).toEqual(["inbound","speed"]);
 await expect(product.locator("[data-product-outcomes]")).toHaveCount(2);
 await expect(product.getByRole("button",{name:"Amira Dermatology & Aesthetics — Inbound",exact:false})).toBeVisible();
 await expect(product.getByRole("button",{name:"Amira Dermatology & Aesthetics — Speed-to-lead",exact:false})).toBeVisible();
 await product.getByRole("button",{name:"All functions",exact:true}).click();
 expect(await shown()).toEqual(["inbound","speed"]);
 await product.getByRole("button",{name:"Personalized",exact:true}).first().click();
 await product.getByRole("button",{name:"Next problem",exact:false}).click();
 await expect(product.locator(".pr-problem")).toContainText("Missed calls");
 expect(await shown()).toEqual(["inbound"]);
 await product.getByRole("button",{name:"Next problem",exact:false}).click();
 await expect(product.locator(".pr-problem")).toContainText("Slow response to new leads");
 expect(await shown()).toEqual(["speed"]);
 await product.getByRole("button",{name:"Next problem",exact:false}).click();
 await expect(product.locator(".pr-problem")).toContainText("Missed bookings during calls");
 expect(await shown()).toEqual(["inbound","speed"]);
 await expect(product.locator("[data-product-outcomes]")).toHaveCount(2);
 await expect(product.locator(".pr-branch")).not.toContainText("book appointments with previous leads");
 await page.getByRole("link",{name:"Discovery",exact:true}).click();
 await check("problem-5").uncheck();
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 expect(await shown()).toEqual(["inbound"]);
});

test("Method F and Product D follow changes to the original Quantification target",async({page})=>{
 await page.goto("/");
 await page.locator('.discovery-page:not(.pitch-page) [data-problem="problem-1"] .problem-confirm input').check();
 await page.getByRole("link",{name:"Quantification",exact:true}).click();
 const panel=page.locator(".inv-target");
 await panel.getByRole("checkbox",{name:"Closes",exact:true}).check();
 const input=panel.locator('[data-investment-quantity="target:Buyers:target"]');
 await input.fill("50");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 const method=page.locator(".pr-method");
 const methodHeading=method.getByRole("heading",{name:"F. Connect the method to the prospect's desired outcome",exact:true});
 const methodQuote=methodHeading.locator("xpath=following-sibling::*[1]");
 await expect(methodQuote).toHaveClass("pr-quote");
 await expect(methodQuote).toContainText("50 closes a month");
 await page.getByRole("button",{name:"Product — Technical vehicle",exact:true}).click();
 const product=page.locator(".pr-product");
 const productQuote=product.getByRole("heading",{name:"D. Connect those outcomes to the prospect's desired outcome",exact:true}).locator("xpath=following-sibling::*[1]");
 await expect(productQuote).toContainText("50 closes a month");
 await page.getByRole("link",{name:"Quantification",exact:true}).click();
 await input.fill("75");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await expect(productQuote).toContainText("75 closes a month");
 await page.getByRole("button",{name:"Method — Underlying thesis",exact:true}).click();
 await expect(methodQuote).toContainText("75 closes a month");
 await page.getByRole("link",{name:"Quantification",exact:true}).click();
 await panel.getByRole("checkbox",{name:"Closes",exact:true}).uncheck();
 await panel.getByRole("checkbox",{name:"Operating costs",exact:true}).check();
 await panel.locator('[data-investment-quantity="target:Monthly costs:target"]').fill("20000");
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await expect(methodQuote).toContainText("reduce your operating costs to AED 20,000 a month");
 await page.getByRole("button",{name:"Product — Technical vehicle",exact:true}).click();
 await expect(productQuote).toContainText("reduce your operating costs to AED 20,000 a month");
});
