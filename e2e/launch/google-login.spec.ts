import { expect, test } from "@playwright/test";
import { checkPage } from "../helpers";

test("login page offers Google; the button sends the browser to Supabase's Google sign-in", async ({
  page,
}) => {
  // Stop at Supabase's authorize endpoint: the real Google consent screen is outside our tests.
  let authorizeUrl = "";
  await page.route("**/auth/v1/authorize**", (route) => {
    authorizeUrl = route.request().url();
    return route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<title>Google</title><h1>Google</h1>",
    });
  });
  await page.goto("/prijava?naprej=/moje-aktivnosti");
  await checkPage(page);
  await page.getByRole("button", { name: "Nadaljuj z Googlom" }).click();
  await expect(page.getByRole("heading", { name: "Google" })).toBeVisible();

  const url = new URL(authorizeUrl);
  expect(url.searchParams.get("provider")).toBe("google");
  expect(url.searchParams.get("code_challenge")).toBeTruthy();
  const back = new URL(url.searchParams.get("redirect_to") ?? "");
  expect(back.pathname).toBe("/auth/google");
  expect(back.searchParams.get("naprej")).toBe("/moje-aktivnosti");
});

test("a failed or cancelled Google sign-in returns to login with an explanation", async ({ page }) => {
  await page.goto("/auth/google?error=access_denied");
  await expect(page).toHaveURL(/\/prijava\?napaka=google/);
  await expect(page.getByTestId("google-failed")).toContainText("Prijava z Googlom ni uspela");

  await page.goto("/auth/google?code=neveljavna-koda");
  await expect(page).toHaveURL(/\/prijava\?napaka=google/);
});

test("the Google callback never redirects off-site", async ({ page }) => {
  await page.goto("/auth/google?code=x&naprej=//zlobna.example");
  await expect(page).toHaveURL(/localhost:\d+\/prijava\?napaka=google/);
});
