import { expect, test, type Browser, type Page } from "@playwright/test";
import { Secret, TOTP } from "otpauth";

/* From an empty database to a team of two. Every test goes on where the one before it stopped. */
test.describe.configure({ mode: "serial" });

const owner = { name: "Test Boss", email: "boss@example.com", password: "seven purple umbrellas dance" };
const editor = { name: "Test Helper", email: "helper@example.com", password: "nine quick lanterns in fog" };
const setupCode = process.env.E2E_SETUP_CODE ?? "setup-code-for-tests";
let recoveryCodes: string[] = [];
let page: Page;

test.beforeAll(async ({ browser, baseURL }) => {
  page = await (await browser.newContext({ baseURL })).newPage();
});
test.afterAll(async () => {
  await page.context().close();
});

const byName = (role: "button" | "link" | "heading", name: string | RegExp, where: Page = page) => where.getByRole(role, { name, exact: true });
/** Somebody else, with a browser that knows nothing */
const newVisitor = async (browser: Browser, baseURL: string | undefined) => (await browser.newContext({ baseURL })).newPage();

test("the first visit makes the owner, with a second step", async () => {
  await page.goto("/admin");
  await expect(byName("heading", "Welcome to your panel")).toBeVisible();
  await page.getByLabel("Setup code").fill("somebody-guesses");
  await page.getByLabel("Your name").fill(owner.name);
  await page.getByLabel("Your email").fill(owner.email);
  await page.getByLabel("Choose a password").fill(owner.password);
  await byName("button", "Make the account").click();
  await expect(page.getByRole("alert").filter({ hasText: /\w/ }).or(page.locator("[aria-invalid=true]")).first()).toBeVisible();

  await page.getByLabel("Setup code").fill(setupCode);
  await byName("button", "Make the account").click();
  // An owner cannot go on without it
  await expect(byName("heading", /authenticator app/)).toBeVisible();
  // In development React runs this step twice, so a second secret may replace the first one while the test reads it
  await expect(async () => {
    const secret = (await page.locator("p.font-mono").innerText()).replaceAll(" ", "");
    await page.getByLabel("Code from your authenticator app").fill(new TOTP({ secret: Secret.fromBase32(secret) }).generate());
    await page.getByLabel("Your password").fill(owner.password);
    await byName("button", "Switch it on").click();
    await expect(page.getByText("If you lose your phone")).toBeVisible({ timeout: 3000 });
  }).toPass();
  recoveryCodes = await page.locator("ul.font-mono li").allInnerTexts();
  expect(recoveryCodes).toHaveLength(10);
  await byName("button", "I have saved them").click();
  await expect(byName("button", "Log out")).toBeVisible();
});

test("the setup works only once", async ({ browser, baseURL }) => {
  const stranger = await newVisitor(browser, baseURL);
  await stranger.goto("/admin");
  await expect(byName("heading", "Log in to the panel", stranger)).toBeVisible();
  const { status } = await stranger.evaluate(
    async (body) => {
      const response = await fetch("/api/v1/auth/setup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      return { status: response.status };
    },
    { code: setupCode, name: "Stranger", email: "stranger@example.com", password: "a long stranger password" },
  );
  expect(status).toBeGreaterThanOrEqual(400);
  await stranger.context().close();
});

test("logging in asks for the password and for the second step", async () => {
  await byName("button", "Log out").click();
  await expect(byName("button", "Log out")).toHaveCount(0);
  await page.goto("/admin");
  await expect(byName("heading", "Log in to the panel")).toBeVisible();
  await page.getByRole("textbox", { name: "Email" }).fill(owner.email);
  await page.getByLabel("Password", { exact: true }).fill("not the password");
  await byName("button", "Log in").click();
  await expect(page.getByRole("alert").filter({ hasText: /\w/ }).first()).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill(owner.password);
  await byName("button", "Log in").click();
  await byName("button", "I do not have my phone").click();
  await page.getByLabel("Recovery code").fill(recoveryCodes[0]);
  await byName("button", "Go on").click();
  await expect(byName("button", "Log out")).toBeVisible();
});

test("a visitor sees a new text after it was published, and not before", async ({ browser, baseURL }) => {
  const visitor = await newVisitor(browser, baseURL);
  await page.goto("/admin/pages");
  await page.getByLabel("Title, before the changing word").fill("Published for everybody");
  const publish = byName("button", /^Publish/);
  await expect(publish).toBeEnabled();
  await visitor.goto("/");
  await expect(visitor.locator("h1")).not.toContainText("Published for everybody");

  await publish.click();
  await expect(byName("button", "All published")).toBeVisible();
  await expect(async () => {
    await visitor.goto("/");
    await expect(visitor.locator("h1")).toContainText("Published for everybody", { timeout: 1000 });
  }).toPass();

  // It is in the database and not in this browser
  await page.reload();
  await expect(page.getByLabel("Title, before the changing word")).toHaveValue("Published for everybody");
  await visitor.context().close();
});

test("the kill switch takes the site away and brings it back", async ({ browser, baseURL }) => {
  const visitor = await newVisitor(browser, baseURL);
  await page.goto("/admin/kill-switch");
  await byName("button", "Switch the website off").click();
  await page.getByRole("dialog").getByRole("textbox").fill("OFF");
  await byName("button", "Switch it off").click();
  await expect(byName("heading", "The website is off")).toBeVisible();
  const statusOf = async () => (await visitor.goto("/pricing"))?.status();
  await expect.poll(statusOf, { timeout: 20_000 }).toBe(503);
  await expect(visitor.getByRole("link", { name: "WhatsApp" })).toBeVisible();

  await byName("button", "Switch the website on").click();
  await expect(byName("heading", "The website is on")).toBeVisible();
  await expect.poll(statusOf, { timeout: 20_000 }).toBe(200);
  await visitor.context().close();
});

test("an enquiry of a visitor arrives in the panel", async ({ browser, baseURL }) => {
  const visitor = await newVisitor(browser, baseURL);
  await visitor.context().route(/wa\.me|whatsapp\.com/, (route) => route.fulfill({ body: "chat" }));
  await visitor.goto("/get-in-touch?plan=200&delivery=1");
  await visitor.getByRole("textbox", { name: /^Name/ }).fill("Test Visitor");
  await visitor.getByLabel("Anything else?").fill("Written by a test");
  // The server takes whoever is faster than two seconds for a program, see lib/contact.ts
  await visitor.waitForTimeout(2500);
  const [answer] = await Promise.all([visitor.waitForResponse(/\/api\/v1\/contact/), byName("button", "Continue on WhatsApp", visitor).click()]);
  expect(answer.status()).toBe(201);

  await page.goto("/admin/enquiries");
  await expect(page.getByText("Test Visitor").first()).toBeVisible();
  await visitor.context().close();
});

test("an editor who is invited changes the site and cannot open invoices", async ({ browser, baseURL }) => {
  await page.goto("/admin/team");
  await byName("button", "Add a person").click();
  const sheet = page.getByRole("dialog");
  await sheet.getByLabel("Name").fill(editor.name);
  await sheet.getByLabel("Email").fill(editor.email);
  await sheet.getByLabel("Role").selectOption("editor");
  await sheet.getByRole("button", { name: "Invite" }).click();
  const link = await page.getByLabel("Link", { exact: true }).inputValue();
  expect(link).toContain("/admin/welcome#");

  const helper = await newVisitor(browser, baseURL);
  await helper.goto(link);
  await helper.getByLabel("New password").fill(editor.password);
  await byName("button", "Save and go on", helper).click();
  await expect(byName("button", "Log out", helper)).toBeVisible();
  await expect(byName("link", "Prices", helper)).toBeVisible();
  await expect(byName("link", "Invoices", helper)).toHaveCount(0);
  await helper.goto("/admin/invoices");
  await expect(helper.getByText("Your account cannot open this")).toBeVisible();
  // The menu only hides it. The server refuses it.
  const statuses = await helper.evaluate(() =>
    Promise.all(["papers", "clients", "business", "users"].map(async (path) => (await fetch(`/api/v1/${path}`)).status)),
  );
  expect(statuses).toEqual([403, 403, 403, 403]);

  // The link works once
  const thief = await newVisitor(browser, baseURL);
  await thief.goto(link);
  await expect(byName("heading", "This link does not work", thief)).toBeVisible();
  await thief.context().close();

  // Without the account, the open panel is over as well
  await byName("button", "Done").click();
  await page
    .getByRole("listitem")
    .filter({ hasText: editor.email })
    .getByRole("button", { name: /remove/i })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /remove/i })
    .click();
  await expect(page.getByText(`${editor.name} was removed.`)).toBeVisible();
  expect(await helper.evaluate(async () => (await fetch("/api/v1/auth/me")).status)).toBe(401);
  await helper.context().close();
});
