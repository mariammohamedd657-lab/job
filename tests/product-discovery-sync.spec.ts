import {test,expect} from "@playwright/test";
import {agents} from "../app/discovery/data";
import {confirmations} from "../app/presentation/product-data";

test("Product uses the confirmed Discovery solution list and existing Method goal",async({page})=>{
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
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 const method=page.locator(".pr-method");
 await method.getByRole("button",{name:"Prospect's desired outcome",exact:true}).click();
 await method.getByRole("combobox",{name:"Desired outcome"}).selectOption("closes");
 await method.getByRole("textbox",{name:"Target a month closes"}).fill("50");
 await method.getByRole("checkbox",{name:"Connect to broader business goal"}).check();
 await method.getByRole("textbox",{name:"Business goal"}).fill("open a second location");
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
 await expect(product.getByText("open a second location",{exact:true})).toBeVisible();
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
