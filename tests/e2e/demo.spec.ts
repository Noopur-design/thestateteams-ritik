import { expect, test, type Page } from "@playwright/test";

const pages = [
  ...["/", "/services", "/services/podcast-clipping", "/how-it-works", "/pricing", "/portfolio", "/get-in-touch"],
  ...["/about", "/blog", "/blog/what-is-video-clipping", "/faq", "/privacy", "/terms", "/refund-policy"],
];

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

test("every link, picture and video of the whole site is there", async ({ request }) => {
  const seen = new Set<string>(["/"]);
  const files = new Set<string>();
  const others = new Set<string>();
  for (const path of seen) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = (await response.text()).replaceAll("&amp;", "&");
    for (const [, address] of html.matchAll(/<a [^>]*?href="([^"]*)"/g)) {
      expect(address, `an empty link on ${path}`).toBeTruthy();
      if (address.startsWith("/")) seen.add(address.split(/[?#]/)[0]);
      else if (address.startsWith("#")) expect(html, `${address} on ${path}`).toContain(`id="${address.slice(1)}"`);
      else others.add(address);
    }
    for (const [, file] of html.matchAll(/ (?:src|poster)="(\/[^"]+)"/g)) files.add(file);
  }
  for (const page of pages) expect([...seen]).toContain(page);
  for (const file of files) expect((await request.head(file)).status(), file).toBe(200);
  // Everything that leads out of the site is a way to reach us
  for (const other of others) expect(other).toMatch(/^(https:\/\/wa\.me\/918368119569\?text=\S+|tel:\+918368119569|mailto:clipbomber@gmail\.com)$/);
  expect(others.size).toBeGreaterThan(3);
});

test("how to reach us stands on the contact page and in the footer, the address only in the footer", async ({ page }) => {
  await page.goto("/get-in-touch");
  for (const place of [page.locator("main"), page.locator("footer")])
    for (const words of ["+91 83681 19569", "clipbomber@gmail.com", "10 am to 7 pm"]) await expect(place).toContainText(words);
  await expect(page.locator("footer")).toContainText("D-124, Sector 41");
  await expect(page.locator("main")).not.toContainText("Sector 41");
});

test("addresses that people guess lead to the right page", async ({ page }) => {
  for (const [from, to] of [
    ["/about-us", "/about"],
    ["/privacy-policy", "/privacy"],
    ["/terms-and-conditions", "/terms"],
    ["/faqs", "/faq"],
  ]) {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  }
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

/** Holds back the answers to some requests until it is called again */
const holdBack = async (page: Page, which: Parameters<Page["route"]>[0]) => {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(which, async (route) => {
    await released;
    await route.continue().catch(() => {});
  });
  return release;
};

test("a grey shape stands where a picture is still loading, and goes when it is there or cannot be loaded", async ({ page }) => {
  const release = await holdBack(page, /\.jpg/);
  await page.route(/clips\/podcast\.jpg/, (route) => route.abort());
  await page.goto("/portfolio", { waitUntil: "domcontentloaded" });
  const shapes = page.locator("main li .c-skeleton");
  await expect(shapes.first()).toBeVisible();
  release();
  const first = page.locator("main li").first();
  await expect(first.locator("img")).toBeVisible();
  await expect(first.locator(".c-skeleton")).toHaveCount(0);
});

test("a page that takes long shows its shape first, and nothing of it is left afterwards", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("intro-played", "1"));
  const release = await holdBack(page, (url) => url.searchParams.has("_rsc"));
  await page.goto("/terms");
  await page.locator("header a[href='/pricing']").first().click();
  await expect(page.locator(".c-page-skeleton")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Loading the page" })).toHaveCount(1);
  release();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".c-page-skeleton")).toHaveCount(0);
  await expect(page.locator("[data-router-container]")).toHaveCSS("opacity", "1");
});

test("the panel does the same, and keeps the screen before it", async ({ page }) => {
  await openDemo(page);
  await page.goto("/admin/invoices");
  const release = await holdBack(page, (url) => url.searchParams.has("_rsc"));
  await page.getByRole("link", { name: "New invoice" }).click();
  await expect(page.locator("main .c-skeleton").first()).toBeVisible();
  release();
  await expect(page.getByRole("heading", { name: "New invoice" })).toBeVisible();
  await expect(page.locator("main .c-skeleton")).toHaveCount(0);
});

test("Back brings the page back that was about to be left, also if only its ?query changes", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("intro-played", "1"));
  await page.goto("/portfolio?category=podcasts");
  await page.locator("header a[href='/portfolio']").first().click();
  await expect(page).toHaveURL(/\/portfolio$/);
  await holdBack(page, (url) => url.searchParams.has("_rsc") && url.pathname === "/pricing");
  await page.reload();
  await page.locator("header a[href='/pricing']").first().click();
  await expect(page.locator(".c-page-skeleton")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/category=podcasts/);
  await expect(page.locator(".c-page-skeleton")).toHaveCount(0);
  await expect(page.locator("[data-router-container]")).toHaveCSS("opacity", "1");
});

test("the panel finds its way back as well", async ({ page }) => {
  await openDemo(page);
  await page.goto("/admin/services");
  await page
    .getByRole("button", { name: /^Podcast/ })
    .first()
    .click();
  await expect(page).toHaveURL(/service=/);
  await holdBack(page, (url) => url.searchParams.has("_rsc") && url.pathname === "/admin/invoices");
  await page.reload();
  await page.getByRole("link", { name: "Invoices" }).click();
  await expect(page.locator("main .c-skeleton").first()).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("main > .sticky")).toHaveCount(0);
});

test("an article is written in the panel and shows on the blog", async ({ page }) => {
  await openDemo(page);
  await page.goto("/admin/blog");
  await page.getByRole("button", { name: "Add an article" }).click();
  const title = page.getByLabel("Title", { exact: true });
  await title.fill("Writen by a test");
  await expect(page.getByText("Address: /blog/writen-by-a-test")).toBeVisible();
  await page.getByLabel("In one or two sentences").fill("One sentence about it.");
  await page.getByLabel("Text", { exact: true }).fill("## A heading\n\nA paragraph with [prices](/pricing).");
  await page.getByText("Show on the website").click();
  // Nobody has seen it yet, so the address still follows the title
  await title.fill("Written by a test");
  await expect(page.getByText("Address: /blog/written-by-a-test")).toBeVisible();
  await page.getByRole("button", { name: /^Publish/ }).click();
  await expect(page.getByRole("button", { name: "All published" })).toBeVisible();
  await page.goto("/blog");
  await page.getByRole("link", { name: /Written by a test/ }).click();
  await expect(page.locator("h1")).toHaveText("Written by a test");
  await expect(page.locator("article h2")).toHaveText("A heading");
  await expect(page.locator("article").getByRole("link", { name: "prices" })).toHaveAttribute("href", "/pricing");
  await expect(page).toHaveTitle(/^Written by a test/);

  // Its address stays, also if the title changes while it is hidden
  await page.goto("/admin/blog");
  await page.getByRole("button", { name: "Written by a test", expanded: false }).click();
  await page.getByText("Show on the website").click();
  await title.fill("Another title");
  await expect(page.getByText("Address: /blog/written-by-a-test")).toBeVisible();
  // A link that leads nowhere is named
  await page.getByLabel("Text", { exact: true }).fill("See [this](/prices) and [that](example.com).");
  await expect(page.getByText("This link leads nowhere: /prices")).toBeVisible();
});

test("the Tab key stays in the open menu of a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/faq");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator("#header-nav-mobile");
  await expect(menu.getByRole("link", { name: "Blog" })).toBeVisible();
  await menu.getByRole("link", { name: "Discuss Your Project" }).focus();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("main, footer"))).toBe(false);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-router-container]")).not.toHaveAttribute("inert");
  // The page can be used again after a link of the menu was followed
  await page.getByRole("button", { name: "Open menu" }).click();
  await menu.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  const isUsable = () => expect(page.locator("[data-router-container]")).not.toHaveAttribute("inert");
  const isOpen = () => expect(page.locator("html")).toHaveClass(/has-menu-open/);
  await isUsable();
  // With a link to the page that is open already, with Back, and when a tablet is turned
  await page.getByRole("button", { name: "Open menu" }).click();
  await isOpen();
  await menu.getByRole("link", { name: "About" }).click();
  await isUsable();
  await page.getByRole("button", { name: "Open menu" }).click();
  await isOpen();
  await page.goBack();
  await expect(page).toHaveURL(/\/faq$/);
  await isUsable();
  await page.getByRole("button", { name: "Open menu" }).click();
  await isOpen();
  await page.setViewportSize({ width: 1366, height: 1024 });
  await isUsable();
});
