import {test,expect,type Locator} from "@playwright/test";
test("missing Presentation data keeps its original text with a black strikethrough on the step and message",async({page})=>{
 await page.goto("/");
 const discovery=page.locator(".discovery-page:not(.pitch-page)");
 await discovery.locator('[data-problem="problem-12"] .problem-confirm input').check();
 await page.getByRole("link",{name:"Presentation",exact:true}).click();
 const method=page.locator(".pr-method");
 const crossed=async(locator:Locator)=>{
  await expect(locator).toBeVisible();
  await expect(locator).toHaveCSS("text-decoration-line","line-through");
  await expect(locator).toHaveCSS("text-decoration-color","rgb(0, 0, 0)");
 };
 await crossed(method.getByRole("heading",{name:"E. Show case studies of businesses that achieved results using the method",exact:true}));
 await crossed(method.getByText("No directly relevant case study available yet",{exact:false}));
 await expect(method.getByRole("heading",{name:"D. Support your claims with factual evidence",exact:true})).not.toHaveClass("pr-missing-strike");
 await page.getByRole("button",{name:"Product — Technical vehicle",exact:true}).click();
 const product=page.locator(".pr-product");
 await crossed(product.getByRole("heading",{name:"H. Support your claims with factual evidence and case studies",exact:true}));
 await crossed(product.getByText("No directly relevant measured client case study available yet.",{exact:true}));
 await crossed(product.getByText("No previous solution to address.",{exact:true}));
 const heading=product.getByRole("heading",{name:"F. Explain why the prospect's previous solutions failed",exact:true});
 await crossed(heading);
 await product.getByRole("button",{name:"Previous solution",exact:true}).click();
 await product.getByRole("combobox",{name:"Previous solution",exact:true}).selectOption("1");
 await product.getByRole("checkbox",{name:"Prospect confirmed this shortcoming",exact:true}).check();
 await expect(heading).not.toHaveClass("pr-missing-strike");
 await expect(product.getByRole("heading",{name:"G. Explain why your product is different from those previous solutions",exact:true})).not.toHaveClass("pr-missing-strike");
});
