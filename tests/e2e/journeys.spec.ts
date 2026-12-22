import { expect, test } from "@playwright/test";
import { apply, expectSound, officeSignIn, password, signIn, signUp } from "./helpers";

test("a family applies, the office decides, the family sees it", async ({ page, browser }, info) => {
  const child = `Zuri${info.project.name}${Date.now()}`;
  await signUp(page);
  await expectSound(page);
  await page.goto("/portal/apply");
  await expectSound(page);
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByText("Choose a class")).toBeVisible();
  await apply(page, child);
  await expect(page.locator("[aria-current=step]")).toContainText("Received");
  await expectSound(page);
  const familyUrl = page.url();

  const office = await (await browser.newContext()).newPage();
  await officeSignIn(office);
  await expectSound(office);
  await office.getByLabel("Search").fill(child);
  await office.getByRole("button", { name: "Search" }).click();
  await office.getByRole("link", { name: child }).click();
  await expect(office.getByRole("heading", { level: 1 })).toContainText(child);
  await expectSound(office);
  await office.getByLabel("Status").selectOption("assessment");
  await office.getByLabel("Note to the family").fill("Please come on Monday at 9am.");
  await office.getByRole("button", { name: "Save update" }).click();
  await expect(office.getByText("The family can see this now")).toBeVisible();
  await expect(office.getByLabel("Status")).toHaveValue("assessment");
  await expect(office.getByLabel("Note to the family")).toHaveValue("");

  await page.goto(familyUrl);
  await expect(page.locator("[aria-current=step]")).toContainText("Assessment");
  await expect(page.getByText("Please come on Monday at 9am.")).toBeVisible();

  await page.getByText("Withdraw this application").click();
  await page.getByRole("button", { name: "Yes, withdraw it" }).click();
  await expect(page.getByText("You withdrew this application.")).toBeVisible();
  // The office still has the old page open: its update must be refused.
  await office.getByLabel("Status").selectOption("offered");
  await office.getByRole("button", { name: "Save update" }).click();
  await expect(office.getByText("changed while you were looking")).toBeVisible();
});

test("private pages stay private", async ({ page, browser }) => {
  for (const path of ["/portal", "/portal/apply", "/portal/profile", "/admin", "/admin/enquiries", "/admin/news"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL("/login");
  }
  await signUp(page);
  await apply(page, "Private");
  const url = page.url().split("?")[0]!;
  for (const path of ["/admin", "/admin/enquiries", "/admin/news/new"]) {
    await page.goto(path);
    await expect(page.getByText("not on the map"), path).toBeVisible();
    await expect(page.getByRole("link", { name: "Enquiries" })).toHaveCount(0);
  }
  const other = await (await browser.newContext()).newPage();
  await signUp(other);
  await other.goto(url);
  await expect(other.getByText("not on the map")).toBeVisible();
  await expect(other.getByText("Private")).toHaveCount(0);
});

test("sign in, details, password and sign out", async ({ page, isMobile }) => {
  const email = await signUp(page);
  await page.goto("/portal/profile");
  await page.getByLabel("Phone").fill("0808 000 1111");
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.getByText("Your details are saved.")).toBeVisible();
  await expect(page.getByLabel("Phone")).toHaveValue("0808 000 1111");
  await page.reload();
  await expect(page.getByLabel("Phone")).toHaveValue("0808 000 1111");
  await expectSound(page);
  await page.getByLabel("Current password").fill(password);
  await page.getByLabel("New password").fill("another password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Your password is changed")).toBeVisible();
  if (isMobile) await page.getByText("Menu", { exact: true }).click();
  await page.getByRole("button", { name: "Sign out" }).locator("visible=true").click();
  await expect(page).toHaveURL("/");
  await signIn(page, email, password);
  await expect(page.getByText("don’t match")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue(email);
  await expect(page.getByLabel("Password")).toHaveValue("");
  await signIn(page, email, "another password");
  await expect(page).toHaveURL("/portal");
});

test("the office answers an enquiry", async ({ page }) => {
  const name = `Visitor ${Date.now()}${Math.random()}`;
  await page.goto("/contact");
  await page.getByLabel("Your name").fill(name);
  await page.getByLabel("Email").fill("visitor@example.com");
  await page.getByLabel("What is it about?").selectOption("Visiting the school");
  await page.getByLabel("Message").fill("<b>May we visit?</b>");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await officeSignIn(page);
  await page.goto("/portal/profile");
  await expect(page.locator('header a[href="/admin/enquiries"]').first()).toBeAttached();
  await page.goto("/admin/enquiries");
  await expectSound(page);
  const card = page.getByRole("listitem").filter({ hasText: name });
  await expect(card).toContainText("<b>May we visit?</b>");
  await card.getByRole("button", { name: "Mark as done" }).click();
  await expect(card.getByRole("button", { name: "Reopen" })).toBeVisible();
});

test("the office publishes, unpublishes and deletes news", async ({ page }) => {
  const title = `Science fair ${Date.now()}${Math.random()}`;
  await officeSignIn(page);
  await page.goto("/admin/news/new");
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Summary").fill("A short summary.");
  await page.getByLabel("Story").fill("First paragraph.\n\nSecond paragraph.");
  await page.getByRole("button", { name: "Save as draft" }).click();
  await expect(page.getByRole("heading", { name: "Draft story" })).toBeVisible();
  await expectSound(page);
  const editor = page.url();
  await page.goto("/news");
  await expect(page.getByText(title)).toHaveCount(0);
  await page.goto(editor);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await page.getByRole("link", { name: "View on site" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await expect(page.getByText("Second paragraph.", { exact: true })).toBeVisible();
  await expect(page).toHaveTitle(new RegExp("Science fair"));
  await expectSound(page);
  const story = page.url();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.goto(editor);
  await page.getByRole("button", { name: "Unpublish" }).click();
  await expect(page.getByRole("heading", { name: "Draft story" })).toBeVisible();
  expect((await page.request.get(story)).status()).toBe(404);
  await page.getByText("Delete this story").click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(page).toHaveURL("/admin/news");
  await expect(page.getByText(title)).toHaveCount(0);
});

test("repeated wrong passwords are slowed down", async ({ page }, info) => {
  const email = `guess-${info.project.name}@example.com`;
  await page.goto("/login");
  for (let i = 0; i < 11; i++) {
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(`wrong ${i}`);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByLabel("Password")).toHaveValue("");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
  }
  await expect(page.getByText("Too many attempts")).toBeVisible();
});

test("the office can update a status without JavaScript", async ({ page, browser, baseURL }) => {
  const child = `Noscript${Date.now()}${Math.floor(Math.random() * 1000)}`;
  await signUp(page);
  await apply(page, child);
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const office = await context.newPage();
  await officeSignIn(office);
  await office.goto(`/admin?q=${child}`);
  await office.getByRole("link", { name: child }).click();
  await office.getByLabel("Status").selectOption("assessment");
  await office.getByLabel("Note to the family").fill("See you soon.");
  await office.getByRole("button", { name: "Save update" }).click();
  await expect(office.getByText("The family can see this now")).toBeVisible();
  await page.reload();
  await expect(page.locator("[aria-current=step]")).toContainText("Assessment");
  await context.close();
});
