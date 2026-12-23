import { expect, test, type Page } from "@playwright/test";
import { bank } from "../../src/content/quiz";
import { expectSound } from "./helpers";

const star = (page: Page, label: string) => page.getByRole("group", { name: "Stars" }).getByRole("button", { name: label, exact: true });

/** The right answer to the question on screen, looked up or worked out. */
async function answer(page: Page) {
  const text = await page.getByRole("heading", { level: 2 }).innerText();
  const options = await page.getByRole("group", { name: "Answers" }).getByRole("button").allInnerTexts();
  const rows = Object.values(bank).flatMap((byAge) => Object.values(byAge)).flat();
  return rows.find((r) => r[0] === text && options.includes(r[1]))![1];
}

test("join the stars, with help after two misses, and keep the picture", async ({ page }) => {
  await page.goto("/play");
  await expectSound(page);
  await expect(page.getByText("No stars are saved")).toBeVisible();
  await page.getByRole("link", { name: "Star Joiner" }).click();
  await expect(page.getByText("Finish a picture")).toBeVisible();
  await expectSound(page);
  await page.getByRole("button", { name: "Count in 5s" }).click();
  await expect(page.getByRole("heading", { name: "Count in 5s" })).toBeFocused();
  await star(page, "50").click();
  await expect(page.getByRole("status")).toContainText("That star says 50");
  await star(page, "45").click();
  await expect(page.getByRole("status")).toContainText("Look for 5.");
  await expectSound(page);
  for (let n = 5; n <= 50; n += 5) {
    await star(page, String(n)).click();
    if (n > 5) continue;
    // The number stays in the middle once its star is joined.
    const joined = page.getByRole("button", { name: "5 joined", exact: true });
    const off = await joined.evaluate((el) => {
      const a = el.getBoundingClientRect(), b = el.querySelector("span")!.getBoundingClientRect();
      return Math.abs(a.left + a.width / 2 - b.left - b.width / 2);
    });
    expect(off).toBeLessThan(2);
  }
  await expect(page.getByRole("heading", { name: /^You found/ })).toBeFocused();
  await expectSound(page);
  await page.getByRole("button", { name: "Next picture" }).click();
  await expect(page.getByText("Start at 5.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("1 of 8 pictures found.")).toBeVisible();
  await page.goto("/play");
  await page.getByRole("button", { name: "Clear saved stars" }).click();
  await expect(page.getByText("No stars are saved")).toBeVisible();
});

test("the joining game works with the keyboard alone", async ({ page }) => {
  await page.goto("/play/star-joiner");
  await page.getByRole("button", { name: "7 times table" }).press("Enter");
  for (let n = 1; n <= 10; n++) {
    await expect(page.getByRole("status")).toContainText(`${n} × 7`);
    // Tab wraps round the page, so every star is reached sooner or later.
    const target = star(page, String(n * 7));
    for (let i = 0; i < 60 && !(await target.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
    await expect(target).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(page.getByRole("heading", { name: /^You found/ })).toBeFocused();
});

test("a quiz round, right and not right, saves the best score", async ({ page }) => {
  await page.goto("/play/star-quiz");
  await expectSound(page);
  await page.getByLabel("Primary 4 to 6").check();
  await page.getByRole("button", { name: /^Space/ }).click();
  const answers = page.getByRole("group", { name: "Answers" });
  for (let i = 1; i <= 8; i++) {
    await expect(page.getByText(`question ${i} of 8`)).toBeVisible();
    const right = await answer(page);
    if (i === 1) {
      await answers.getByRole("button").filter({ hasNotText: right }).first().click();
      await expect(page.getByText("Good try.")).toBeVisible();
      await expect(answers.getByText("This one")).toBeVisible();
      await expectSound(page);
    } else {
      await answers.getByRole("button", { name: right, exact: true }).click();
      await expect(page.getByText("Yes! A star for you.")).toBeVisible();
    }
    await expect(page.getByRole("button", { name: i < 8 ? "Next question" : "See my stars" })).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(page.getByRole("heading", { name: "You lit 7 of 8 stars" })).toBeFocused();
  await expectSound(page);
  await page.getByRole("button", { name: "Choose another topic" }).click();
  await expect(page.getByRole("button", { name: /^Space/ })).toContainText("Best: 7 of 8");
  await page.getByLabel("Primary 1 to 3").check();
  await expect(page.getByRole("button", { name: /^Space/ })).toContainText("8 questions");
});

test("games send nothing about the child", async ({ page }) => {
  await page.goto("/play/star-quiz");
  const sent: string[] = [];
  page.on("request", (r) => { if (r.method() !== "GET") sent.push(r.url()); });
  await page.getByRole("button", { name: "Turn sound on" }).click();
  await expect(page.getByRole("button", { name: "Turn sound off" })).toBeVisible();
  await page.getByRole("button", { name: /^Maths/ }).click();
  await page.getByRole("group", { name: "Answers" }).getByRole("button").first().click();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByText("question 2 of 8")).toBeVisible();
  expect(sent).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);
});
