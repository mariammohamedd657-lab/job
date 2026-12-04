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

test("multiple solutions remain separate within one problem branch",async({page})=>{
 await page.goto("/");
 const discovery=page.locator(".discovery-page:not(.pitch-page)");
 const card=(id:string)=>discovery.locator('[data-problem="'+id+'"]');
 for(const id of ["problem-1","problem-3"]){
  await card(id).locator(".problem-confirm input").check();
  await card(id).locator(".problem-toggle").click();
 }
 const ids=await card("problem-3").locator(".solution-entry").evaluateAll(els=>els.map(el=>el.getAttribute("data-solution")));
 expect(ids).toEqual(["inbound","speed","revival"]);
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 await page.getByRole("button",{name:"Product — Technical vehicle",exact:true}).click();
 const product=page.locator(".pr-product");
 await expect(product.locator(".pr-problem")).toContainText("Missed calls");
 await expect(product.locator("[data-product-agent]")).toHaveCount(1);
 await product.getByRole("button",{name:"Next problem",exact:false}).click();
 await expect(product.locator(".pr-problem")).toContainText("Missed bookings during calls");
 await expect(product.locator("[data-product-agent]")).toHaveCount(ids.length);
 await expect(product.locator("[data-product-outcomes]")).toHaveCount(ids.length);
 for(const agentId of ids){
  await expect(product.locator('[data-product-agent="'+agentId+'"]')).toContainText("book");
 }
 await expect(product.locator(".pr-branch")).not.toContainText("Connect and answer incoming calls");
 await expect(product.getByText("book appointments during incoming calls, book appointments with new leads and book appointments with previous leads",{exact:false})).toBeVisible();
 await expect(product.getByRole("button",{name:"Next problem",exact:false})).toBeDisabled();
 await product.getByRole("button",{name:"Previous problem",exact:false}).click();
 await expect(product.locator(".pr-problem")).toContainText("Missed calls");
});
