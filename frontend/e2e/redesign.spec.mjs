import { expect, test } from "@playwright/test";

const company = { id: 7, companyName: "Fieldwork", companyIdentifier: "fieldwork", category: "SaaS" };
const feature = { id: 9, companyId: company.id, title: "Saved inbox views", description: "Save a commonly used set of filters.", category: "Feature", status: "PENDING", votes: 4 };
const account = { id: 11, role: "USER", name: "Test Contributor" };

async function serveBoard(page, user) {
  await page.addInitScript(() => localStorage.setItem("onboarded", "true"));
  await page.route("**/api/**", route => {
    const { pathname, searchParams } = new URL(route.request().url());
    const method = route.request().method();
    if (pathname === "/api/auth/refresh") return route.fulfill(user ? { json: { token: "browser-test-fixture", user } } : { status: 401, json: { error: "Signed out" } });
    if (pathname === "/api/notifications/stream") return route.fulfill({ status: 204 });
    if (pathname === "/api/notifications/unread-count") return route.fulfill({ json: { count: 0 } });
    if (pathname === "/api/companies") return route.fulfill({ json: { companies: [company] } });
    if (pathname === "/api/companies/7" || pathname === "/api/companies/slug/fieldwork") return route.fulfill({ json: company });
    if (pathname === "/api/features/9/vote") return route.fulfill({ json: { success: true, votes: 5 } });
    if (pathname === "/api/features/9") return route.fulfill({ json: feature });
    if (pathname === "/api/features" && method === "POST") return route.fulfill({ json: { ...feature, ...route.request().postDataJSON(), id: 12 } });
    if (pathname === "/api/features/9/status") return route.fulfill({ json: { ...feature, status: searchParams.get("status") } });
    if (pathname === "/api/features") return route.fulfill({ json: [feature] });
    return route.fulfill({ json: [] });
  });
}

test("demo interactions, persistent theme and mobile navigation", async ({ page }, testInfo) => {
  await serveBoard(page, null);
  await page.goto("/");
  const demo = page.getByRole("region", { name: "Interactive FeatureFlow demonstration" });
  await expect(demo.getByRole("heading", { name: "Feedback inbox" })).toBeVisible();
  const vote = demo.getByRole("button", { name: /^Vote for Saved views for the feedback inbox/ });
  await vote.click();
  await expect(vote).toHaveAttribute("aria-pressed", "true");
  await demo.getByRole("button", { name: "Progress" }).click();
  await demo.getByRole("button", { name: "Move to testing" }).click();
  await expect(demo.getByText("Testing", { exact: true })).toBeVisible();
  await demo.getByRole("button", { name: "Releases" }).click();
  await expect(demo.getByRole("heading", { name: "Release notes" })).toBeVisible();

  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole("dialog", { name: "Navigation" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  }
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.screenshot({ path: testInfo.outputPath("homepage.png"), fullPage: true });
});

test("feedback sends one vote, opens the detail drawer, and submits through the API", async ({ page }, testInfo) => {
  await serveBoard(page, account);
  await page.goto("/company/7/features");
  const vote = page.getByRole("button", { name: /^Vote for Saved inbox views/ });
  const request = page.waitForRequest(req => req.url().endsWith("/api/features/9/vote"));
  await vote.click();
  await request;
  await expect(vote).toBeDisabled();
  await expect(vote).toHaveText("5");
  const title = page.getByRole("button", { name: /saved inbox views save a commonly used/i });
  await title.click();
  await expect(page.getByRole("dialog", { name: feature.title })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(title).toBeFocused();
  await page.screenshot({ path: testInfo.outputPath("feedback-board.png"), fullPage: true });
  await page.getByRole("link", { name: "Submit feedback" }).click();
  await expect(page.getByLabel("Company", { exact: true })).toHaveValue("7");
  await page.getByRole("button", { name: "Submit feedback" }).click();
  await expect(page.getByText("Enter a title between 5 and 255 characters.")).toBeVisible();
  await page.getByLabel("Feature title").fill("Shared inbox templates");
  await page.getByLabel("Description").fill("Let teams share a template for recurring review workflows.");
  const submitted = page.waitForRequest(req => req.url().endsWith("/api/features") && req.method() === "POST");
  await page.getByRole("button", { name: "Submit feedback" }).click();
  expect((await submitted).postDataJSON()).toMatchObject({ companyId: 7, title: "Shared inbox templates" });
  await expect(page.getByRole("region", { name: "Feedback submitted" }).getByRole("status")).toContainText("Your request was submitted.");
});

test("roadmap exposes state changes to operators through a labelled control", async ({ page }, testInfo) => {
  await serveBoard(page, { ...account, role: "ADMIN" });
  await page.goto("/board/fieldwork/roadmap");
  await expect(page.getByRole("heading", { name: "Fieldwork roadmap" })).toBeVisible();
  const move = page.getByLabel("Move Saved inbox views");
  await expect(move).toBeVisible();
  const request = page.waitForRequest(req => req.url().includes("/api/features/9/status?status=PLANNED") && req.method() === "PUT");
  await move.selectOption("PLANNED");
  await request;
  const planned = page.getByRole("heading", { name: "Planned 1" }).locator("..");
  await expect(planned.getByRole("button", { name: feature.title })).toBeVisible();
  if (testInfo.project.name === "desktop") {
    const inProgress = page.getByRole("heading", { name: "In Progress 0" }).locator("..");
    await planned.getByRole("button", { name: feature.title }).locator("..").dragTo(inProgress);
    await expect(page.getByRole("heading", { name: "In Progress 1" })).toBeVisible();
  }
  await page.screenshot({ path: testInfo.outputPath("roadmap.png"), fullPage: true });
});

test("feedback shows a loading state and recovers after a failed request", async ({ page }) => {
  await serveBoard(page, null);
  let respond;
  const failed = new Promise(resolve => { respond = resolve; });
  await page.route("**/api/features?*", async route => {
    await failed;
    await route.fulfill({ status: 503, json: { error: "Feedback is temporarily unavailable." } });
  }, { times: 1 });
  await page.goto("/company/7/features");
  await expect(page.getByRole("status", { name: "Loading requests" })).toBeVisible();
  respond();
  await expect(page.getByRole("alert")).toContainText("Feedback is temporarily unavailable.");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("button", { name: /^Vote for Saved inbox views/ })).toBeVisible();
});
