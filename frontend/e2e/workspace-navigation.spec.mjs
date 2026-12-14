import { expect, test } from "@playwright/test";

const workspace = { id: 7, companyName: "Example workspace", companyIdentifier: "example-workspace" };

test.beforeEach(async ({ page }) => {
  await page.route("https://fonts.googleapis.com/**", route => route.abort());
  await page.route("**/api/**", route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === "/api/auth/refresh") return route.fulfill({ status: 401, json: { error: "Signed out" } });
    if (pathname === "/api/companies") return route.fulfill({ json: { companies: [workspace] } });
    if (pathname === "/api/companies/slug/example-workspace") return route.fulfill({ json: workspace });
    if (pathname === "/api/features/changelog") {
      return route.fulfill({ json: [{ id: 1, title: "Keyboard shortcuts", releaseNotes: "Added keyboard shortcuts.", status: "RELEASED" }] });
    }
    if (pathname === "/api/auth/verify-email") return route.fulfill({ json: { success: true, message: "Email address verified" } });
    return route.fulfill({ json: [] });
  });
});

test("renders a public board and its workspace changelog", async ({ page }, testInfo) => {
  await page.goto("/board/example-workspace");
  await expect(page.getByRole("heading", { level: 1, name: "Example workspace", exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("public-board.png"), fullPage: true });

  await page.getByRole("link", { name: "Read changelog" }).click();
  await expect(page.getByText("Added keyboard shortcuts.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Example workspace Changelog" })).toBeVisible();
});

test("requires sign-in for a workspace", async ({ page }) => {
  await page.goto("/workspaces");
  await expect(page).toHaveURL(/\/user-login$/);
});

test("submits verification links through the verification API", async ({ page }) => {
  await page.goto("/verify-email?token=fixture");
  const request = page.waitForRequest(req => req.url().endsWith("/api/auth/verify-email"));
  await page.getByRole("button", { name: "Verify email" }).click();
  expect((await request).postDataJSON()).toEqual({ token: "fixture" });
  await expect(page.getByRole("status")).toContainText("Email address verified");
  await expect(page).toHaveURL(/\/verify-email$/);
});
