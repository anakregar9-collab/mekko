import { expect, test } from "@playwright/test";
import { checkPage, serviceClient, signUp, uid } from "../helpers";

test("guests can read the organizer agreement; it is linked from the terms of use", async ({ page }) => {
  await page.goto("/pogoji");
  await page.getByRole("link", { name: "Pogoji za organizatorje" }).click();
  await expect(page).toHaveURL(/\/pogoji-za-organizatorje/);
  await expect(page.getByRole("heading", { name: "Pogoji za organizatorje", level: 1 })).toBeVisible();
  // Next keeps the previous route hidden in the DOM; role queries only match the visible note.
  await expect(page.getByRole("note")).toContainText("Osnutek");
  await expect(page.getByText(/Mekko ne sprejema, ne hrani in ne izplačuje denarja/)).toBeVisible();
  await checkPage(page);
});

test("opening a space requires the organizer agreement; acceptance is stored", async ({ page }) => {
  await signUp(page, "Organizatorka Pia");
  await page.goto("/organizator/nov-prostor");
  await page.getByText("Studio", { exact: true }).click();
  await page.getByLabel("Ime prostora").fill(`Pogoji ${uid("")}`);
  const slug = await page.getByLabel("Spletni naslov").inputValue();
  await page.getByRole("button", { name: "Ustvari prostor" }).click();
  await expect(page.getByText("Za odprtje prostora sprejmi Pogoje za organizatorje.")).toBeVisible();
  await expect(page).toHaveURL(/\/nov-prostor/);

  await page.getByRole("checkbox", { name: /Pogoje za organizatorje/ }).check();
  await page.getByRole("button", { name: "Ustvari prostor" }).click();
  await expect(page).toHaveURL(new RegExp(`/organizator/${slug}$`));
  await expect(page.getByTestId("organizer-terms-notice")).toHaveCount(0);

  const { data } = await serviceClient()
    .from("spaces")
    .select("organizer_terms_version, organizer_terms_accepted_at")
    .eq("slug", slug)
    .single();
  expect(data?.organizer_terms_version).toMatch(/^\d{4}-\d{2}-\d{2}/);
  expect(data?.organizer_terms_accepted_at).toBeTruthy();
});

test("an existing space without acceptance: the owner confirms, other team members only see a note", async ({
  browser,
}) => {
  const owner = await (await browser.newContext()).newPage();
  const helper = await (await browser.newContext()).newPage();
  await signUp(owner, "Lastnica Brez Pogojev");
  const { handle: helperHandle } = await signUp(helper, "Pomočnica Ema");

  await owner.goto("/organizator/nov-prostor");
  await owner.getByText("Studio", { exact: true }).click();
  await owner.getByLabel("Ime prostora").fill(`Stari prostor ${uid("")}`);
  const slug = await owner.getByLabel("Spletni naslov").inputValue();
  await owner.getByRole("checkbox", { name: /Pogoje za organizatorje/ }).check();
  await owner.getByRole("button", { name: "Ustvari prostor" }).click();
  await expect(owner).toHaveURL(new RegExp(`/organizator/${slug}$`));

  // Simulate a space created before the agreement existed, and add a team admin.
  const sb = serviceClient();
  const { data: space } = await sb
    .from("spaces")
    .update({ organizer_terms_version: null })
    .eq("slug", slug)
    .select("id")
    .single();
  const { data: prof } = await sb.from("profiles").select("id").eq("handle", helperHandle).single();
  const { error } = await sb
    .from("space_members")
    .insert({ space_id: space!.id, profile_id: prof!.id, role: "admin", status: "active" });
  expect(error).toBeNull();

  await helper.goto(`/organizator/${slug}`);
  await expect(helper.getByTestId("organizer-terms-notice")).toContainText(
    "Pogoje mora potrditi lastnik prostora.",
  );
  await expect(helper.getByRole("button", { name: "Potrdi" })).toHaveCount(0);

  await owner.reload();
  const notice = owner.getByTestId("organizer-terms-notice");
  await expect(notice).toBeVisible();
  await checkPage(owner);
  await notice.getByRole("button", { name: "Potrdi" }).click();
  await expect(owner.getByText("Označi, da sprejemaš Pogoje za organizatorje.")).toBeVisible();
  await notice.getByRole("checkbox", { name: /Pogoje za organizatorje/ }).check();
  await notice.getByRole("button", { name: "Potrdi" }).click();
  // The page re-renders from the server: the notice disappears once the version is stored.
  await expect(owner.getByTestId("organizer-terms-notice")).toHaveCount(0);
  await owner.reload();
  await expect(owner.getByTestId("organizer-terms-notice")).toHaveCount(0);
});
