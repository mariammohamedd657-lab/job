import {test,expect} from "@playwright/test";
import {problems,problemCategories} from "../app/discovery/data";
import {branches,evidence,cases} from "../app/presentation/method-data";

test("each selected Discovery problem displays its full Method branch",async({page})=>{
 test.setTimeout(120000);
 await page.goto("/");
 const discovery=page.locator(".discovery-page:not(.pitch-page)");
 const ordered=problemCategories.flatMap(c=>c.problemIds).map(id=>problems.find(p=>p.id===id)!);
 expect(ordered.length).toBe(20);
 for(const problem of ordered){await discovery.locator(".problem-confirm").filter({hasText:problem.name}).getByRole("checkbox").check();}
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 const presentation=page.locator(".pr-page");
 await presentation.getByRole("button",{name:"A. Explain what the method is"}).click();
 await expect(presentation.getByText("AI voice automation uses artificial intelligence",{exact:false})).toBeVisible();
 for(const [index,problem] of ordered.entries()){
  const branch=branches[problem.id];
  await expect(presentation.locator(".pr-problem")).toContainText(problem.name);
  await expect(presentation.locator(".pr-branch")).toContainText(branch.works.replace(/\s+/g," "));
  await expect(presentation.locator(".pr-comparison")).toHaveCount(branch.comparisons.length);
  for(const id of branch.e){await expect(presentation.getByRole("button",{name:evidence[id].name,exact:false})).toBeVisible();}
  for(const id of branch.c){const button=presentation.getByRole("button",{name:cases[id].name,exact:false});await expect(button).toBeVisible();await button.click();await expect(presentation.getByText(cases[id].results,{exact:false})).toBeVisible();await button.click();}
  if(!branch.c.length)await expect(presentation.getByRole("heading",{name:"E. Show case studies of businesses that achieved results using the method",exact:true})).toHaveClass("pr-empty-step");
  await expect(presentation.getByText(branch.confirm,{exact:false})).toBeVisible();
  await expect(presentation.getByText("F. Connect the method to the prospect's desired outcome",{exact:true})).toBeVisible();
  if(index<ordered.length-1)await presentation.getByRole("button",{name:"Next problem",exact:false}).click();
 }
 await expect(presentation.getByRole("button",{name:"Next problem",exact:false})).toBeDisabled();
 await presentation.getByRole("button",{name:"Previous problem",exact:false}).click();
 await expect(presentation.locator(".pr-problem")).toContainText(ordered[ordered.length-2].name);
});
