import { expect, test } from "@playwright/test";
import { expectSound } from "./helpers";

const pages = { "/": "constellation of dreams", "/about": "More than just a school", "/admissions": "Apply for a place", "/news": "News from school", "/contact": "Talk to us", "/login": "Welcome back", "/signup": "Create a family account" };

for (const [path, heading] of Object.entries(pages)) {
  test(`${path} opens cleanly`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
    await expectSound(page);
    await page.setViewportSize({ width: 360, height: 740 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    expect(errors).toEqual([]);
  });
}

test("the menu leads to every page", async ({ page, isMobile }) => {
  await page.goto("/");
  for (const [name, path] of [["About", "/about"], ["Contact", "/contact"], ["Family sign in", "/login"]] as const) {
    if (isMobile) await page.getByText("Menu", { exact: true }).click();
    await page.getByRole("navigation", { name: /^Main/ }).getByRole("link", { name }).click();
    await expect(page).toHaveURL(path);
    if (isMobile && path !== "/login") await expect(page.getByRole("navigation", { name: "Main menu" })).toBeHidden();
  }
});

test("an enquiry points out mistakes, keeps the answers, then sends", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Bola Ade");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByLabel("What is it about?").selectOption("Admissions");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByText("Enter a message")).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveValue("Bola Ade");
  await expect(page.getByLabel("What is it about?")).toHaveValue("Admissions");
  await expectSound(page);
  await page.getByLabel("Email").fill("bola@example.com");
  await page.getByLabel("Message").fill("Can we visit?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status")).toContainText("Your message has reached the school office");
});

test("forms work without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("No Script");
  await page.getByLabel("Email").fill("noscript@example.com");
  await page.getByLabel("What is it about?").selectOption("Admissions");
  await page.getByLabel("Message").fill("Hello");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status")).toContainText("Thank you");
  await context.close();
});

test("unknown pages, headers, robots and sitemap", async ({ page, request }) => {
  const missing = await page.goto("/nope");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("not on the map");
  await expectSound(page);
  const home = await request.get("/");
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(home.headers()["x-powered-by"]).toBeUndefined();
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/admissions");
  expect((await request.get("/opengraph-image")).headers()["content-type"]).toBe("image/png");
});
