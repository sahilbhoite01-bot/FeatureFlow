import { expect, test } from "@playwright/test";

test("opens help chat, retries a failed message, and follows an answer", async ({ page }) => {
  await page.route("**/api/auth/refresh", route => route.fulfill({ status: 401, json: {} }));
  await page.route("**/api/companies*", route => route.fulfill({ json: { companies: [] } }));
  let requests = 0;
  await page.route("**/api/ai/chat", route => {
    requests += 1;
    expect(route.request().postDataJSON()).toEqual({ message: "Find a roadmap" });
    if (requests === 1) return route.fulfill({ status: 503, json: { error: "Unavailable" } });
    return route.fulfill({
      json: {
        reply: "Choose a company to see its roadmap.",
        link: { label: "Browse roadmaps", path: "/companies?view=roadmap" },
      },
    });
  });

  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Open help chat" });
  await expect(launcher).toHaveCSS("position", "fixed");
  await expect(page.getByRole("banner").getByRole("button", { name: "Open help chat" })).toHaveCount(0);
  const corner = await launcher.evaluate(element => {
    const bounds = element.getBoundingClientRect();
    return { right: window.innerWidth - bounds.right, bottom: window.innerHeight - bounds.bottom };
  });
  expect(corner.right).toBeLessThanOrEqual(32);
  expect(corner.bottom).toBeLessThanOrEqual(32);
  await launcher.click();
  const chat = page.getByRole("dialog", { name: "FeatureFlow help" });
  await chat.getByRole("button", { name: "Find a roadmap" }).click();
  await expect(chat.getByRole("alert")).toContainText("Try again");
  await expect(chat.getByRole("textbox", { name: "Your question" })).toHaveValue("Find a roadmap");
  await chat.getByRole("button", { name: "Send question" }).click();
  await expect(chat.getByRole("log")).toContainText("Choose a company");
  await chat.getByRole("button", { name: "Close help chat" }).click();
  await expect(launcher).toBeFocused();
  await launcher.click();
  await chat.getByRole("link", { name: "Browse roadmaps" }).click();
  await expect(page).toHaveURL(/\/companies\?view=roadmap$/);
  await expect(chat).toBeHidden();
});

test("shows a generated answer and includes recent turns with a follow-up", async ({ page }) => {
  await page.route("**/api/auth/refresh", route => route.fulfill({ status: 401, json: {} }));
  await page.route("**/api/companies*", route => route.fulfill({ json: { companies: [] } }));
  const requests = [];
  await page.route("**/api/ai/chat", route => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({
      json: { source: "openai", reply: requests.length === 1 ? "Open Workspaces." : "Choose your workspace." },
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Open help chat" }).click();
  const chat = page.getByRole("dialog", { name: "FeatureFlow help" });
  await chat.getByRole("button", { name: "Invite teammates" }).click();
  await expect(chat.getByRole("log")).toContainText("FeatureFlow AI");
  await chat.getByRole("textbox", { name: "Your question" }).fill("Which workspace?");
  await chat.getByRole("button", { name: "Send question" }).click();
  await expect(chat.getByRole("log")).toContainText("Choose your workspace.");
  expect(requests[1]).toEqual({
    message: "Which workspace?",
    history: [{ role: "USER", text: "Invite teammates" }, { role: "ASSISTANT", text: "Open Workspaces." }],
  });
});
