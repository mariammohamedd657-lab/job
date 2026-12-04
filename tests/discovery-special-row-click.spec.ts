import {test,expect} from "@playwright/test";

test("special Discovery rows confirm from the full label area without toggling their controls",async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto("/");
 const discovery=page.locator(".discovery-page:not(.pitch-page)");
 for(const id of ["problem-29","problem-30","problem-28"]){
  const card=discovery.locator('[data-problem="'+id+'"]');
  const header=card.locator(".employee-cause-header");
  const checkbox=card.locator(".problem-confirm input");
  const trigger=header.locator(".cost-types-trigger");
  await header.scrollIntoViewIfNeeded();
  const bounds=await header.boundingBox();
  const popupBounds=await trigger.boundingBox();
  if(!bounds||!popupBounds)throw new Error("Missing header bounds");
  const x=(popupBounds.x+popupBounds.width+bounds.x+bounds.width)/2;
  expect(x).toBeGreaterThan(popupBounds.x+popupBounds.width);
  const y=bounds.y+bounds.height/2;
  await expect(checkbox).not.toBeChecked();
  await page.mouse.click(x,y);
  await expect(checkbox).toBeChecked();
  await page.mouse.click(x,y);
  await expect(checkbox).not.toBeChecked();
  await card.locator(".problem-confirm span").click();
  await expect(checkbox).toBeChecked();
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded","true");
  await expect(checkbox).toBeChecked();
  await page.keyboard.press("Escape");
  await card.locator(".problem-toggle").click();
  await expect(card.locator(".problem-toggle")).toHaveAttribute("aria-expanded","true");
  await expect(checkbox).toBeChecked();
  await card.locator(".problem-toggle").click();
  await expect(checkbox).toBeChecked();
 }
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 const method=page.locator(".pr-method");
 await expect(method.locator(".pr-problem")).toContainText("Unhandled objections");
 await method.getByRole("button",{name:"Next problem",exact:false}).click();
 await expect(method.locator(".pr-problem")).toContainText("Language barriers");
 await method.getByRole("button",{name:"Next problem",exact:false}).click();
 await expect(method.locator(".pr-problem")).toContainText("Employees overloaded / inefficient");
});
