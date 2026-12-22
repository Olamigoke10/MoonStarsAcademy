import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

let n = 0;
export const uniqueEmail = () => `e2e-${process.pid}-${Date.now()}-${++n}@example.com`;
export const password = "a long password";

export async function signUp(page: Page, email = uniqueEmail()) {
  await page.goto("/signup");
  await page.getByLabel("First name").fill("Ada");
  await page.getByLabel("Last name").fill("Obi");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/portal");
  return email;
}

export async function signIn(page: Page, email: string, pass: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(pass);
  await page.getByRole("button", { name: "Sign in" }).click();
}
export const officeSignIn = async (page: Page) => {
  await signIn(page, "office@example.com", "office password");
  await expect(page).toHaveURL("/admin");
};

export async function apply(page: Page, child: string) {
  await page.goto("/portal/apply");
  await page.getByLabel("First name").fill(child);
  await page.getByLabel("Date of birth").fill("2019-04-02");
  await page.getByLabel("Class").selectOption("Primary 1");
  await page.getByLabel("School year").selectOption({ index: 1 });
  await page.getByLabel("You are the child’s").selectOption("Mother");
  await page.getByLabel("Phone").fill("0808 123 4567");
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByText("Application sent")).toBeVisible();
}

/** No accessibility faults, and nothing wider than the screen. */
export async function expectSound(page: Page) {
  // Finish entrance animations, so colours and sizes are final.
  await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((x) => x.target).join(", ")}`), page.url()).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${page.url()} scrolls sideways`).toBeLessThanOrEqual(0);
}
