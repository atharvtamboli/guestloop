import { expect, test } from "@playwright/test";

for (const width of [360, 390, 430]) {
  test("restaurant journey at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/?table=02");
    await expect(page.getByText("Table 02")).toBeVisible();
    await page.getByRole("button", { name: "Yes, please" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Sam Demo");
    await page.getByLabel("Mobile number").fill("+15550101010");
    await page.getByLabel("Email", { exact: true }).fill("sam@example.test");
    await expect(page.getByLabel("Send me SMS offers")).not.toBeChecked();
    await expect(page.getByLabel("Send me email offers")).not.toBeChecked();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Verification code").fill("246810");
    await page.getByRole("button", { name: "Verify and claim" }).click();
    await expect(page.getByText("14 days left")).toBeVisible();
    await expect(page.locator(".reward-code")).toHaveText(/^[A-Z2-9]{6}$/);
    await page.getByRole("button", { name: "Explore the menu" }).click();
    await expect(page.getByRole("heading", { name: "AI menu" })).toBeVisible();
    await page
      .getByRole("button", { name: "Do you have chicken dishes?" })
      .click();
    await page
      .getByRole("textbox", { name: "Ask about the menu" })
      .fill("Is the chicken gluten-free?");
    await page.getByRole("button", { name: "Ask", exact: true }).click();
    await expect(
      page.getByText("Crispy chicken sandwich contains gluten", {
        exact: false,
      }),
    ).toBeVisible();
    await page.screenshot({path:`docs/screens/phase-2/menu-chat-${width}.png`,fullPage:true});
    await page
      .getByRole("button", { name: "Add Charred lemon chicken" })
      .last()
      .click();
    await page.getByRole("button", { name: "Order (1)" }).click();
    await expect(page.getByText("Total · $19")).toBeVisible();
    await page
      .getByRole("button", { name: "Place order for table 02" })
      .click();
    await expect(page.getByRole("button", { name: "Dashboard" })).toHaveCount(
      0,
    );
    await page.getByRole("button", { name: "Review your visit" }).click();
    await page.getByRole("button", { name: "1 star", exact: true }).click();
    await expect(page.getByRole("link", { name: /Google/ })).toBeVisible();
    await page.getByLabel("Private note").fill("More napkins, please.");
    await page.getByRole("button", { name: "Send private feedback" }).click();
    await expect(page.getByRole("status")).toHaveText(
      "Thanks for your feedback",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}

test("a fresh table scan opens the offer, and Maybe later opens the AI menu directly", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/?table=04");
  await expect(page.getByText("Table 04")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /free appetizer on your next visit/ }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "AI menu" })).toHaveCount(0);
  await page.getByRole("button", { name: "Maybe later" }).click();
  await expect(page.getByRole("heading", { name: "AI menu" })).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Ask about the menu" }),
  ).toBeInViewport();
  await expect(page.getByRole("heading", { name: "Starters" })).toBeVisible();
  await page.getByRole("button", { name: "Classic menu" }).click();
  await expect(page.getByRole("heading", { name: "Our menu" })).toBeVisible();
});

test("a returning guest sees an in-app reminder during the reward window", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "grove-table-demo-v1",
      JSON.stringify({
        reward: {
          code: "ABC234",
          issued: Date.now() - 8 * 86400000,
          redeemed: false,
        },
        orders: [],
      }),
    );
  });
  await page.goto("/?table=02");
  await page.getByRole("button", { name: "Maybe later" }).click();
  await expect(
    page.getByText(
      "Your free appetizer is waiting. 6 days left to use your reward.",
    ),
  ).toBeVisible();
});

test("checkout uses catalog prices and rejects unknown dishes", async ({
  request,
}) => {
  const order = await request.post("/api/orders", {
    data: {
      id: crypto.randomUUID(),
      table: "02",
      cart: { lemon: 2 },
      total: 1,
      price: 1,
    },
  });
  expect(order.status()).toBe(201);
  expect((await order.json()).total).toBe(38);
  const unknown = await request.post("/api/orders", {
    data: {
      id: crypto.randomUUID(),
      table: "02",
      cart: { unknown: 1 },
    },
  });
  expect(unknown.status()).toBe(409);
});
