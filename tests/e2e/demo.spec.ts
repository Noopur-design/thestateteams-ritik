import { expect, test, type Page } from "@playwright/test";

const pages = ["/", "/services", "/services/podcast-clipping", "/how-it-works", "/pricing", "/portfolio", "/get-in-touch", "/privacy", "/terms"];

/** What went wrong in the browser while a page was open */
const watch = (page: Page) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !/Failed to load resource/.test(message.text())) problems.push(message.text());
  });
  return problems;
};

const openDemo = async (page: Page, role = "owner") => {
  await page.goto("/admin");
  await page.getByLabel("Open it as").selectOption(role);
  await page.getByRole("button", { name: "Open the demo account" }).click();
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
};

for (const path of pages)
  test(`${path} opens without errors and fits on a phone`, async ({ page }) => {
    const problems = watch(page);
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });

test("the links of the home page lead somewhere", async ({ page, request }) => {
  await page.goto("/");
  const links = await page.locator("a[href^='/']").evaluateAll((all) => [...new Set(all.map((link) => link.getAttribute("href")!.split("#")[0]))]);
  expect(links.length).toBeGreaterThan(5);
  for (const link of links) expect((await request.get(link)).status(), link).toBeLessThan(400);
});

test("a page that does not exist says so", async ({ page }) => {
  expect((await page.goto("/this-page-does-not-exist"))?.status()).toBe(404);
  await expect(page.locator("h1")).toBeVisible();
});

test("long texts have headings and lists that look like it", async ({ page }) => {
  await page.goto("/privacy");
  const sizeOf = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  expect(await sizeOf(".wysiwyg h2")).toBeGreaterThan(1.3 * (await sizeOf(".wysiwyg p")));
  await expect(page.locator(".wysiwyg ul").first()).toHaveCSS("list-style-type", "disc");
});

test("the headers protect visitors", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("the contact form asks for a name and opens a chat with the answers", async ({ page, context }) => {
  // The chat belongs to somebody else, so it is not opened for a test
  await context.route(/wa\.me|whatsapp\.com/, (route) => route.fulfill({ body: "chat" }));
  await page.goto("/get-in-touch?plan=100&delivery=0");
  const submit = page.getByRole("button", { name: "Continue on WhatsApp" });
  // The first click may come before the page is ready for it
  await expect(async () => {
    await submit.click();
    await expect(page.getByText("This field is required.")).toBeVisible({ timeout: 1000 });
  }).toPass();

  await page.getByRole("textbox", { name: /^Name/ }).fill("Test Visitor");
  const opened = context.waitForEvent("page");
  await submit.click();
  const address = decodeURIComponent((await opened).url());
  expect(address).toContain("Test Visitor");
  expect(address).toContain("100 clips");
});

test("a change in the demo shows on the site of this browser only", async ({ page, browser, baseURL }) => {
  await openDemo(page);
  await page.goto("/admin/pages");
  await page.getByLabel("Title, before the changing word").fill("Changed in the demo");
  await page.getByRole("button", { name: /^Publish/ }).click();
  await expect(page.getByRole("button", { name: "All published" })).toBeVisible();
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Changed in the demo");

  const other = await browser.newContext({ baseURL });
  const visitor = await other.newPage();
  await visitor.goto("/");
  await expect(visitor.locator("h1")).not.toContainText("Changed in the demo");
  await other.close();
});

test("the demo shows every role its own part", async ({ page }) => {
  await openDemo(page, "editor");
  await expect(page.getByRole("link", { name: "Prices", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Invoices", exact: true })).toHaveCount(0);
  await page.goto("/admin/invoices");
  await expect(page.getByText("Your account cannot open this")).toBeVisible();
});

test("without a database the API gives nothing away", async ({ request }) => {
  for (const path of ["auth/me", "papers", "users"]) expect((await request.get(`/api/v1/${path}`)).status(), path).toBe(503);
  expect((await request.get("/api/ready")).status()).toBe(200);
});
