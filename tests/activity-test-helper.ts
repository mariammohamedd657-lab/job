import type { Locator } from "@playwright/test";
export async function chooseAllActivities(card:Locator){
 const trigger=card.getByRole("button",{name:/ activities$/});
 if(await trigger.count()){
  await trigger.click();
  for(const label of await card.locator(".cost-type-choice[aria-pressed=false]").allTextContents())await card.getByRole("button",{name:label,exact:true}).click();
  await trigger.press("Escape");
 }
}
